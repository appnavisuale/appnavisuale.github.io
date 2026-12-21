#!/bin/bash
# Настройка сервера демо-приложений: проект.appstoreone.online -> папка проекта в репозитории
set -e
DOMAIN=appstoreone.online
REPO=https://github.com/appnavisuale/appnavisuale.github.io.git
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y git caddy
rm -rf /srv/repo && git clone --depth 1 "$REPO" /srv/repo
mkdir -p /srv/hosts
cat > /usr/local/bin/apps-sync <<S
#!/bin/bash
cd /srv/repo && git fetch -q --depth 1 origin main && git reset -q --hard origin/main
mkdir -p /srv/hosts.new
while read -r a; do a=\$(echo "\$a" | tr -cd 'a-z0-9-'); [ -n "\$a" ] && [ -f "/srv/repo/\$a/index.html" ] && ln -sfn "/srv/repo/\$a" "/srv/hosts.new/\$a.$DOMAIN"; done < /srv/repo/deploy/apps.txt
rm -rf /srv/hosts.old; mv /srv/hosts /srv/hosts.old 2>/dev/null || true; mv /srv/hosts.new /srv/hosts; rm -rf /srv/hosts.old
S
chmod +x /usr/local/bin/apps-sync
/usr/local/bin/apps-sync
echo '* * * * * root /usr/local/bin/apps-sync >/dev/null 2>&1' > /etc/cron.d/apps-sync
cat > /etc/caddy/Caddyfile <<C
{
	on_demand_tls {
		ask http://localhost:9123/ok
	}
}
http://localhost:9123 {
	@ok file {
		root /srv/hosts/{query.domain}
		try_files /index.html
	}
	respond @ok 200
	respond 404
}
https:// {
	tls {
		on_demand
	}
	root * /srv/hosts/{host}
	encode gzip
	header /*.html Cache-Control "no-cache"
	header / Cache-Control "no-cache"
	file_server
}
C
if command -v ufw >/dev/null && ufw status | grep -q active; then ufw allow 80/tcp; ufw allow 443/tcp; fi
systemctl enable caddy
systemctl restart caddy
echo
echo "ГОТОВО. Сайты: $(ls /srv/hosts | tr '\n' ' ')"
