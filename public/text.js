/*
 * 랜딩 사이트 문구. 영어와 한국어를 함께 담는다.
 *
 * 로직과 나누어 두는 것은 게임 클라이언트와 같은 방식이다. 문구를 고치는 일과
 * 동작을 고치는 일이 서로 섞이지 않는다.
 *
 * 소개 문구는 owner 가 정한 피칭(item 132, 2026-12-12)이다. 세 문장과 특징 다섯 줄을
 * 바꿀 때는 owner 확인을 받는다. 고유명사 영어 표기는 서버 번역(Archmage)을 따른다.
 *
 * 영어는 영국 철자를 쓴다.
 */

'use strict';

window.LANDING_TEXT = {
  'meta.description': {
    en: 'The war ended in victory for the mages, led by the Archmage. In a '
      + 'fortress full of broken soldiers and refugees, can you become a hero?',
    ko: '전쟁은 대마법사가 이끄는 마법사들의 승리로 끝났습니다. 패잔병과 난민으로 '
      + '가득한 요새에서, 당신은 영웅이 될 수 있을까요?'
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

  'pitch.1': {
    en: 'The war ended in victory for the mages, led by the Archmage.',
    ko: '전쟁은 대마법사가 이끄는 마법사들의 승리로 끝났습니다.'
  },
  'pitch.2': {
    en: 'In this fortress of broken soldiers and refugees,',
    ko: '패잔병과 난민으로 가득한 이 요새에서'
  },
  'pitch.3': {
    en: 'can you find your way through curses and conspiracy, carve out your '
      + 'own fate and become a hero?',
    ko: '당신은 저주와 음모를 헤치고 운명을 개척해 영웅이 될 수 있을까요?'
  },

  'f.world': { en: 'A deep, layered world', ko: '깊이 있는 세계관' },
  'f.mmo': { en: 'A classic semi-MMO adventure', ko: '정통 세미 MMO 어드벤처' },
  'f.turn': { en: 'Turn-based combat', ko: '턴 기반 전투' },
  'f.growth': { en: 'Grow your character your way', ko: '자유로운 캐릭터 육성' },
  'f.dungeon': {
    en: 'Build your own dungeons and play them with friends',
    ko: '직접 만든 던전으로 친구들과 함께 즐기세요'
  },

  'img.key': {
    en: 'A church hall lined with bookshelves, with the priest and other figures',
    ko: '책장이 늘어선 교회 안, 사제와 사람들'
  },
  'img.world': {
    en: 'A conversation with the priest, with a list of replies',
    ko: '사제와 나누는 대화와 선택지'
  },
  'img.mmo': {
    en: 'Four players standing together in the fortress square',
    ko: '요새 광장에 함께 선 플레이어 넷'
  },
  'img.turn': {
    en: 'The combat screen, with damage numbers over a rat and the player',
    ko: '쥐와 플레이어 위에 데미지 숫자가 뜬 전투 화면'
  },
  'img.growth': {
    en: 'The inventory, with a club, a leather cap and a leather jerkin equipped',
    ko: '곤봉, 가죽 모자, 가죽 조끼를 장착한 인벤토리'
  },
  'img.dungeon': {
    en: 'Two players fighting a cave lurker together in a dark cave',
    ko: '어두운 동굴에서 둘이 함께 동굴 잠복자와 싸우는 장면'
  },

  'footer.note': {
    en: 'The Karnas Chronicles: Divided Dominion · noizze games',
    ko: '카르나스 연대기: 분할된 지배권 · noizze games'
  }
};
