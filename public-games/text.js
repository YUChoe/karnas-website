/*
 * 게임 목록 페이지 문구. 카르나스 랜딩(public/text.js)과 같은 방식으로 영어와
 * 한국어를 함께 담는다. 소개 한 줄은 카르나스 랜딩의 meta.description 을
 * 그대로 가져온다. 게임 이름은 한국어에서 부제를 뺀다(owner 결정 2026-12-03).
 *
 * 영어는 영국 철자를 쓴다.
 */

'use strict';

window.LANDING_TEXT = {
  'meta.description': {
    en: 'Games made by noizze.',
    ko: 'noizze 가 만드는 게임들.'
  },
  'games.title': { en: 'Games', ko: '게임' },
  'karnas.name': {
    en: 'The Karnas Chronicles: Divided Dominion',
    ko: '카르나스 연대기'
  },
  'karnas.summary': {
    en: 'An online role-playing game set in what is left of the kingdom of '
      + 'Karnas after its war with the mages. You move from room to room and '
      + 'fight in turns.',
    ko: '마법사들과의 전쟁에서 무너진 카르나스 왕국을 배경으로 한 온라인 롤플레잉 '
      + '게임. 방을 옮겨 다니며 턴제로 싸웁니다.'
  },
  'boardgames.name': { en: 'Board Games', ko: '보드게임' },
  'boardgames.summary': {
    en: 'Play Gomoku, Chess and Othello with a friend, watch other games live '
      + 'and replay finished ones. Each game has simple rules to read.',
    ko: '친구와 오목, 체스, 오셀로를 두고, 다른 대국을 관전하고, 끝난 대국을 '
      + '다시 볼 수 있습니다. 게임마다 간단한 규칙 안내가 있습니다. '
      + '화면은 영어로만 제공됩니다.'
  }
};
