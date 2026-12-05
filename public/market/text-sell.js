/*
 * 경매장 페이지 문구 둘째 묶음: 팔기, 내 거래(수령함·내 등록·내 입찰·지갑 요약), 오류.
 * text.js 의 MARKET_TEXT 에 더한다.
 */

'use strict';

Object.assign(window.MARKET_TEXT, {
  'sell.title': { en: 'Sell', ko: '팔기' },
  'sell.note': {
    en: 'Pick something from your bag. It leaves the game while it is listed and comes back to your claims if it does not sell.',
    ko: '가방에서 팔 물건을 고르세요. 등록하는 동안 게임에서 빠지고, 팔리지 않으면 수령함으로 돌아옵니다.'
  },
  'sell.items': { en: 'Items in your bag', ko: '가방의 아이템' },
  'sell.skins': { en: 'Cosmetics', ko: '치장' },
  'sell.none': { en: 'Nothing here.', ko: '없습니다.' },
  'sell.choose': { en: 'Sell this', ko: '팔기' },
  'sell.equipped': { en: 'equipped', ko: '장착 중' },
  'reject.equipped': { en: 'equipped: take it off in the game first', ko: '장착 중: 먼저 게임에서 풀어 주세요' },
  'reject.bound': { en: 'bound to you', ko: '귀속됨' },
  'reject.not_tradable': { en: 'cannot be traded', ko: '거래 불가' },
  'reject.resale_limit': { en: 'cannot be sold again', ko: '더 팔 수 없음' },
  'reject.not_found': { en: 'not available', ko: '쓸 수 없음' },
  'sell.skin_locked': { en: 'locked until {date}', ko: '{date}까지 거래 잠금' },
  'sell.skin_left': { en: 'can be sold {n} more time(s)', ko: '앞으로 {n}번 팔 수 있음' },
  'sell.form_title': { en: 'List {name}', ko: '{name} 등록' },
  'sell.quantity': { en: 'How many (you have {n})', ko: '수량(가진 수 {n})' },
  'sell.mode': { en: 'Sale type', ko: '거래 방식' },
  'sell.mode.fixed': { en: 'Buy now at a set price', ko: '정한 가격에 즉시 구매' },
  'sell.mode.auction': { en: 'Auction (highest bid wins)', ko: '입찰(최고가 낙찰)' },
  'sell.price': { en: 'Price', ko: '가격' },
  'sell.start': { en: 'Starting price', ko: '시작가' },
  'sell.duration': { en: 'Length', ko: '기간' },
  'sell.hours': { en: '{n} hours', ko: '{n}시간' },
  'sell.fixed_length': { en: 'A buy-now listing stays up for {n} hours.', ko: '즉시 구매 등록은 {n}시간 동안 올라갑니다.' },
  'sell.min_price': { en: 'Lowest price: {n}.', ko: '최저 가격은 {n}입니다.' },
  'sell.fee_listing': {
    en: 'Listing fee: {fee}, paid now. It is not refunded if the item does not sell or you cancel.',
    ko: '등록 수수료: {fee}. 지금 내며 팔리지 않거나 취소해도 돌려받지 못합니다.'
  },
  'sell.fee_sale': {
    en: 'Sale fee: {pct}% of the price, at least {min}, taken when it sells.',
    ko: '판매 수수료: 팔릴 때 가격의 {pct}%(최소 {min})를 뗍니다.'
  },
  'sell.net': {
    en: 'At {price} you would get {net}. It is held for a few days before you can spend it.',
    ko: '예: 판매가 {price}, 받는 금액 {net}. 받은 금액은 며칠 보류된 뒤에 쓸 수 있습니다.'
  },
  'sell.cancel_rule': {
    en: 'You can cancel a buy-now listing until it sells, and an auction until the first bid.',
    ko: '즉시 구매 등록은 팔리기 전까지, 입찰 등록은 첫 입찰 전까지 취소할 수 있습니다.'
  },
  'sell.submit': { en: 'List it', ko: '등록하기' },
  'sell.done': { en: 'Listed.', ko: '등록했습니다.' },
  'sell.cannot': { en: 'You cannot trade yet: {reason}', ko: '아직 거래할 수 없습니다: {reason}' },

  'mine.title': { en: 'My market', ko: '내 거래' },
  'mine.wallet': { en: 'Balance', ko: '잔액' },
  'mine.available': { en: 'You can spend', ko: '쓸 수 있음' },
  'mine.pending': { en: 'Held from sales', ko: '판매 대금 보류' },
  'mine.release': { en: 'Next release', ko: '다음 보류 해제' },
  'mine.reserved': { en: 'Held in bids', ko: '입찰로 묶임' },
  'mine.debt': { en: 'Owed', ko: '빚' },
  'mine.wallet_link': { en: 'Full history in your wallet', ko: '전체 내역은 지갑에서' },
  'mine.claims': { en: 'Claims', ko: '수령함' },
  'mine.claims_note': {
    en: 'Things you bought or got back. Take them into your bag; it has to have room for the weight.',
    ko: '산 물건과 돌려받은 물건입니다. 가방으로 받으려면 무게 여유가 있어야 합니다.'
  },
  'mine.claim': { en: 'Take', ko: '받기' },
  'mine.claimed': { en: '{name} is in your bag.', ko: '가방으로 받았습니다: {name}' },
  'mine.weight': { en: 'weight {w}', ko: '무게 {w}' },
  'mine.listings': { en: 'My listings', ko: '내 등록' },
  'mine.bids': { en: 'My bids', ko: '내 입찰' },
  'mine.my_bid': { en: 'My bid', ko: '내 입찰' },
  'mine.none': { en: 'Nothing yet.', ko: '아직 없습니다.' },
  'bidstate.leading': { en: 'Winning', ko: '이기는 중' },
  'bidstate.outbid': { en: 'Outbid', ko: '밀림' },
  'bidstate.won': { en: 'Won', ko: '낙찰' },
  'bidstate.lost': { en: 'Ended', ko: '끝남' },

  'reason.account_age': { en: 'the account is too new.', ko: '가입한 지 얼마 되지 않았습니다.' },
  'reason.progress': { en: 'finish the tutorial in the game first.', ko: '먼저 게임에서 튜토리얼을 마쳐 주세요.' },
  'reason.negative_balance': { en: 'your balance is negative.', ko: '잔액이 마이너스입니다.' },
  'reason.sanctioned': { en: 'trading is stopped on this account.', ko: '이 계정은 거래가 중지되어 있습니다.' },
  'reason.mfa_hold': { en: 'two-step login was reset recently; wait until the hold ends.', ko: '최근 2단계 인증을 다시 설정해 보류 중입니다.' },

  'web.error.unknown': { en: 'Something went wrong. Please try again.', ko: '문제가 생겼습니다. 다시 해 주세요.' },
  'web.error.network': { en: 'Could not reach the server.', ko: '서버에 닿지 않습니다.' },
  'web.error.invalid_params': { en: 'Check the values you entered.', ko: '넣은 값을 확인해 주세요.' },
  'web.error.csrf': { en: 'Reload the page and try again.', ko: '페이지를 다시 열고 해 주세요.' },
  'web.error.not_eligible': { en: 'You cannot trade yet.', ko: '아직 거래할 수 없습니다.' },
  'web.error.price_too_low': { en: 'The price must be at least {min_price}.', ko: '가격은 {min_price} 이상이어야 합니다.' },
  'web.error.bad_duration': { en: 'Pick one of the offered lengths.', ko: '주어진 기간 중에서 골라 주세요.' },
  'web.error.equipped': { en: 'Take it off in the game first.', ko: '먼저 게임에서 장착을 풀어 주세요.' },
  'web.error.bound': { en: 'This is bound to you and cannot be traded.', ko: '귀속된 물건이라 거래할 수 없습니다.' },
  'web.error.not_tradable': { en: 'This cannot be traded.', ko: '거래할 수 없는 물건입니다.' },
  'web.error.resale_limit': { en: 'This cosmetic cannot be sold again.', ko: '이 치장은 더 팔 수 없습니다.' },
  'web.error.trade_locked': { en: 'This cosmetic is still locked for trading.', ko: '이 치장은 아직 거래 잠금 중입니다.' },
  'web.error.already_owned': { en: 'You already have this cosmetic.', ko: '이미 가진 치장입니다.' },
  'web.error.listing_limit': { en: 'You already have {limit} listings up.', ko: '이미 {limit}개를 등록했습니다.' },
  'web.error.insufficient_funds': { en: 'Not enough balance.', ko: '잔액이 모자랍니다.' },
  'web.error.negative_balance': { en: 'Your balance is negative.', ko: '잔액이 마이너스입니다.' },
  'web.error.item_moved': {
    en: 'The item moved in the game meanwhile. Reload and try again.',
    ko: '그 사이 게임에서 물건이 옮겨졌습니다. 다시 불러와 해 주세요.'
  },
  'web.error.not_found': { en: 'Not found. It may have been sold or taken down.', ko: '찾을 수 없습니다. 팔렸거나 내려갔을 수 있습니다.' },
  'web.error.not_open': { en: 'This listing is no longer open.', ko: '이미 끝난 등록입니다.' },
  'web.error.ended': { en: 'This listing has ended.', ko: '마감된 등록입니다.' },
  'web.error.own_listing': { en: 'You cannot buy or bid on your own listing.', ko: '내 등록은 사거나 입찰할 수 없습니다.' },
  'web.error.wrong_mode': { en: 'This listing is sold another way.', ko: '다른 방식으로 파는 등록입니다.' },
  'web.error.price_changed': { en: 'The price is now {price}. Check it and buy again.', ko: '가격이 {price}(으)로 바뀌었습니다. 확인하고 다시 사 주세요.' },
  'web.error.bid_too_low': { en: 'Bid at least {min_bid}.', ko: '{min_bid} 이상 불러 주세요.' },
  'web.error.bid_limit': { en: 'You lead {limit} auctions already.', ko: '이미 {limit}개 경매에서 최고 입찰자입니다.' },
  'web.error.has_bids': { en: 'Someone has bid, so it cannot be cancelled.', ko: '입찰이 들어와 취소할 수 없습니다.' },
  'web.error.weekly_buy_limit': { en: 'You reached this week\'s buying limit for this kind ({limit}).', ko: '이 종류의 이번 주 구매 한도({limit})에 닿았습니다.' },
  'web.error.seller_weekly_cap': { en: 'The seller has reached this week\'s sales limit.', ko: '판매자가 이번 주 판매 한도에 닿았습니다.' },
  'web.error.overweight': { en: 'Your bag is too heavy for this. Make room in the game first.', ko: '가방이 무거워 받을 수 없습니다. 게임에서 자리를 비워 주세요.' },
  'web.error.rate_limited': { en: 'Too many tries. Wait a moment.', ko: '너무 자주 했습니다. 잠시 기다려 주세요.' },
  'web.error.busy': { en: 'The game is busy. Try again in a moment.', ko: '게임 서버가 바쁩니다. 잠시 뒤에 해 주세요.' },
  'web.error.service_unavailable': { en: 'The market is not open right now.', ko: '지금은 경매장이 열려 있지 않습니다.' },
  'web.error.internal_error': { en: 'Server error. Please try again later.', ko: '서버 오류입니다. 나중에 다시 해 주세요.' }
});
