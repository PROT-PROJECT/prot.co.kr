#!/usr/bin/env bash
# 서버의 cron 이 실행한다. 브랜치에 새 커밋이 있으면 배포한다 (저장소가 public 이라 GitHub 러너를 서버에 두지 않는다)
#   prot.co.kr.sh dev|prod             새 커밋이 있으면 배포
#   prot.co.kr.sh dev|prod mark        지금 커밋은 배포한 것으로 기록만 (설치할 때)
#   prot.co.kr.sh dev|prod rollback [릴리스 폴더]
set -eo pipefail

NAME=prot.co.kr
REQUIRED="Gate Web"
ROOT=${ROOT:-/var/www}
STATE=${STATE:-$HOME/prot-deploy}
REPO=${REPO:-https://github.com/PROT-PROJECT/$NAME.git}
TARGET_ENV=$1
ACTION=${2:-deploy}

case "$TARGET_ENV" in
  dev) BRANCH=dev ;;
  prod) BRANCH=main ;;
  *) echo "사용법: $0 dev|prod [mark|rollback]" >&2; exit 1 ;;
esac

# 운영은 그 커밋의 CI(필수 검사)가 모두 성공해야 배포한다
ci_passed() {
  curl -fsS "https://api.github.com/repos/PROT-PROJECT/$NAME/commits/$1/check-runs?per_page=100" |
    REQUIRED="$REQUIRED" python3 -c 'import json,os,sys
runs=json.load(sys.stdin)["check_runs"]
ok=all(any(r["name"]==n and r["conclusion"]=="success" for r in runs) for n in os.environ["REQUIRED"].split())
sys.exit(0 if ok else 1)'
}

if [ "$TARGET_ENV" = prod ]; then BASE=$ROOT/app.prot.co.kr; FRONT=front; APP=app.prot.co.kr; PORT=3000
else BASE=$ROOT/app.dev.prot.co.kr; FRONT=front-dev; APP=app.dev.prot.co.kr; PORT=3001; fi
CUR=$BASE/current

healthy() { sleep 5; [ "$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PORT/")" = "200" ]; }

deploy() {
  SRC=$(mktemp -d)
  trap 'rm -rf "$SRC"' EXIT
  git -C "$SRC" init -q
  git -C "$SRC" fetch -q --depth=1 "$REPO" "$SHA"
  git -C "$SRC" checkout -q FETCH_HEAD

  REL=$BASE/releases/${SHA:0:7}-$(date +%Y%m%d%H%M%S)
  mkdir -p "$REL"
  rsync -a --delete --exclude .git "$SRC/" "$REL/"
  ln -sfn "$ROOT/shared/$FRONT/.env.local" "$REL/.env.local"
  if [ -d "$CUR/node_modules" ] && cmp -s "$CUR/package-lock.json" "$REL/package-lock.json"; then
    cp -al "$CUR/node_modules" "$REL/node_modules"
  else
    (cd "$REL" && npm ci --no-audit --no-fund)
  fi
  (cd "$REL" && NODE_OPTIONS=--max-old-space-size=1536 npm run build && test -f .next/BUILD_ID)
  PREV=$(readlink "$CUR" || true)
  ln -sfn "$REL" "$CUR"
  pm2 reload "$APP" --update-env || pm2 start npm --name "$APP" --cwd "$CUR" -- start -- -p "$PORT"
  pm2 save
  if ! healthy; then
    [ -n "$PREV" ] && ln -sfn "$PREV" "$CUR" && pm2 reload "$APP" --update-env
    echo "새 빌드가 200 을 주지 않아 이전 릴리스로 되돌림"; exit 1
  fi
  ls -1dt "$BASE"/releases/* | tail -n +4 | xargs -r rm -rf
  echo "deployed: $(basename "$REL")"
}

# $1: 릴리스 폴더 이름. 비우면 직전 릴리스
rollback() {
  NOW=$(readlink "$CUR")
  if [ -n "$1" ]; then
    case "$1" in */*|..*) echo "release 이름이 올바르지 않습니다" >&2; exit 1;; esac
    TARGET=$BASE/releases/$1
  else
    TARGET=$(ls -1dt "$BASE"/releases/* | grep -Fvx "$NOW" | head -n 1)
  fi
  [ -f "$TARGET/.next/BUILD_ID" ] || { echo "되돌릴 릴리스가 없습니다: $TARGET" >&2; exit 1; }
  ln -sfn "$TARGET" "$CUR"
  pm2 reload "$APP" --update-env
  if ! healthy; then
    ln -sfn "$NOW" "$CUR"; pm2 reload "$APP" --update-env
    echo "되돌린 릴리스가 200 을 주지 않아 원래대로 복구" >&2; exit 1
  fi
  echo "rolled back to $(basename "$TARGET")"
}

mkdir -p "$STATE"
MARK=$STATE/$NAME.$TARGET_ENV.sha

if [ "$ACTION" = rollback ]; then rollback "$3"; exit; fi

SHA=$(git ls-remote "$REPO" "refs/heads/$BRANCH" | cut -f1)
[ -n "$SHA" ] || { echo "$BRANCH 커밋을 읽지 못했습니다" >&2; exit 1; }
if [ "$ACTION" = mark ]; then echo "$SHA" > "$MARK"; echo "기록: $TARGET_ENV $SHA"; exit 0; fi
[ "$SHA" != "$(cat "$MARK" 2>/dev/null || true)" ] || exit 0
[ "$TARGET_ENV" != prod ] || ci_passed "$SHA" || exit 0

# 실패한 커밋을 1분마다 다시 배포하지 않게 먼저 기록한다. 다시 하려면 $MARK 를 지운다
echo "$SHA" > "$MARK"
echo "== $(date '+%F %T') $NAME $TARGET_ENV $SHA"
deploy
