# 배포 가이드

랜딩 사이트와 nginx 설정을 배포하는 절차입니다. 게이트웨이 배포는
`karnas-gateway` 저장소의 `DEPLOYMENT.md` 를 보십시오.

## 배치 구조

```
브라우저 ─┬→ nginx ─┬→ /            정적 랜딩 (이 저장소의 public/)
          │         ├→ /play/       웹 클라이언트 (Godot 저장소의 build/web/)
          │         ├→ /account/    계정 페이지 (이 저장소의 public/account/)
          │         ├→ /market/     경매장 (이 저장소의 public/market/)
          │         ├→ /admin/      관리 화면 (이 저장소의 public/admin/, karnas.noizze.net)
          │         ├→ /api/        웹 서비스 :8402 (karnas-server, 계정 인증·관리 API)
          │         └→ /ws          게이트웨이 :3000 → MUD :4000
          │
Godot ────┴→ nginx → /ws → 게이트웨이 → MUD 서버
```

nginx 가 정적 자산을 모두 서빙합니다. 게이트웨이는 WebSocket 두 채널만 맡고
포트 3000 을 외부에 노출하지 않습니다.

## 랜딩

```bash
sudo mkdir -p /var/www/mud
sudo cp -r public/* /var/www/mud/
```

없는 파일은 404 로 둡니다. 단일 페이지이므로 `index.html` 로 되돌리지 않습니다.
정적 파일이 404 면 웹 루트에 `index.html` 이 있는지 먼저 확인합니다.

### 자산 버전(캐시 무효화)

nginx 는 css·js 를 1시간 캐시하게 보냅니다(`expires 1h`). 새 `index.html` 과 캐시된 옛
`text.js` 가 섞이지 않도록 `index.html` 은 `style.css`, `landing.css`, `text.js`, `app.js` 를
`?v=<값>` 을 붙여 부릅니다. 저장소에는 `?v=1` 로 두고, 파일을 올린 뒤 서버에서 그 값을
올린 커밋의 짧은 해시로 바꿉니다. 랜딩과 게임 목록 모두 이 줄을 실행합니다.
게임 화면(`img/*.webp`, `og-square.jpg`)도 1시간 캐시라 같은 이름으로 바꾸면 옛 그림이 남으므로
`index.html` 에서 `?v=` 를 붙여 부르고, 같은 줄이 함께 바꿉니다.

```bash
V=$(git rev-parse --short HEAD)   # 로컬 저장소에서 구한 값을 서버 명령에 넘긴다
sudo sed -i "s/?v=[0-9A-Za-z]*/?v=$V/g" /var/www/mud/index.html /var/www/games/index.html
```

`app.js` 는 `text.js` 에 없는 키를 만나면 키 이름 대신 `index.html` 의 기본 문구(영어)를
그대로 둡니다. 판이 잠깐 어긋나도 키 이름이 화면에 나오지 않습니다.

## nginx

```bash
sudo cp nginx.conf /etc/nginx/conf.d/karnas.conf
sudo nginx -t && sudo systemctl reload nginx
```

`root` 와 `server_name`, 인증서 경로는 배포 환경에 맞게 고칩니다. 상위는
`127.0.0.1:3000` 입니다.

SELinux 가 enforcing 이면 nginx 가 상위로 나갈 수 있어야 합니다.

```bash
setsebool -P httpd_can_network_connect 1
```

`/ws` 위치에는 `Upgrade`, `Connection` 헤더가 있어야 101 로
올라갑니다. 그 밖의 경로는 게이트웨이가 404 로 거부합니다.

## games.noizze.net, karnas.noizze.net

| 주소 | 내용 | 웹 루트 | nginx |
|---|---|---|---|
| games.noizze.net | 게임 목록 (`public-games/`) | `/var/www/games/` | `deploy/nginx/games.conf` |
| karnas.noizze.net | 랜딩, `/play/`, `/account/`, `/market/`, `/admin/`, `/api/` | `/var/www/mud/` (mud.noizze.net 과 같음) | `deploy/nginx/karnas.conf` |

