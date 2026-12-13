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
├── public/        랜딩 정적 자산 (index.html, style.css, app.js, text.js, title-logo.png, img/)
├── public-games/  게임 목록 페이지 games.noizze.net (index.html, style.css, app.js, text.js, fonts/)
├── icons/         사이트 아이콘(K) 원본 SVG 와 생성 스크립트 build.py
├── nginx.conf     정적 루트, /play/, /ws 프록시
├── deploy/nginx/  games.noizze.net, karnas.noizze.net 운영 server 블록
└── DEPLOYMENT.md  배포 절차
```

랜딩은 소개(세 문장, 경매장 소개, 특징 다섯 줄과 게임 화면, 출시 예정 스토어 단추)와 위 막대의 로그인 입구(`/account/?next=/`)만 둡니다.
게임 화면(`public/img/`)은 언어별 webp 이고, 공유 미리보기(og:image)는 `img/og-church.jpg` 입니다.
계정 생성은 없고, Godot 클라이언트가 게임 채널의 `register` 로 직접 합니다. 빌드 도구 없는 HTML, CSS, 바닐라
JavaScript 입니다.

문구는 `public/text.js` 에 영어와 한국어로 있습니다. 영어 문구는 영국 영어로
씁니다.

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
