# Новые видеоотзывы BAW: канал Telegram (t.me/s/bawofficialru) и Rutube BAW OFFICIAL RUSSIA.
# Отзыв найден — видео и обложка в baw/st/, запись первой в baw/st/new.json. Прототип ставит его первым в сторис.
import json, os, re, subprocess, sys, urllib.request, html, hashlib
ROOT = os.path.join(os.path.dirname(__file__), '..', '..', 'baw', 'st')
NEW = os.path.join(ROOT, 'new.json')
TG_FROM, RT_FROM = 1185, '2026-12-16'          # всё, что вышло раньше, уже в прототипе
REV = re.compile(r'владел|нашёл своего|нашел своего|поздравля|выдач|отзыв|счастлив|owner|happy story|congratulat', re.I)
MODELS = [('Pickup', '212 Pickup'), ('Пикап', '212 Pickup'), ('ChangFeng', 'Changfeng'), ('Changfeng', 'Changfeng'), ('Gaodi', 'Gaodi'), ('Mavero', 'T10 Mavero'), ('MPV', 'MPV'), ('Machinist', 'Machinist'), ('Diesel', 'Adventurer Diesel'), ('Adventurer', '212 Adventurer'), ('X03', '212 X03')]
UA = {'User-Agent': 'Mozilla/5.0'}
def get(u): return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read().decode('utf-8', 'replace')
def name_of(t):
    m = re.search(r'(?:Поздравляем|поздравляем)\s+([А-ЯЁ][а-яё]+)(?:\s+и\s+([А-ЯЁ][а-яё]+))?', t)
    if not m: return 'Новый владелец'
    def nom(w):
        if w.endswith('у'): return w[:-1] + 'а'
        if w.endswith('ю'): return w[:-1] + 'я'
        if w.endswith('а') and w[-2] not in 'аеёиоуыэюя': return w[:-1]
        return w
    return nom(m.group(1)) + (' и ' + nom(m.group(2)) if m.group(2) else '')
def model_of(t):
    for k, v in MODELS:
        if k.lower() in t.lower(): return v
    return 'BAW 212'
def save(stem, src_cmd):
    mp4, jpg = os.path.join(ROOT, stem + '.mp4'), os.path.join(ROOT, stem + '.jpg')
    subprocess.run(src_cmd + ['-o', mp4 + '.src'] if src_cmd[0] == 'yt-dlp' else src_cmd, check=True)
    raw = mp4 + '.src'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-vf', "scale='min(720,iw)':-2", '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '27', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', mp4], check=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', '1', '-i', mp4, '-frames:v', '1', '-vf', "scale='min(720,iw)':-2", '-q:v', '4', jpg], check=True)
    os.remove(raw)
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4], capture_output=True, text=True).stdout.strip()
    return int(float(out or 0))
def main():
    L = json.load(open(NEW)) if os.path.exists(NEW) else []
    seen = {x['src'] + ':' + str(x['id']) for x in L}
    found = []
    # 1) Telegram — выходит раньше Rutube
    try:
        s = get('https://t.me/s/bawofficialru')
        for m in re.finditer(r'data-post="bawofficialru/(\d+)"(.*?)(?=data-post="bawofficialru/|\Z)', s, re.S):
            pid, b = int(m.group(1)), m.group(2)
            v = re.search(r'<video[^>]+src="([^"]+)"', b); tx = re.search(r'tgme_widget_message_text[^>]*>(.*?)</div>', b, re.S)
            t = html.unescape(re.sub('<[^>]+>', ' ', tx.group(1))) if tx else ''
            if pid > TG_FROM and v and REV.search(t) and 'tg:' + str(pid) not in seen: found.append(('tg', pid, t, v.group(1)))
    except Exception as e: print('Telegram:', e)
    # 2) Rutube — тот же отзыв там позже; уже взятый из Telegram не дублируем (сверка по первой строке)
    try:
        d = json.loads(get('https://rutube.ru/api/video/person/75899211/?page=1'))
        for v in d.get('results', []):
            if v['created_ts'][:10] >= RT_FROM and REV.search(v['title'] + ' ' + (v.get('description') or '')) and 'rt:' + v['id'] not in seen:
                found.append(('rt', v['id'], v['title'] + '\n' + (v.get('description') or ''), 'https://rutube.ru/video/' + v['id'] + '/'))
    except Exception as e: print('Rutube:', e)
    # 3) YouTube Shorts — Алина выкладывает отзыв шортсом (Rutube бывает позже)
    try:
        out = subprocess.run(['yt-dlp', '--flat-playlist', '--print', '%(id)s\t%(title)s', 'https://www.youtube.com/@bawofficialru/shorts'], capture_output=True, text=True, timeout=120).stdout
        for ln in out.strip().split('\n')[:6]:
            if '\t' not in ln: continue
            vid, t = ln.split('\t', 1)
            if REV.search(t) and 'yt:' + vid not in seen: found.append(('yt', vid, t, 'https://www.youtube.com/shorts/' + vid))
    except Exception as e: print('YouTube:', e)
    heads = {re.sub(r'\W+', '', x.get('head', '')).lower()[:40] for x in L}
    # тот же человек уже в сторис (встроенный отзыв из Telegram или прошлый новый) — второй раз не добавляем
    GEN = {'новый владелец', 'покупатель'}
    try: names = {n.lower() for n in re.findall(r"\[\d+,'([^']+)'", open(os.path.join(ROOT, '..', 'index.html'), encoding='utf-8').read())[:6]}
    except Exception: names = set()
    names |= {x.get('name', '').lower() for x in L if x.get('k') and not x.get('dup')}
    names -= GEN
    added = 0
    for src, vid, t, url in sorted(found, key=lambda x: {'tg': 0, 'rt': 1, 'yt': 2}[x[0]]):
        head = re.sub(r'\W+', '', t.strip().split('\n')[0]).lower()[:40]
        if head and head in heads: L.append({'src': src, 'id': vid, 'dup': 1, 'head': t.strip().split('\n')[0][:80]}); continue
        if name_of(t).lower() in names: L.append({'src': src, 'id': vid, 'dup': 1, 'head': t.strip().split('\n')[0][:80]}); continue
        stem = 'n' + hashlib.md5((src + str(vid)).encode()).hexdigest()[:7]
        try:
            dur = save(stem, ['yt-dlp', '-q', '-f', 'best[height<=1080][ext=mp4]/best[height<=1080]/best', url] if src in ('rt', 'yt') else ['curl', '-sL', '--max-time', '300', '-o', os.path.join(ROOT, stem + '.mp4.src'), url])
        except Exception as e: print('Скачать не вышло', src, vid, e); continue
        L.insert(0, {'src': src, 'id': vid, 'k': stem, 'name': name_of(t), 'model': model_of(t), 'dur': dur, 'head': t.strip().split('\n')[0][:80]})
        heads.add(head); names.add(name_of(t).lower()); added += 1; print('Новый отзыв', src, vid, name_of(t))
    json.dump(L, open(NEW, 'w'), ensure_ascii=False, indent=1)
    print('добавлено', added)
if __name__ == '__main__': main()
