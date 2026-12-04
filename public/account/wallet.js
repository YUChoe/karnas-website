/*
 * 계정 페이지의 지갑 칸(서버 wallet R7.2·R7.8, design 8장, tasks W3.6).
 *
 * account.js 의 api·text·show·setMessage·showError 를 쓴다. 웹 로그인(password 단계
 * 이상)이면 볼 수 있고 2단계 인증은 충전 조건이 아니다. 충전은 묶음을 고르고 고지(판매자,
 * 가격, 받는 수량, 환불·철회, 출금 불가, 약관 자리)를 본 뒤 "계속" 을 누르면 사업자 결제
 * 페이지로 넘어간다. 돌아오면(#wallet?order=…) 주문 상태를 확인할 때까지 "확인 중" 을 보인다.
 * 판매자는 서버 설정(KARNAS_PAY_SELLER)이 있을 때만 보인다(seller 가 null 이면 줄을 숨긴다).
 * 결제 사업자가 없으면(providers 빈 목록) 충전 버튼을 끄고 "준비 중" 안내를 보인다.
 * 재화 이름은 가칭이다(나중에 문구만 바꾼다).
 */

'use strict';

Object.assign(window.ACCOUNT_TEXT, {
  'action.wallet': { en: 'Wallet', ko: '지갑' },
  'wallet.title': { en: 'Wallet', ko: '지갑' },
  'wallet.currency': { en: 'Karnas Coin', ko: '카르나스 코인' },
  'wallet.test_mode': {
    en: 'Test payments: this server uses an internal test provider. No real money moves.',
    ko: '시험 결제: 이 서버는 내부 테스트 사업자를 씁니다. 실제 돈은 오가지 않습니다.'
  },
  'wallet.available': { en: 'Available', ko: '쓸 수 있음' },
  'wallet.pending': { en: 'Pending (market sales)', ko: '보류 중(경매 판매분)' },
  'wallet.reserved': { en: 'Held in bids', ko: '입찰로 묶임' },
  'wallet.release': { en: 'Next release', ko: '다음 보류 해제' },
  'wallet.refundable': { en: 'Refundable until', ko: '환불 가능 기한' },
  'wallet.debt': {
    en: 'You owe {units} from a chargeback. Spending is blocked; your next top-up repays it first.',
    ko: '차지백으로 {units} 의 빚이 있습니다. 쓸 수 없으며 다음 충전에서 먼저 갚습니다.'
  },
  'wallet.packs': { en: 'Top up', ko: '충전' },
  'wallet.soon': { en: 'Top-ups are not open yet.', ko: '충전은 준비 중입니다.' },
  'wallet.pack': { en: '{units} for {price}', ko: '{units} · {price}' },
  'wallet.buy': { en: 'Choose', ko: '고르기' },
  'wallet.checkout.title': { en: 'Before you pay', ko: '결제 전 안내' },
  'wallet.checkout.seller': { en: 'Seller', ko: '판매자' },
  'wallet.checkout.price': { en: 'Price', ko: '가격' },
  'wallet.checkout.units': { en: 'You receive', ko: '받는 수량' },
  'wallet.checkout.tax': {
    en: 'Prices include VAT where it applies. (Placeholder until sales start.)',
    ko: '가격에는 해당하는 부가가치세가 들어 있습니다. (판매 시작 전까지 자리표시 문구)'
  },
  'wallet.checkout.refund': {
    en: 'You can get a refund within 14 days if you have not used any of the pack. (Placeholder until sales start.)',
    ko: '한 단위도 쓰지 않았으면 14일 안에 환불받을 수 있습니다. (판매 시작 전까지 자리표시 문구)'
  },
  'wallet.checkout.no_cash': {
    en: 'The currency cannot be cashed out, sent to other players or turned into silver.',
    ko: '이 재화는 현금으로 바꾸거나 다른 플레이어에게 보내거나 실버로 바꿀 수 없습니다.'
  },
  'wallet.checkout.terms': {
    en: 'Terms of sale and privacy policy: to be published before sales start.',
    ko: '판매 약관과 개인정보처리방침: 판매 시작 전에 게시합니다.'
  },
  'wallet.checkout.debt': {
    en: '{units} of this pack first repays your debt.',
    ko: '이 묶음에서 {units} 는 먼저 빚을 갚는 데 쓰입니다.'
  },
  'wallet.checkout.continue': { en: 'Continue to payment', ko: '결제로 계속' },
  'wallet.order.checking': { en: 'Checking your payment…', ko: '결제를 확인하는 중…' },
  'wallet.order.paid': { en: 'Payment received. Your balance is updated in the game too.', ko: '결제가 확인됐습니다. 게임 잔액도 바뀝니다.' },
  'wallet.order.failed': { en: 'The payment did not go through.', ko: '결제가 되지 않았습니다.' },
  'wallet.order.slow': { en: 'Still waiting for the payment provider. Reload this page later.', ko: '결제 사업자의 확인을 기다리는 중입니다. 나중에 다시 열어 보세요.' },
  'wallet.history': { en: 'History', ko: '내역' },
  'wallet.orders': { en: 'Orders', ko: '주문' },
  'wallet.none': { en: 'Nothing yet.', ko: '아직 없습니다.' },
  'wallet.back': { en: 'Back to account', ko: '계정으로' },
  'wallet.reason.purchase': { en: 'Top-up', ko: '충전' },
  'wallet.reason.grant': { en: 'Gift from the team', ko: '운영 지급' },
  'wallet.reason.skin_buy': { en: 'Cosmetic', ko: '치장 구매' },
  'wallet.reason.swap': { en: 'Cosmetic swap', ko: '치장 교체' },
  'wallet.reason.refund': { en: 'Refund', ko: '환불' },
  'wallet.reason.chargeback': { en: 'Chargeback', ko: '차지백' },
  'wallet.reason.debt': { en: 'Debt repayment', ko: '빚 상환' },
  'wallet.reason.admin': { en: 'Adjustment by the team', ko: '운영 조정' },
  'wallet.status.created': { en: 'Started', ko: '시작함' },
  'wallet.status.paid': { en: 'Paid', ko: '결제됨' },
  'wallet.status.refunded': { en: 'Refunded', ko: '환불됨' },
  'wallet.status.disputed': { en: 'Disputed', ko: '분쟁' },
  'wallet.status.failed': { en: 'Failed', ko: '실패' },
  'web.error.insufficient_funds': { en: 'Not enough balance.', ko: '잔액이 모자랍니다.' },
  'web.error.service_unavailable': { en: 'The service is not available right now.', ko: '지금은 쓸 수 없습니다.' }
});

