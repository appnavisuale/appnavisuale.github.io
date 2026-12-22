#!/usr/bin/env python3
"""Ссылка для Telegram с превью для клиентского сайта (руководитель 22.12.2026, для всех будущих сайтов).
Наш сервер сайтов в России, Telegram до него не достаёт — превью пустое. Этот скрипт делает страницу-переход
на GitHub: <app>/app/index.html с заголовком, описанием и обложкой (og-cover.jpg с GitHub), без мгновенного
перехода в разметке (иначе Telegram уходит по нему и снова не видит превью); человек сразу попадает на сайт.
Запуск: python3 deploy/tglink.py baw  →  ссылка https://appnavisuale.github.io/baw/app/
Обложка — <app>/og-cover.jpg (1200×630); в <app>/index.html og:image тоже ставить на GitHub."""
import re, sys, html, pathlib
app = sys.argv[1]; root = pathlib.Path(__file__).resolve().parent.parent
src = (root / app / 'index.html').read_text(encoding='utf-8')
def meta(p):
    m = re.search(r'<meta[^>]+(?:property|name)="%s"[^>]+content="([^"]*)"' % re.escape(p), src)
    return m.group(1) if m else ''
title = meta('og:title') or (re.search(r'<title>([^<]*)', src) or [None, app])[1]
desc = meta('og:description') or meta('description')
site_name = meta('og:site_name') or title
site = 'https://%s.appstoreone.online/' % app
gh = 'https://appnavisuale.github.io/%s/' % app
out = f'''<!doctype html><html lang="ru"><head><meta charset="utf-8">
<title>{title}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:site_name" content="{site_name}">
<meta property="og:type" content="website">
<meta property="og:url" content="{gh}app/">
<meta property="og:image" content="{gh}og-cover.jpg?v=2">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<style>body{{margin:0;background:#0b0d0c}}</style>
</head><body><script>location.replace('{site}'+location.search)</script></body></html>
'''
(root / app / 'app').mkdir(exist_ok=True); (root / app / 'app' / 'index.html').write_text(out, encoding='utf-8')
print(gh + 'app/')
