# The Karnas Chronicles: Divided Dominion — 웹사이트

게임을 소개하는 랜딩 사이트, noizze games 게임 목록 페이지(games.noizze.net), 사이트 전체의 nginx 설정입니다.

`karnas-gateway` 저장소에서 분리했습니다. 원본 커밋은 `8becafa` 이며 이력은
가져오지 않았습니다.

## 관련 저장소

| 저장소 | 역할 |
|---|---|
| `karnas-gateway` | WebSocket ↔ TCP 게이트웨이. nginx 가 `/ws` 를 프록시한다 |
| `karnas-client` | Godot 클라이언트. 웹 빌드는 `/play/` 에 배포한다 |
| `karnas-server` | MUD 서버. 프로토콜 계약은 `docs/protocol/` |

## 구성

```
├── public/        랜딩 정적 자산 (index.html, style.css, landing.css, app.js, text.js, title-logo.png, img/)
├── public-games/  게임 목록 페이지 games.noizze.net (index.html, style.css, app.js, text.js, fonts/)
├── icons/         사이트 아이콘(K) 원본 SVG 와 생성 스크립트 build.py
├── nginx.conf     정적 루트, /play/, /ws 프록시
├── deploy/nginx/  games.noizze.net, karnas.noizze.net 운영 server 블록
└── DEPLOYMENT.md  배포 절차
```

랜딩은 플레이어가 읽는 게임 소개입니다. 첫 화면(로고, 세 문장, itch.io 내려받기 단추), 게임 방식, 이야기의
시작, 지금 할 수 있는 것, 맨 아래의 내려받기 단추 순서이고, 위 막대에 로그인 입구(`/account/?next=/`)가 있습니다.
지금 게임에서 되는 것만 적습니다.

`style.css` 는 계정, 경매장, 관리 화면도 함께 부르므로 모두가 쓰는 규칙만 둡니다. 첫 화면에만 쓰는 모양은
`landing.css` 에 둡니다.

계정 생성은 없고, Godot 클라이언트가 게임 채널의 `register` 로 직접 합니다. 빌드 도구 없는 HTML, CSS, 바닐라
JavaScript 입니다.

문구는 `public/text.js` 에 영어와 한국어로 있습니다. 영어 문구는 영국 영어로
씁니다.

### 게임 화면 그림

게임이 영어로 나오므로 두 언어 모두 영어 화면을 씁니다. 1280x720 게임 창에서 아래 자리(왼쪽, 위, 오른쪽,
아래)를 잘라 씁니다. 장면 이름은 `karnas-client` 의 `tools/landing-shots/scenes.json` 의 것입니다.

| 파일(`public/img/`) | 쓰는 곳 | 장면 | 자리 |
|---|---|---|---|
| `hero-square.webp` | 첫 화면 | `square` | 227, 70, 937, 504 |
| `og-square.jpg` | 공유 미리보기(og:image) | `square` | 111, 70, 937, 504 |
| `explore-lodge.webp` | 탐험 | `v21-owin` | 214, 70, 930, 446 |
| `talk-priest.webp` | 대화, 크게 보기 | `church` 의 `dialogue` | 24, 359, 1256, 660 |
| `talk-priest-m.webp` | 대화, 위쪽 | 위와 같음 | 24, 359, 779, 660 |
| `talk-replies-m.webp` | 대화, 아래쪽 | 위와 같음 | 787, 410, 1145, 510 |
| `combat-kobold.webp` | 전투 | `v21-den` 의 `v21-den-fight` | 236, 88, 1000, 506 |
| `combat-kobold-m.webp` | 전투, 휴대폰 위쪽 | 위와 같음 | 236, 150, 1000, 368 |
| `combat-log-m.webp` | 전투, 휴대폰 아래쪽 | 위와 같음 | 388, 368, 746, 504 |
| `together-lurker.webp` | 함께하기 | `dungeon` | 236, 88, 1060, 496 |
| `den-entry.webp` | 던전 | `v21-den` 의 `v21-den-entry` | 196, 56, 900, 500 |
| `story-church.webp` | 이야기 | `church` | 111, 70, 937, 504 |

휴대폰 그림은 폭 512px 이하에서 위아래로 이어 보입니다. 대화는 창이 가로로 길어 모든 폭에서 위아래로 이어
보이고, 누르면 창 전체(`talk-priest.webp`)가 크게 나옵니다. 게임의 창 배치가 바뀌면 자리도 다시 잽니다.

## 로컬 미리보기

`index.html` 이 `/style.css` 같은 절대 경로를 쓰므로 `file://` 로 열면 자산을
찾지 못합니다. HTTP 서버로 엽니다.

```bash
python -m http.server 8080 -d public
# http://localhost:8080

python -m http.server 8081 -d public-games    # 게임 목록 페이지
```

`/ws` 프록시는 없으므로 미리보기에서는 게임 접속이 되지 않습니다.

## 배포

[DEPLOYMENT.md](./DEPLOYMENT.md) 를 보십시오.

## 라이선스

MIT

사이트 아이콘의 K 는 Berkshire Swash 글꼴의 글리프를 외곽선 path 로 바꾼 것입니다.
(c) 2012 Brian J. Bonislawsky DBA Astigmatic, Reserved Font Name "Berkshire Swash",
SIL Open Font License 1.1([icons/OFL-BerkshireSwash.txt](./icons/OFL-BerkshireSwash.txt)).
글꼴 파일은 저장소에 넣지 않습니다. 게임 목록 페이지의 Anton 글꼴(SIL OFL 1.1)은
`public-games/fonts/OFL-Anton.txt` 를 보십시오.