window.AccountWallet = (function () {
  var packs = null;
  var chosen = null;
  var polling = null;

  function money(minor, currency) {
    var amount = (minor / 100).toFixed(2);
    return currency === 'EUR' ? '€' + amount : amount + ' ' + currency;
  }

  function when(value) {
    return value ? new Date(value).toLocaleString(locale) : '-';
  }

  function cell(tag, value) {
    var node = document.createElement(tag);
    node.textContent = value;
    return node;
  }

  function table(rows, columns) {
    if (!rows.length) {
      return cell('p', text('wallet.none'));
    }
    var out = document.createElement('table');
    out.className = 'list';
    rows.forEach(function (row) {
      var tr = document.createElement('tr');
      columns.forEach(function (column) {
        tr.appendChild(cell('td', column(row)));
      });
      out.appendChild(tr);
    });
    return out;
  }

  function fillEl(selector, node) {
    var target = document.querySelector(selector);
    target.textContent = '';
    target.appendChild(node);
  }

  function renderBalance(data) {
    var b = data.balance;
    var unit = text('wallet.currency');
    var dl = document.querySelector('[data-wallet-balance]');
    dl.textContent = '';
    var rows = [
      ['wallet.available', b.available + ' ' + unit + (packs ? ' (' + money(b.available * packs.micro_per_unit / 1000, packs.currency) + ')' : '')],
      ['wallet.pending', String(b.pending)],
      ['wallet.reserved', String(b.reserved)]
    ];
    if (b.pending_release_at.length) {
      rows.push(['wallet.release', when(b.pending_release_at[0])]);
    }
    b.refundable.forEach(function (lot) {
      rows.push(['wallet.refundable', lot.units + ' · ' + when(lot.until)]);
    });
    rows.forEach(function (row) {
      dl.appendChild(cell('dt', text(row[0])));
      dl.appendChild(cell('dd', row[1]));
    });
    var debt = document.querySelector('[data-wallet-debt]');
    debt.hidden = !(b.negative > 0);
    debt.textContent = text('wallet.debt', { units: b.negative });
    fillEl('[data-wallet-history]', table(data.ledger, [
      function (r) { return when(r.at); },
      function (r) { return text('wallet.reason.' + r.reason) || r.reason; },
      function (r) { return (r.delta > 0 ? '+' : '') + r.delta; }
    ]));
    fillEl('[data-wallet-orders]', table(data.orders, [
      function (r) { return when(r.created_at ? r.created_at.replace(' ', 'T') + 'Z' : null); },
      function (r) { return r.units + ' ' + unit; },
      function (r) { return money(r.gross_minor, r.currency); },
      function (r) { return text('wallet.status.' + r.status) || r.status; }
    ]));
  }

  function renderPacks() {
    document.querySelector('[data-wallet-test]').hidden = !packs.test_mode;
    document.querySelector('[data-wallet-soon]').hidden = packs.providers.length > 0;
    var box = document.querySelector('[data-wallet-packs]');
    box.textContent = '';
    packs.packs.forEach(function (pack) {
      var button = cell('button', text('wallet.pack', {
        units: pack.units + ' ' + text('wallet.currency'), price: money(pack.price_minor, pack.currency)
      }));
      button.className = 'button';
      button.type = 'button';
      button.disabled = !packs.providers.length;
      button.addEventListener('click', function () { choose(pack); });
      box.appendChild(button);
    });
  }

  function choose(pack) {
    chosen = pack;
    var dl = document.querySelector('[data-wallet-checkout-facts]');
    dl.textContent = '';
    var rows = [
      ['wallet.checkout.price', money(pack.price_minor, pack.currency)],
      ['wallet.checkout.units', pack.units + ' ' + text('wallet.currency')]];
    if (packs.seller) {
      rows.unshift(['wallet.checkout.seller', packs.seller]);
    }
    rows.forEach(function (row) {
      dl.appendChild(cell('dt', text(row[0])));
      dl.appendChild(cell('dd', row[1]));
    });
    document.querySelector('[data-wallet-checkout]').hidden = false;
  }

  function pay() {
    if (!chosen) {
      return;
    }
    api('POST', '/api/pay/checkout', { pack: chosen.id }).then(function (result) {
      if (result.status !== 201) {
        return showError(result);
      }
      var redirect = String(result.body.redirect_url || '');
      // 같은 출처의 시험 결제 페이지이거나 https 사업자 페이지만 연다
      if (redirect.indexOf('/') === 0 || redirect.indexOf('https://') === 0) {
        window.location.assign(redirect);
      }
    });
  }

  function orderFromHash() {
    var match = /[?&]order=([0-9a-f]{32})/.exec(window.location.hash);
    return match ? match[1] : null;
  }

  function watchOrder(orderId) {
    var note = document.querySelector('[data-wallet-order]');
    var tries = 0;
    note.hidden = false;
    note.textContent = text('wallet.order.checking');
    if (polling) {
      window.clearInterval(polling);
    }
    polling = window.setInterval(function () {
      tries += 1;
      api('GET', '/api/pay/orders/' + orderId).then(function (result) {
        var status = result.status === 200 ? result.body.status : null;
        if (status && status !== 'created') {
          window.clearInterval(polling);
          note.textContent = text(status === 'failed' ? 'wallet.order.failed' : 'wallet.order.paid');
          history.replaceState(null, '', '#wallet');
          refresh();
        } else if (tries >= 20) {
          window.clearInterval(polling);
          note.textContent = text('wallet.order.slow');
        }
      });
    }, 1500);
  }

  function refresh() {
    if (packs) {
      renderPacks();
    }
    var packsReady = packs ? Promise.resolve() : api('GET', '/api/pay/packs').then(function (result) {
      if (result.status === 200) {
        packs = result.body;
        renderPacks();
      }
    });
    return packsReady.then(function () {
      return api('GET', '/api/wallet');
    }).then(function (result) {
      if (result.status !== 200) {
        return showError(result);
      }
      renderBalance(result.body);
    });
  }

  function open() {
    chosen = null;
    document.querySelector('[data-wallet-checkout]').hidden = true;
    document.querySelector('[data-wallet-order]').hidden = true;
    if (window.location.hash.indexOf('#wallet') !== 0) {
      history.replaceState(null, '', '#wallet');
    }
    refresh().then(function () {
      var order = orderFromHash();
      if (order) {
        watchOrder(order);
      }
    });
  }

  ACTIONS.wallet = function () {
    setMessage(null);
    show('wallet');
  };
  ACTIONS['wallet-pay'] = pay;
  ACTIONS['wallet-cancel'] = function () {
    chosen = null;
    document.querySelector('[data-wallet-checkout]').hidden = true;
  };
  var baseHome = ACTIONS.home;
  ACTIONS.home = function () {
    if (window.location.hash) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    baseHome();
  };

  // 언어를 바꾸면 지갑 칸의 만든 글자도 다시 그린다
  each('.langs button', function (button) {
    button.addEventListener('click', function () {
      if (!document.querySelector('[data-view="wallet"]').hidden) {
        refresh();
      }
    });
  });

  return { open: open, refresh: refresh };
}());
