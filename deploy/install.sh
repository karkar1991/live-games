#!/usr/bin/env bash
# LIVE Games — one-line installer / updater for a VPS that already runs Docker + Traefik
set -e
REPO="https://github.com/karkar1991/live-games.git"
DIR="/opt/live-games"
DOMAIN="${DOMAIN:-game.worknexaorbit.tech}"
say(){ printf "\n\033[1;33m▶ %s\033[0m\n" "$*"; }

say "1/5  Getting the game files"
command -v git >/dev/null || (apt-get update -y && apt-get install -y git)
if [ -d "$DIR/.git" ]; then git -C "$DIR" pull --ff-only; else git clone "$REPO" "$DIR"; fi
cd "$DIR/deploy"

say "2/5  Finding Traefik"
T=$(docker ps --format '{{.Names}} {{.Image}}' | grep -i traefik | head -1 | awk '{print $1}')
if [ -z "$T" ]; then echo "❌ Traefik container not found. Is Traefik running?"; exit 1; fi
NET=$(docker inspect -f '{{range $k,$v := .NetworkSettings.Networks}}{{$k}} {{end}}' "$T" | tr ' ' '\n' | grep -v '^bridge$' | grep -v '^$' | head -1)
ARGS=$(docker inspect -f '{{join .Config.Cmd " "}} {{join .Args " "}}' "$T" 2>/dev/null || true)
CR=$(echo "$ARGS" | grep -o 'certificatesresolvers\.[A-Za-z0-9_-]*' | head -1 | cut -d. -f2)
EP=$(echo "$ARGS" | grep -o 'entrypoints\.[A-Za-z0-9_-]*\.address=:443' | head -1 | cut -d. -f2)
if [ -z "$CR" ] || [ -z "$EP" ]; then
  CFG=$(docker exec "$T" sh -c 'cat /etc/traefik/traefik.yml /etc/traefik/traefik.yaml /etc/traefik/traefik.toml 2>/dev/null' || true)
  [ -z "$CR" ] && CR=$(echo "$CFG" | awk '/certificatesResolvers:/{f=1;next} f&&/^  [A-Za-z0-9_-]+:/{gsub(/[: ]/,"");print;exit}')
  [ -z "$EP" ] && EP=$(echo "$CFG" | grep -B1 'address: *":443"' | head -1 | tr -d ' :')
fi
CR=${CR:-letsencrypt}; EP=${EP:-websecure}
echo "   Traefik: $T   network: $NET   entrypoint: $EP   certresolver: $CR"

say "3/5  Control panel password"
if [ -f .env ] && grep -q '^ADMIN_PASSWORD=.' .env; then
  PASS=$(grep '^ADMIN_PASSWORD=' .env | cut -d= -f2-); echo "   (keeping the existing password)"
else
  while true; do
    read -r -s -p "   Type a password for the control panel: " PASS </dev/tty; echo
    read -r -s -p "   Type it again: " PASS2 </dev/tty; echo
    [ -n "$PASS" ] && [ "$PASS" = "$PASS2" ] && break; echo "   ❌ Empty or not the same — try again"
  done
fi
cat > .env <<ENV
DOMAIN=$DOMAIN
TRAEFIK_NETWORK=$NET
ENTRYPOINT=$EP
CERTRESOLVER=$CR
ADMIN_PASSWORD=$PASS
ENV
chmod 600 .env; mkdir -p data

say "4/5  Building and starting (first time takes 1-2 minutes)"
docker compose up -d --build

say "5/5  Checking"
sleep 3
if docker ps --format '{{.Names}}' | grep -q '^live-games$'; then
  IP=$(curl -s -4 ifconfig.me || hostname -I | awk '{print $1}')
  echo
  echo "✅ DONE!"
  echo "   Control panel : https://$DOMAIN/control.html   (user: anything, password: yours)"
  echo "   Game overlay  : https://$DOMAIN/overlay.html"
  echo "   DNS: make sure an A record  game  →  $IP  exists for worknexaorbit.tech"
else
  echo "❌ Container did not start. Logs:"; docker logs --tail 40 live-games
fi
