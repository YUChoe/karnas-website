/*
 * 랜딩 사이트 문구. 영어와 한국어를 함께 담는다.
 *
 * 로직과 나누어 두는 것은 게임 클라이언트와 같은 방식이다. 문구를 고치는 일과
 * 동작을 고치는 일이 서로 섞이지 않는다.
 *
 * 내용은 MVP 범위(기획 위키 plan.mvp-scope)와 서버 docs/world/WorldView.md 에
 * 있는 것만 쓴다. 아직 없는 기능은 있다고 쓰지 않는다. 첫 장 결말의 실마리는
 * 스포일러라 쓰지 않는다. 고유명사 영어 표기는 서버 번역(Greyhaven, Ash
 * Knights, Archmage)을 따른다.
 *
 * 영어는 영국 철자를 쓴다.
 */

'use strict';

window.LANDING_TEXT = {
  'meta.description': {
    en: 'A text-based multiplayer game set in what is left of the kingdom of '
      + 'Karnas after its war with the mages.',
    ko: '마법사들과의 전쟁에서 무너진 카르나스 왕국을 배경으로 한 텍스트 기반 '
      + '멀티플레이 게임.'
  },
  'nav.home': { en: '← noizze games', ko: '← noizze games' },
  'nav.login': { en: 'Log in', ko: '로그인' },
  'nav.login.note': { en: 'New accounts are made in the game.', ko: '새 계정은 게임에서 만듭니다.' },
  'nav.account': { en: 'Account', ko: '계정' },
  'nav.market': { en: 'Market', ko: '경매장' },
  'nav.logout': { en: 'Log out', ko: '로그아웃' },
  'brand': {
    en: 'The Karnas Chronicles',
    ko: '카르나스 연대기'
  },
  'hero.title': {
    en: 'The Karnas Chronicles: Divided Dominion',
    ko: '카르나스 연대기: 분할된 지배권'
  },
  'hero.lede': {
    en:
      'The mages, led by the Archmage, won the war. Everyone knows that much. ' +
      'What nobody remembers clearly is their own past: where they came from, ' +
      'or how they lived before. You are no different.',
    ko:
      '전쟁은 대마법사가 이끄는 마법사들의 승리로 끝났습니다. 여기까지는 누구나 ' +
      '압니다. 하지만 자기가 어디서 왔고 전에는 어떻게 살았는지 또렷이 기억하는 ' +
      '사람은 없습니다. 당신도 그렇습니다.'
  },

  'about.title': { en: 'Chapter one: Greyhaven', ko: '첫 장: 잿빛 항구 요새' },
  'about.knights.title': { en: 'The Ash Knights', ko: '잿빛 기사단' },
  'about.knights.body': {
    en:
      'You came to the fortress as a refugee and now serve with the Ash ' +
      'Knights. Once Brother Marcus at the church has shown you the basics, ' +
      'you are free to go anywhere in or around the fortress.',
    ko:
      '당신은 요새로 들어온 난민이었고, 지금은 잿빛 기사단 소속입니다. 교회의 ' +
      '마르쿠스 수도사에게 기본을 배우고 나면 요새 안팎 어디든 갈 수 있습니다.'
  },
  'about.walls.title': { en: 'Outside the walls', ko: '성벽 밖' },
  'about.walls.body': {
    en:
      'Past the west gate there is a rubbish pit, and further west a village ' +
      'that has been ordered to leave. The stories of the first chapter can be ' +
      'taken in any order. Finish some of them and its last part opens.',
    ko:
      '서문 밖에는 쓰레기장이 있고, 더 서쪽에는 이주 명령을 받은 마을이 있습니다. ' +
      '첫 장의 이야기들은 순서 없이 해도 됩니다. 그중 몇 개를 마치면 마지막 ' +
      '이야기가 열립니다.'
  },
  'about.trade.title': { en: 'Traders and gear', ko: '상인과 물건' },
  'about.trade.body': {
    en:
      'The traders in the fortress sell gear and potions. Every item has a ' +
      'quality grade, and anything you no longer need can be sold back.',
    ko:
      '요새의 상인들은 장비와 물약을 팝니다. 물건마다 품질 등급이 있고, 쓰지 ' +
      '않는 물건은 상인에게 되팔 수 있습니다.'
  },
  'about.language': {
    en:
      'Each room is shown as a 9 by 9 isometric grid. You can play in English ' +
      'or Korean, and when you log back in you carry on where you left off.',
    ko:
      '방 하나는 9x9 칸의 아이소메트릭 화면으로 보입니다. 게임은 영어와 한국어로 ' +
      '할 수 있고, 다시 접속하면 하던 곳에서 이어집니다.'
  },
  'about.price': {
    en:
      'The whole story is free. The only things for sale will be cosmetic ' +
      'skins, and those are not ready yet.',
    ko:
      '이야기는 모두 무료입니다. 파는 것은 겉모습을 바꾸는 치장뿐이고, 그것도 ' +
      '아직 준비 중입니다.'
  },

  'shots.title': { en: 'Screenshots', ko: '화면' },
  'shots.town': {
    en: 'The square inside the fortress.',
    ko: '요새 안 광장.'
  },
  'shots.town.alt': {
    en: 'The game client showing the square inside the fortress',
    ko: '요새 안 광장을 보여 주는 게임 화면'
  },
  'shots.dialogue': {
    en: 'Talking to someone in the fortress.',
    ko: '요새 사람과 나누는 대화.'
  },
  'shots.dialogue.alt': {
    en: 'A conversation with an NPC and a list of replies',
    ko: 'NPC 와의 대화와 선택지 목록'
  },
  'shots.combat': {
    en: 'A fight.',
    ko: '전투.'
  },
  'shots.combat.alt': {
    en: 'A turn-based fight showing health and the turn order',
    ko: '체력과 턴 순서를 보여 주는 턴 방식 전투'
  },
  'shots.pending': {
    en: 'Screenshots are not ready yet.',
    ko: '화면 이미지는 아직 준비 중입니다.'
  },

  'download.title': { en: 'Ways to play', ko: '플레이 방법' },
  'download.windows': {
    en: 'Windows build (itch.io)',
    ko: 'Windows 빌드 (itch.io)'
  },
  'download.windows.note': {
    en: 'A test build from development. Unzip it and run it.',
    ko: '개발 중인 시험용 빌드입니다. 압축을 풀고 실행하면 됩니다.'
  },
  'download.discord': {
    en: 'Join the Discord',
    ko: '디스코드 참여하기'
  },
  'download.discord.note': {
    en: 'We post development news there and read what players tell us.',
    ko: '개발 소식을 올리고 플레이어 의견을 받는 곳입니다.'
  },

  'footer.note': {
    en: 'A game you play in text.',
    ko: '글로 하는 게임.'
  }
};
