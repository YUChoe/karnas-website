/*
 * 관리 화면 경매 탭 문구(영어·한국어, admin-console C8). text.js 의 ADMIN_TEXT 에 더한다.
 */

'use strict';

Object.assign(window.ADMIN_TEXT, {
  'tab.market': { en: 'Market', ko: '경매' },
  'count.open_flags': { en: 'Open market flags', ko: '열린 경매 탐지 표시' },
  'market.title': { en: 'Market', ko: '경매' },
  'market.flags': { en: 'Flag queue', ko: '탐지 큐' },
  'market.listings': { en: 'Listings', ko: '등록' },
  'market.trades': { en: 'Trades', ko: '거래' },
  'market.bids': { en: 'Bids', ko: '입찰' },
  'market.settings': { en: 'Settings', ko: '설정' },
  'market.f_player': { en: 'account (username or id)', ko: '계정(아이디 또는 id)' },
  'market.f_template': { en: 'template id', ko: '템플릿 id' },
  'market.f_status': { en: 'status', ko: '상태' },
  'market.search': { en: 'Search', ko: '찾기' },
  'market.flags_note': {
    en: 'Flags only mark a trade; they do not hold money longer. Trades nearest the end of their hold are at the top — a trade can only be reversed while its sale money is still on hold.',
    ko: '탐지는 표시만 하고 대금 보류를 늘리지 않습니다. 보류가 곧 끝나는 거래가 위에 있습니다. 되돌리기는 판매 대금이 보류 중일 때만 됩니다.'
  },
  'market.mode_unit': { en: 'Price per unit', ko: '개당 가격' },
  'market.price_each': { en: '{n} each', ko: '개당 {n}' },
  'market.trade': { en: 'Trade', ko: '거래' },
  'market.listing': { en: 'Listing', ko: '등록' },
  'market.flag_list': { en: 'Flags on this trade', ko: '이 거래의 탐지 표시' },
  'market.seller_recent': { en: 'Seller\'s recent trades', ko: '판매자의 최근 거래' },
  'market.buyer_recent': { en: 'Buyer\'s recent trades', ko: '구매자의 최근 거래' },
  'market.flag_ok': { en: 'Mark flag {id} OK', ko: '표시 {id} 문제 없음' },
  'market.flag_actioned': { en: 'Mark flag {id} actioned', ko: '표시 {id} 조치함' },
  'market.reverse': { en: 'Reverse trade', ko: '거래 되돌리기' },
  'market.reverse_confirm': {
    en: 'Reverse this trade? The buyer gets the money back and the item goes back to the seller\'s claims if the buyer still has it.',
    ko: '이 거래를 되돌릴까요? 구매자는 대금을 돌려받고, 구매자가 아직 가진 품목은 판매자 수령함으로 돌아갑니다.'
  },
  'market.hold_over': {
    en: 'The sale money is no longer on hold, so this trade cannot be reversed.',
    ko: '판매 대금 보류가 끝나 이 거래는 되돌릴 수 없습니다.'
  },
  'market.delist': { en: 'Take down listing', ko: '등록 내리기' },
  'market.delist_confirm': {
    en: 'Take this listing down? All bid holds are released and the item goes to the seller\'s claims.',
    ko: '이 등록을 내릴까요? 입찰로 묶인 금액은 모두 풀리고 품목은 판매자 수령함으로 갑니다.'
  },
  'market.reason': { en: 'Reason (kept in the audit log)', ko: '사유(감사 기록에 남습니다)' },
  'market.void_note': {
    en: 'Why an auction was voided (winner sanctioned or in debt, bid hold voided by a chargeback, skin already owned) is written to the web service log ("auction win voided"), not to this record.',
    ko: '낙찰이 무효가 된 사유(낙찰자 제재·빚, 차지백으로 입찰 묶음 무효, 이미 가진 스킨)는 이 기록이 아니라 웹 서비스 로그("경매 낙찰 무효")에 남습니다.'
  },
  'market.bid_list': { en: 'Bids', ko: '입찰' },
  'market.trade_list': { en: 'Trades', ko: '거래' },
  'market.done': { en: 'Done.', ko: '처리했습니다.' },
  'market.effective': {
    en: 'Market open: {enabled} · test-currency period: {test_units} · minimum account age: {min_account_days} days',
    ko: '경매장 열림: {enabled} · 시험 재화 기간: {test_units} · 가입 최소 일수: {min_account_days}일'
  },
  'market.settings_note': {
    en: 'Changes take effect in the game and on the web within 60 seconds. Going back to the default removes the override and uses configs/market.json. To open the test-currency period, turn on market.test_units and market.eligibility.min_account_days = 0 first, then market.enabled.',
    ko: '바꾼 값은 60초 안에 게임과 웹에 들어갑니다. 기본값으로 돌리면 덮어쓰기를 지워 configs/market.json 값을 씁니다. 시험 재화 기간을 열 때는 market.test_units 와 market.eligibility.min_account_days = 0 을 먼저 켜고 그다음 market.enabled 를 켭니다.'
  },
  'market.value_prompt': {
    en: 'New value for {key} as JSON (true, false, a number, or "text"). Type default to go back to the default. Now: {value}',
    ko: '{key} 의 새 값(JSON: true, false, 숫자, "문자열"). 기본값으로 돌리려면 default 라고 씁니다. 지금: {value}'
  },
  'market.settings_pick': { en: 'Click a row to change it.', ko: '바꿀 줄을 누릅니다.' },
  'market.bad_json': { en: 'That is not valid JSON.', ko: 'JSON 형식이 아닙니다.' },
  'market.col_key': { en: 'key', ko: '키' },
  'error.INVALID_SETTING': { en: 'That setting value is not allowed', ko: '허용되지 않는 설정 값입니다' },
  'error.NOT_OPEN': { en: 'The listing is not open', ko: '열린 등록이 아닙니다' }
});
