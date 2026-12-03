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
    en: 'A text-based multiplayer world set on Karnas after the Fall, where the '
      + 'knights lost their war and the mages have not opened their gates.',
    ko: '몰락 이후의 카르나스를 배경으로 한 텍스트 기반 멀티플레이 세계. '
      + '기사단은 전쟁에서 졌고 마법사들은 아직 성문을 열지 않았다.'
  }
};
