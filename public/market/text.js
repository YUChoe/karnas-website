/*
 * 경매장 페이지 문구. 영어와 한국어를 함께 담는다(계정 페이지 text.js 와 같은 방식).
 *
 * 오류 문구 키는 웹 서비스 응답의 message_key(web.error.*)를 그대로 쓴다. {min_bid} 같은
 * 자리는 오류 본문의 같은 이름 값으로 채운다. 영어는 영국 철자를 쓴다. 재화 이름은 가칭이다
 * (지갑 화면과 같은 이름, 나중에 문구만 바꾼다).
 */

'use strict';

window.MARKET_TEXT = {
  'title': { en: 'Market', ko: '경매장' },
  'nav.back': { en: '← The Karnas Chronicles', ko: '← 카르나스 연대기' },
  'nav.account': { en: 'Account', ko: '계정' },
  'loading': { en: 'Loading…', ko: '불러오는 중…' },
  'action.cancel': { en: 'Cancel', ko: '취소' },
  'currency': { en: 'Karnas Coin', ko: '카르나스 코인' },
  'test.tag': { en: 'test', ko: '시험 재화' },
  'test.banner': {
    en: 'Test currency period: prices and balances are in test currency handed out by the team. No real money is involved.',
    ko: '시험 재화 기간입니다. 가격과 잔액은 운영팀이 나눠 준 시험 재화이고 실제 돈은 오가지 않습니다.'
  },
  'no_cash': {
    en: 'The currency cannot be cashed out, sent to other players or turned into silver.',
    ko: '이 재화는 현금으로 바꾸거나 다른 플레이어에게 보내거나 실버로 바꿀 수 없습니다.'
  },

  'tab.browse': { en: 'Browse', ko: '둘러보기' },
  'tab.sell': { en: 'Sell', ko: '팔기' },
  'tab.mine': { en: 'My market', ko: '내 거래' },

  'closed.title': { en: 'The market is not open yet', ko: '경매장은 준비 중입니다' },
  'closed.note': {
    en: 'Trading on the web will open soon. Your items and balance are safe in the meantime.',
    ko: '곧 웹에서 거래를 열 예정입니다. 그동안 아이템과 잔액은 그대로 있습니다.'
  },
  'need_mfa': {
    en: 'You can look around, but buying, selling and bidding need two-step login. Turn it on in your account.',
    ko: '둘러볼 수는 있지만 사고팔고 입찰하려면 2단계 인증이 필요합니다. 계정 화면에서 켜 주세요.'
  },
  'need_mfa.link': { en: 'Go to account', ko: '계정으로' },

  'search.q': { en: 'Name', ko: '이름' },
  'search.category': { en: 'Kind', ko: '종류' },
  'search.mode': { en: 'Sale type', ko: '거래 방식' },
  'search.sort': { en: 'Sort', ko: '정렬' },
  'search.submit': { en: 'Search', ko: '찾기' },
  'search.any': { en: 'Any', ko: '전체' },
  'sort.ends': { en: 'Ending soonest', ko: '마감 빠른 순' },
  'sort.new': { en: 'Newest', ko: '새로 올라온 순' },
  'sort.price_asc': { en: 'Price, low to high', ko: '가격 낮은 순' },
  'sort.price_desc': { en: 'Price, high to low', ko: '가격 높은 순' },
  'category.weapon': { en: 'Weapon', ko: '무기' },
  'category.armor': { en: 'Armour', ko: '방어구' },
  'category.consumable': { en: 'Consumable', ko: '소모품' },
  'category.material': { en: 'Material', ko: '재료' },
  'category.readable': { en: 'Book or letter', ko: '책·편지' },
  'category.misc': { en: 'Other', ko: '기타' },
  'category.skin': { en: 'Cosmetic', ko: '치장' },
  'mode.fixed': { en: 'Buy now', ko: '즉시 구매' },
  'mode.auction': { en: 'Auction', ko: '입찰' },
  'mode.unit': { en: 'Price per unit', ko: '개당 가격' },
  'detail.in_game_only': { en: 'This can be bought in the in-game market.', ko: '게임 안 경매장에서 살 수 있습니다.' },
  'list.empty': { en: 'Nothing for sale matches.', ko: '맞는 물건이 없습니다.' },
  'list.page': { en: 'Page {page} of {pages}', ko: '{page} / {pages} 쪽' },
  'list.prev': { en: 'Previous', ko: '이전' },
  'list.next': { en: 'Next', ko: '다음' },
  'list.bids': { en: 'bids: {n}', ko: '입찰 {n}' },
  'list.mine': { en: 'yours', ko: '내 등록' },
  'list.leading': { en: 'you lead', ko: '내가 최고가' },

  'time.ended': { en: 'ended', ko: '마감' },
  'time.left': { en: '{t} left', ko: '{t} 남음' },
  'time.d': { en: '{d}d {h}h', ko: '{d}일 {h}시간' },
  'time.h': { en: '{h}h {m}m', ko: '{h}시간 {m}분' },
  'time.m': { en: '{m}m {s}s', ko: '{m}분 {s}초' },
  'time.s': { en: '{s}s', ko: '{s}초' },

  'detail.back': { en: '← Back to the list', ko: '← 목록으로' },
  'detail.kind': { en: 'Kind', ko: '종류' },
  'detail.quantity': { en: 'Quantity', ko: '수량' },
  'detail.ends': { en: 'Ends', ko: '마감' },
  'detail.status': { en: 'Status', ko: '상태' },
  'detail.extended': {
    en: 'Extended by late bids (first end {first}). A bid in the last {window} minutes moves the end, up to {max} minutes in all.',
    ko: '마감 직전 입찰로 늘어났습니다(처음 마감 {first}). 마감 {window}분 안에 입찰하면 마감이 늦춰지며 모두 합쳐 {max}분까지입니다.'
  },
  'detail.snipe': {
    en: 'A bid in the last {window} minutes moves the end later, up to {max} minutes in all.',
    ko: '마감 {window}분 안에 입찰하면 마감이 늦춰지며 모두 합쳐 {max}분까지입니다.'
  },
  'detail.str': { en: 'Strength needed', ko: '필요한 힘' },
  'detail.wear_ok': { en: 'Your character can use this now.', ko: '지금 캐릭터로 쓸 수 있습니다.' },
  'detail.wear_no': {
    en: 'Your character is not strong enough to use this yet. You can still buy it.',
    ko: '지금 캐릭터는 힘이 모자라 아직 쓸 수 없습니다. 사는 것은 됩니다.'
  },
  'detail.yours': { en: 'This is your listing.', ko: '내가 올린 물건입니다.' },
  'detail.price': { en: 'Price', ko: '가격' },
  'detail.current': { en: 'Current bid', ko: '현재가' },
  'detail.start': { en: 'Starting price', ko: '시작가' },
  'detail.min_bid': { en: 'Lowest bid you can make', ko: '최소 입찰가' },
  'detail.bid_count': { en: 'Bids', ko: '입찰 수' },
  'detail.you_lead': { en: 'You have the highest bid.', ko: '지금 최고 입찰자입니다.' },
  'detail.available': { en: 'You can spend', ko: '쓸 수 있는 잔액' },
  'detail.refresh': {
    en: 'Price and time refresh every {s} seconds.',
    ko: '가격과 시간은 {s}초마다 새로 읽습니다.'
  },
  'detail.closed': { en: 'This listing has closed.', ko: '끝난 등록입니다.' },
  'status.open': { en: 'On sale', ko: '판매 중' },
  'status.sold': { en: 'Sold', ko: '팔림' },
  'status.expired': { en: 'Not sold', ko: '유찰' },
  'status.cancelled': { en: 'Cancelled', ko: '취소함' },
  'status.void': { en: 'Void', ko: '무효' },

  'buy.open': { en: 'Buy', ko: '사기' },
  'buy.title': { en: 'Check before you buy', ko: '사기 전 확인' },
  'buy.seller': { en: 'Sold by', ko: '판매' },
  'buy.money': { en: 'About', ko: '환산' },
  'buy.whole': {
    en: 'You buy the whole listing. It goes to your claims; collect it from My market.',
    ko: '등록 전체를 삽니다. 물건은 수령함으로 가며 내 거래에서 받습니다.'
  },
  'buy.confirm': { en: 'Buy for {price}', ko: '사기({price})' },
  'buy.done': {
    en: 'Bought. It is waiting in your claims.',
    ko: '샀습니다. 수령함에서 받아 가세요.'
  },
  'bid.amount': { en: 'Your bid', ko: '입찰액' },
  'bid.hold': {
    en: '{amount} is held from your balance while you lead. If someone outbids you it is released at once. Raising your own bid holds only the difference.',
    ko: '묶이는 금액: {amount}. 최고 입찰자인 동안 잔액에서 묶이고, 다른 사람이 더 높게 부르면 바로 풀립니다. 내 입찰을 올리면 차액만 더 묶입니다.'
  },
  'bid.final': {
    en: 'Bids cannot be taken back. If you win, the item goes to your claims.',
    ko: '입찰은 취소할 수 없습니다. 낙찰되면 물건은 수령함으로 갑니다.'
  },
  'bid.submit': { en: 'Place bid', ko: '입찰하기' },
  'bid.done': { en: 'Bid placed. You have the highest bid.', ko: '입찰했습니다. 지금 최고 입찰자입니다.' },
  'bid.done_extended': {
    en: 'Bid placed. The end moved later because of your late bid.',
    ko: '입찰했습니다. 마감 직전 입찰이라 마감이 늦춰졌습니다.'
  },
  'cancel.button': { en: 'Cancel listing', ko: '등록 취소' },
  'cancel.confirm': {
    en: 'Cancel this listing? The item goes to your claims. The listing fee is not refunded.',
    ko: '이 등록을 취소할까요? 물건은 수령함으로 가고 등록 수수료는 돌려받지 못합니다.'
  },
  'cancel.done': { en: 'Cancelled. The item is in your claims.', ko: '취소했습니다. 물건은 수령함에 있습니다.' }
};