80 포트는 두 주소 모두 `deploy/nginx/games-karnas-http.conf` 가 맡습니다. ACME
확인 경로만 열고 나머지는 443 으로 보냅니다. `/ws` 는 mud.noizze.net 에만
있습니다. 기존 `conf.d/mud.conf` 는 바꾸지 않습니다.

보드게임은 `https://games.noizze.net/boardgames/` 로 서비스합니다. 파일은
`/var/www/games/boardgames/`, WebSocket(`/boardgames/ws`)은 `127.0.0.1:3201` 입니다.
파일과 컨테이너는 noizze-boardgames 저장소가 올리고, 이 저장소는 `games.conf` 의
location 네 개만 맡습니다. 게임 목록을 다시 올릴 때 `/var/www/games/boardgames/` 를
지우지 마세요(`rsync --delete` 등 금지, 위 `cp -r` 는 괜찮습니다).

인증서는 certbot webroot 로 받습니다. 운영 certbot 에는 nginx 플러그인이 없고,
standalone 은 nginx 를 멈춰야 합니다. 443 블록은 인증서가 없으면 `nginx -t` 를
통과하지 못하므로 80 블록 → 인증서 → 443 블록 순서로 올립니다.

```bash
# 1. 정적 파일
sudo mkdir -p /var/www/games /var/www/letsencrypt
sudo cp -r public-games/* /var/www/games/
sudo cp -r public/* /var/www/mud/          # 랜딩. /play/ 는 그대로 둔다
sudo sed -i "s/?v=[0-9A-Za-z]*/?v=$V/g" /var/www/mud/index.html /var/www/games/index.html   # 자산 버전, 위 '랜딩' 절

# 2. 80 블록
sudo cp deploy/nginx/games-karnas-http.conf /etc/nginx/conf.d/
sudo nginx -t && sudo systemctl reload nginx

# 3. 인증서 (/etc/letsencrypt/live/<도메인>/)
sudo /usr/local/bin/certbot certonly --webroot -w /var/www/letsencrypt -d games.noizze.net
sudo /usr/local/bin/certbot certonly --webroot -w /var/www/letsencrypt -d karnas.noizze.net

# 4. 443 블록
sudo cp deploy/nginx/games.conf deploy/nginx/karnas.conf /etc/nginx/conf.d/
sudo nginx -t && sudo systemctl reload nginx
```

확인:

```bash
curl -sI http://games.noizze.net/ | head -1                 # 301
curl -sI https://games.noizze.net/ | head -1                # 200
curl -sI https://karnas.noizze.net/play/ | grep -i cross-origin
curl -sI https://karnas.noizze.net/play/index.wasm | grep -i content-type   # application/wasm
```

랜딩 상단의 '← noizze games' 링크 주소는 `public/app.js` 의 `GAMES_HOME` 한 곳에
있습니다.

## 계정 페이지와 웹 서비스

`/account/` 는 게임 계정으로 웹에 로그인해 2단계 인증(TOTP)을 켜고 비밀번호를 바꾸는
정적 페이지입니다. 같은 출처의 `/api/` 를 부르고, nginx 가 그것을 웹 서비스로 넘깁니다.
웹 서비스는 `karnas-server` 의 별도 진입점이며 기동과 비밀값 설정은 그 저장소의
`README.Docker.md` '웹 서비스' 절을 봅니다. 웹 서비스가 꺼져 있어도 게임 접속은 됩니다.

- 정적 파일은 랜딩과 같이 올립니다(`public/*` 에 `account/` 가 들어 있다).
  `account/index.html` 의 `?v=1` 도 위 '자산 버전' 절처럼 바꿉니다.
- 탈퇴(`/account/#leave`)는 웹 서비스의 `/api/account/leave` 를 씁니다. 이 주소가 있는 서버가 나간 뒤에 올립니다.
  먼저 올리면 탈퇴 단추를 눌렀을 때 오류만 보입니다.
