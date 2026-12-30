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

  // 경매장 섹션(item 140). spec-drafts/landing-pitch/auction.md 의 2장·3장 그대로다.
  // 수수료 10%, 보류 7일은 서버 설정 기본값이라 값이 바뀌면 문구도 고친다
  'm.title': { en: 'The Market', ko: '경매장' },
  'm.headline': {
    en: 'A player-driven economy, brokered by the house.',
    ko: '플레이어가 만든 경제, 회사가 중개하는 시장.'
  },
  'm.body': {
    en: 'Players in Karnas do not trade items with each other directly. A seller '
      + 'consigns an item to the company, and the company sells it to the buyer. '
      + 'Every trade is settled in premium currency, and fees apply at listing and '
      + 'at sale. Demand between players becomes a revenue path for the company.',
    ko: '카르나스의 아이템 거래는 플레이어끼리 직접 하지 않습니다. 판매자는 물건을 '
      + '회사에 맡기고, 회사가 구매자에게 팝니다. 거래는 모두 유료 재화로 이뤄지고, '
      + '등록과 판매 단계마다 수수료가 붙습니다. 플레이어 사이의 수요가 그대로 '
      + '회사의 매출 경로가 되는 구조입니다.'
  },
  'm.c1.title': {
    en: 'Every listing is a currency sink',
    ko: '모든 등록이 재화 소비로 이어지는 시장'
  },
  'm.c1.body': {
    en: 'A listing fee is burned when an item goes up, and 10% of the sale price is '
      + 'taken when it sells. Fixed-price sales and auctions are both supported, and '
      + 'stacks can be split, which keeps trades small and frequent. Purchases can be '
      + 'relisted immediately, so the same item can change hands several times, '
      + 'removing currency each time.',
    ko: '물건을 올릴 때 등록 수수료가 소각되고, 팔리면 판매 대금의 10%가 수수료로 '
      + '빠집니다. 정가 판매와 입찰을 모두 지원하고 묶음 물건은 나눠 올릴 수 있어 '
      + '거래 단위가 작아지고 횟수는 늘어납니다. 산 물건을 바로 되팔 수 있으니 같은 '
      + '물건이 여러 번 거래되며 그때마다 재화가 빠져나갑니다.'
  },
  'm.c2.title': {
    en: 'Engagement that outlasts the play session',
    ko: '클라이언트를 닫아도 이어지는 참여'
  },
  'm.c2.body': {
    en: 'The market opens both in the game, through an auctioneer, and on the web. '
      + 'Players check prices, bid and collect wins from a phone browser. That gives them a reason to come '
      + 'back to their account on days they do not play, through a channel the '
      + 'company runs itself, with no app-store cut.',
    ko: '경매장은 게임 안 경매인에게서도, 게임 밖 웹에서도 열립니다. 휴대폰 브라우저로 시세를 보고, 입찰하고, '
      + '낙찰을 확인합니다. 게임을 켜지 않는 시간에도 플레이어가 계정에 돌아올 이유가 '
      + '생기고, 그 접점은 앱 마켓 수수료 없이 회사가 직접 운영합니다.'
  },
  'm.c3.title': {
    en: 'Pay-to-win risk, designed out',
    ko: '설계에서 막은 Pay-to-win 위험'
  },
  'm.c3.body': {
    en: 'Essence of Life, the resource that makes a character stronger, binds to the '
      + 'character the moment it is earned and cannot be traded. The story is free, '
      + 'and the only thing the company sells directly is cosmetics. Money buys items '
      + 'in the market, not progression, which limits both the pay-to-win reputation '
      + 'risk and regulatory exposure in some markets.',
    ko: '캐릭터를 강하게 만드는 생명의 정수는 얻는 즉시 그 캐릭터에 귀속되어 거래할 '
      + '수 없습니다. 이야기는 전부 무료이고, 회사가 직접 파는 것은 치장뿐입니다. '
      + '경매장에서 돈으로 살 수 있는 것은 물건이지 성장이 아니라서, 결제가 곧 '
      + '승리라는 평판 위험과 일부 시장의 규제 위험을 줄입니다.'
  },
  'm.c4.title': {
    en: 'Built to keep fraud and takeover costs low',
    ko: '계정 탈취와 사기 비용을 줄이는 거래 구조'
  },
  'm.c4.body': {
    en: 'On the web, listing, buying, bidding and claiming all require a session that has passed '
      + 'one-time-code two-step verification. Sale proceeds are held for seven days, '
      + 'accounts have weekly trade caps and anomaly flags, and held trades can be '
      + 'reversed on a chargeback. Support and refund costs from account theft and '
      + 'real-money trading are kept low by design.',
    ko: '웹에서는 등록·구매·입찰·수령 모두 OTP 2단계 인증을 마친 세션에서만 됩니다. 판매 대금은 '
      + '7일간 보류되고, 계정별 주간 거래 상한과 이상 거래 탐지가 붙어 있으며, '
      + '차지백이 들어오면 보류 중인 거래를 되돌릴 수 있습니다. 현금 거래와 계정 '
      + '도용에서 나오는 고객 지원·환불 비용을 처음부터 낮게 잡았습니다.'
  },
  'm.note': {
    en: 'The market is live on the production server with test currency. Once a '
      + 'payment provider is connected, the same system switches to real currency. '
      + 'Fees and caps can be adjusted from the admin console while it runs.',
    ko: '경매장은 운영 서버에서 시험 재화로 열려 있습니다. 결제 대행을 붙이면 같은 '
      + '구조에서 실제 재화로 전환합니다. 수수료와 상한은 운영 중 관리 화면에서 '
      + '조정할 수 있습니다.'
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
    en: 'The combat screen, with a player facing a small rat and a combat log showing the dice rolls',
    ko: '작은 쥐와 맞선 플레이어, 주사위 굴림이 적힌 전투 기록이 보이는 전투 화면'
  },
  'img.growth': {
    en: 'The inventory, showing the character with a club and a leather cap equipped',
    ko: '곤봉과 가죽 모자를 장착한 캐릭터가 보이는 인벤토리'
  },
  'img.dungeon': {
    en: 'Two players fighting a cave lurker together in a dark cave',
    ko: '어두운 동굴에서 둘이 함께 동굴 잠복자와 싸우는 장면'
  },

  'lb.dialog': { en: 'Enlarged game screen', ko: '크게 본 게임 화면' },
  'lb.close': { en: 'Close', ko: '닫기' },
  'lb.prev': { en: 'Previous image', ko: '이전 그림' },
  'lb.next': { en: 'Next image', ko: '다음 그림' },

  'footer.note': {
    en: 'The Karnas Chronicles: Divided Dominion · noizze games',
    ko: '카르나스 연대기: 분할된 지배권 · noizze games'
  }
};
