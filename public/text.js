/*
 * 랜딩 사이트 문구. 영어와 한국어를 함께 담는다.
 *
 * 로직과 나누어 두는 것은 게임 클라이언트와 같은 방식이다. 문구를 고치는 일과
 * 동작을 고치는 일이 서로 섞이지 않는다.
 *
 * 지금 게임에서 되는 것만 적는다. 이름은 게임 안의 표기를 따르고 영어는 영국 철자를 쓴다.
 */

'use strict';

window.LANDING_TEXT = {
  'meta.description': {
    en: 'An online turn-based RPG set in a kingdom that lost its war. '
      + 'Play the first chapter free on Windows.',
    ko: '전쟁에서 진 왕국을 무대로 한 온라인 턴제 RPG입니다. '
      + 'Windows에서 첫 장을 무료로 해 볼 수 있습니다.'
  },
  'nav.home': { en: '← noizze games', ko: '← noizze games' },
  'nav.login': { en: 'Log in', ko: '로그인' },
  'nav.login.note': {
    en: 'New here? Download the game and make your account there.',
    ko: '처음이면 게임을 내려받아 계정을 만드세요.'
  },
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
  'hero.what': {
    en: 'An online turn-based RPG, still in testing. The first chapter is free '
      + 'to play now.',
    ko: '온라인 턴제 RPG입니다. 아직 시험 중이고, 첫\u00a0장을 무료로 해 볼 수 있습니다.'
  },
  'get.button': { en: 'Download on itch.io', ko: 'itch.io에서 내려받기' },
  // 한국어 화면에만 보인다
  'hero.language': { en: 'The game is in English.', ko: '게임은 지금 영어로 나옵니다.' },

  'play.title': { en: 'How it plays', ko: '게임 방식' },
  'play.explore': { en: 'Exploring', ko: '탐험' },
  'play.explore.body': {
    en: 'You walk from room to room, and there are more than 500 of them, from '
      + 'the fortress streets to the cliffs above the sea. Take a torch '
      + 'underground or out at night, because you cannot see people or monsters '
      + 'the light does not reach.',
    ko: '방에서 방으로 걸어 다닙니다. 요새의 거리부터 바다 위 절벽까지 방이 500곳이 '
      + '넘습니다. 굴에 들어가거나 밤에 밖을 다닐 때는 횃불을 챙기세요. 빛이 닿지 않는 '
      + '곳의 사람과 몬스터는 보이지 않습니다.'
  },
  'play.talk': { en: 'Talking', ko: '대화와 선택' },
  'play.talk.body': {
    en: 'You choose what to say. Suggest to the knight lieutenant that the '
      + 'kingdom has already fallen, and he will still remember it after you '
      + 'have run his errand. Some replies only appear for one of the two '
      + 'builds you can give your character.',
    ko: '할 말은 직접 고릅니다. 기사단 부관에게 왕국은 이미 망한 것 아니냐고 물으면, '
      + '부관은 맡긴 일이 끝난 뒤에도 그 말을 기억합니다. 캐릭터의 체형은 두 가지이고, '
      + '그중 하나를 골라야 나오는 대답도 있습니다.'
  },
  'play.fight': { en: 'Fighting', ko: '주사위를 굴리는 전투' },
  'play.fight.body': {
    en: 'Fights go turn by turn. For each attack the game rolls a d20, adds the '
      + 'bonuses and checks the total against the target\'s armour class. You '
      + 'can read every roll in the log.',
    ko: '전투는 차례대로 합니다. 공격할 때마다 20면체 주사위를 굴려 보너스를 더하고, '
      + '그 값이 상대의 AC(방어도) 이상이면 맞습니다. 굴린 값은 전투 기록에 모두 나옵니다.'
  },
  'play.together': { en: 'Playing together', ko: '함께하기' },
  'play.together.body': {
    en: 'Everyone is in the same world. If another player is already fighting a '
      + 'monster, attack it too and you join their fight. You can also follow '
      + 'another player from room to room.',
    ko: '모든 플레이어가 같은 세계에 있습니다. 다른 플레이어가 싸우고 있는 몬스터를 '
      + '공격하면 그 전투에 함께 들어갑니다. 다른 플레이어를 따라 방을 옮겨 다닐 수도 '
      + '있습니다.'
  },
  'play.dungeon': { en: 'Dungeons', ko: '던전' },
  'play.dungeon.body': {
    en: 'Leave something you own on the stone table outside the fortress. It '
      + 'disappears, and a way into the Kobold Den opens. You go in alone, with '
      + 'an hour to get through five rooms and beat the chieftain.',
    ko: '요새 밖의 돌상에 가진 물건을 올리면, 물건은 사라지고 코볼드 굴로 들어가는 길이 '
      + '열립니다. 혼자 들어가서 한 시간 안에 방 다섯 곳을 지나 우두머리를 쓰러뜨려야 '
      + '합니다.'
  },

  'story.title': { en: 'Where the story starts', ko: '이야기의 시작' },
  'story.1': {
    en: 'Karnas sent one expedition after another against the Archmage, and '
      + 'every one was broken. The royal house has withdrawn to Greyhaven '
      + 'Fortress, along with the soldiers who made it back. Everyone blames '
      + 'the Archmage, but nobody here has ever seen him.',
    ko: '카르나스 왕국은 대마법사를 치러 원정대를 거듭 보냈고, 번번이 졌습니다. '
      + '왕실은 살아 돌아온 병사들과 함께 잿빛 항구 요새로 물러났습니다. 모두가 '
      + '대마법사 탓이라고 하지만, 요새에는 그를 직접 본 사람이 없습니다.'
  },
  'story.2': {
    en: 'You came through the gate as a refugee, and the Ash Knights took you '
      + 'in. You can barely remember who you were. You do remember the kingdom '
      + 'falling, and you want to find the people who did it and make them pay.',
    ko: '당신은 난민으로 성문을 넘었고, 잿빛 기사단이 당신을 받아들였습니다. 자신이 '
      + '누구였는지는 흐릿하지만, 왕국이 무너진 일은 또렷이 기억합니다. 당신은 그렇게 '
      + '만든 자들을 찾아 갚아\u00a0주려 합니다.'
  },

  'now.title': { en: 'What you can play now', ko: '지금 할 수 있는 것' },
  'now.story': { en: 'Story', ko: '이야기' },
  'now.story.body': {
    en: 'The whole first chapter. The second is not out yet.',
    ko: '첫 장을 끝까지 할 수 있습니다. 둘째 장은 아직 없습니다.'
  },
  'now.dungeons': { en: 'Dungeons', ko: '던전' },
  'now.dungeons.body': {
    en: 'The Kobold Den and the Goblin Den',
    ko: '코볼드 굴과 고블린 굴'
  },
  'now.save': { en: 'Saving', ko: '이어 하기' },
  'now.save.body': {
    en: 'Your progress is kept on our server. Log in again and you carry on '
      + 'from the room you left.',
    ko: '진행은 서버에 저장됩니다. 다시 접속하면 나갔던 방에서 이어서 합니다.'
  },
  'now.device': { en: 'Device', ko: '기기' },
  'now.device.body': {
    en: 'A 64-bit Windows PC with an internet connection. You can use a '
      + 'keyboard and mouse or a controller.',
    ko: '인터넷에 연결된 64비트 Windows PC. 키보드와 마우스로도, 컨트롤러로도 할 수 있습니다.'
  },
  'now.language': { en: 'Language', ko: '언어' },
  'now.language.body': { en: 'English', ko: '영어' },
  'now.price': { en: 'Price', ko: '가격' },
  'now.price.body': { en: 'Free', ko: '무료' },
  'now.stores': { en: 'Coming later', ko: '준비 중인 스토어' },
  'now.stores.body': {
    en: 'Steam, Google Play and the App Store (iPad)',
    ko: 'Steam, Google Play, App Store(iPad)'
  },

  'get.title': { en: 'Download the game', ko: '게임 내려받기' },
  'get.body': {
    en: 'New players make their account in the game.',
    ko: '처음이라면 계정은 게임을 켠 뒤에 만듭니다.'
  },

  'img.hero': {
    en: 'The fortress square at night, with four players around the fountain',
    ko: '밤의 요새 광장, 분수 곁에 모인 플레이어 넷'
  },
  'img.explore': {
    en: 'A ruined lodge with the gamekeeper sitting by the fire',
    ko: '무너진 별장과 화로 곁에 앉은 사냥터지기'
  },
  'img.talk': {
    en: 'A conversation with the priest, with five replies to choose from',
    ko: '사제와 나누는 대화와 고를 수 있는 대답 다섯 개'
  },
  'img.fight': {
    en: 'A fight with a kobold, with the dice rolls written in the log',
    ko: '코볼드와 싸우는 장면과 주사위 값이 적힌 전투 기록'
  },
  'img.together': {
    en: 'Two players fighting a cave lurker together',
    ko: '둘이 함께 동굴 잠복자와 싸우는 장면'
  },
  'img.dungeon': {
    en: 'The first room of the Kobold Den, lit by a torch',
    ko: '횃불로 밝힌 코볼드 굴의 첫 방'
  },
  'img.story': {
    en: 'The church in the fortress, lined with bookshelves',
    ko: '책장이 늘어선 요새의 교회'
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