- QR 은 `public/account/vendor/qrcode-1.4.4.js`(qrcode-generator, MIT)로 그립니다.
  CDN 을 쓰지 않습니다.
- 세션 쿠키는 `__Host-` 접두의 `Secure` 쿠키라 https 에서만 붙습니다.
- 웹 서비스는 상태를 바꾸는 요청의 `Origin` 을 `WEB_ORIGIN`(기본
  `https://karnas.noizze.net`)과 비교합니다. 주소가 바뀌면 그 값도 바꿉니다.

```bash
sudo sed -i "s/?v=[0-9A-Za-z]*/?v=$V/g" /var/www/mud/account/index.html
curl -s https://karnas.noizze.net/api/health          # {"ok": true, ...}
curl -sI https://karnas.noizze.net/account/ | grep -i content-security-policy
```

## 경매장

`/market/` 은 웹 전용 위탁 거래(고정가와 입찰) 페이지입니다(정적, 바닐라 JS). 같은 출처의
`/api/market/*` 를 부르며 nginx 는 바꿀 것 없이 기존 `/api/` 프록시를 씁니다. 로그인은 계정
페이지에서 하고 돌아옵니다(`/account/?next=/market/`). 목록·상세는 웹 로그인이면 보이고, 팔기·사기·
입찰·수령은 2단계 인증을 마친 세션만 됩니다. 계정 페이지 첫 화면에 경매장 링크가 있습니다.

- 정적 파일은 랜딩과 같이 올립니다(`public/*` 에 `market/` 이 들어 있다).
  `market/index.html` 과 `account/index.html` 의 `?v=` 도 '자산 버전' 절처럼 바꿉니다.
- `deploy/nginx/karnas.conf` 의 `/market/` 위치가 `/account/` 와 같은 CSP·`X-Frame-Options: DENY`·
  `Cache-Control: no-store` 를 붙입니다. 운영 conf 에 이 위치를 더한 뒤 `nginx -t` 로 확인합니다.
- 경매장을 열고 닫는 것은 서버 설정 `market.enabled`(`ops_settings`, 기본 꺼짐)입니다. 꺼져 있으면
  API 가 `SERVICE_UNAVAILABLE` 이고 페이지는 "준비 중" 을 보입니다. 페이지를 먼저 올려 두어도 됩니다.
- 시험 재화 기간(서버 설정 `market.test_units`)에는 가격·잔액마다 "시험 재화" 표시가 붙고 실제 통화
  환산값을 숨깁니다. 판매자 표시는 지갑 화면처럼 웹 서비스의 `KARNAS_PAY_SELLER` 가 있을 때만 보입니다.

```bash
sudo sed -i "s/?v=[0-9A-Za-z]*/?v=$V/g" /var/www/mud/market/index.html /var/www/mud/account/index.html
curl -sI https://karnas.noizze.net/market/ | grep -i content-security-policy
curl -s https://karnas.noizze.net/api/market/listings      # 로그인 없이 401 SESSION_EXPIRED
```

## 관리 화면

`/admin/` 은 karnas.noizze.net 의 관리 화면(정적, 바닐라 JS)입니다. 같은 출처의
`/api/admin/*` 를 부릅니다. 관리자는 `/account/` 에서 비밀번호와 2단계 인증 코드로
로그인한 뒤 들어오고(`/account/?next=/admin/`), 관리 화면을 15분 쓰지 않으면 코드를 다시
넣습니다. 관리자 지정은 관리 화면의 계정 상세에서 합니다.

- 정적 파일은 랜딩과 같이 올립니다(`public/*` 에 `admin/` 이 들어 있다).
  `admin/index.html` 의 `?v=1` 도 '자산 버전' 절처럼 바꿉니다.
- `deploy/nginx/karnas.conf` 의 `/admin/` 위치가 `X-Frame-Options: DENY` 와 CSP 를 붙입니다.
  접속 주소를 묶으려면 그 위치의 `allow`/`deny` 주석을 풉니다.
- 지갑·경매·설정 화면은 지갑과 경매장 기능이 들어오면 붙습니다.
- mud.noizze.net 의 옛 `/admin`(게이트웨이 → 4001, Godot 어드민 패널)은 닫습니다(item 99).
  저장소의 `nginx.conf` 는 그 위치를 `return 404` 로 바꿨습니다(같은 웹 루트의 `admin/` 정적 파일이
  보안 헤더 없이 열리지 않게). 운영 `conf.d/mud.conf` 반영은 운영 반영 절차를 따릅니다.

```bash
sudo sed -i "s/?v=[0-9A-Za-z]*/?v=$V/g" /var/www/mud/admin/index.html
curl -sI https://karnas.noizze.net/admin/ | grep -i x-frame-options   # DENY
```

## 클라이언트 배포

웹 클라이언트는 `/play/` 에 둡니다(아래 절). 랜딩은 `/play/` 로 안내하지 않습니다
(owner 결정 2026-12-03). Windows 개발 빌드는 itch.io
(`noizzegame/karnas`)에서, 소식은 디스코드에서 나눕니다. 파일을 이 사이트에 올리지
않으므로 nginx 에 내려받기 경로가 없습니다.

랜딩에는 내려받기 링크가 없습니다(item 132, 2026-12-12). 스토어 단추(Steam, Google Play,
App Store)는 스토어 페이지가 열릴 때까지 링크 없는 'COMING SOON' 글자 단추입니다.

## 웹 클라이언트

Godot 저장소에서 `bash scripts/godot-build.sh --web` 이 낸 `build/web/` 을
서버에 복사합니다.

```bash
sudo mkdir -p /var/www/mud/play
sudo cp <Godot 저장소>/build/web/* /var/www/mud/play/
```

`https://<도메인>/play/` 로 열립니다.

교차 출처 격리 헤더(COOP/COEP)는 두지 않습니다. Godot 4.7 에서
`thread_support=false` 로 내보내므로 `SharedArrayBuffer` 와 워커 파일이 없습니다.
스레드 빌드로 되돌린다면 `/play/` 위치에 두 헤더를 다시 넣어야 합니다.

```
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

`/play/` 위치의 `^~` 는 남깁니다. 없으면 위쪽 정적 자산 정규식
(`~* \.(css|js|...)$`)이 `/play/` 의 `.js` 를 먼저 잡아 랜딩용 캐시 규칙을
적용합니다. nginx 는 접두사 위치에 `^~` 가 있을 때만 정규식 검사를 건너뜁니다.

`wasm` 형식도 확인하십시오. nginx 의 `mime.types` 에 그 항목이 들어간 것은
1.21.4 부터입니다. 그 이전 버전은 `application/octet-stream` 으로 내보내고
브라우저의 `instantiateStreaming` 이 거부합니다. `nginx.conf` 는 `/play/` 안의
정규식 위치에서 `default_type` 으로 지정합니다.

```bash
for f in / index.js index.wasm; do
  echo "--- $f"
  curl -sI "https://<도메인>/play/$f" | grep -iE "^HTTP|content-type"
done
```

`index.wasm` 은 `application/wasm` 이어야 합니다.

wasm 은 35MB 입니다. `gzip_types` 에 `application/wasm` 을 넣어 두었습니다.

클라이언트가 붙는 주소는 Godot 저장소의 접속 프로파일이 정합니다. 상용은
`wss://mud.noizze.net/ws` 입니다.

## 배포 확인

```bash
curl -sI https://<도메인>/ | head -1
npx wscat -c wss://<도메인>/ws    # welcome 이 오면 게이트웨이까지 이어졌다
```

## 보안

1. 게이트웨이 포트(3000), MUD 어드민 포트(4001), 웹 서비스 포트(8402)를 외부에
   노출하지 않습니다. 웹 서비스는 nginx 가 넣는 `X-Real-IP` 를 믿으므로 nginx 를
   거치지 않고 닿으면 안 됩니다.
2. TLS 를 nginx 에서 종단합니다. 클라이언트는 `wss://` 로 붙습니다.
