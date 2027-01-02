/*
 * 관리 화면: 경매 운영(admin-console R6, tasks C8; 경매장 R9.1~R9.4). admin.js 의 Admin 을 쓴다.
 *
 * 탐지 큐(보류 해제가 가까운 거래부터), 등록·거래·입찰 조회, 등록 내림(입찰 묶음 풀기), 보류 중 거래
 * 되돌리기, 탐지 처리(문제 없음·조치함), 경매 설정(ops_settings) 바꾸기. 모든 변경은 사유를 받고 서버가
 * 감사에 남긴다. 판정은 모두 서버가 한다.
 */

'use strict';

(function () {
  var A = Admin;
  var t = A.text;
  var mode = 'flags';

  function ask(key, params) {
    var value = window.prompt(t(key, params));
    return value && value.trim() ? value.trim() : null;
  }

  function button(label, handler, cls) {
    return A.el('button', { class: 'button' + (cls ? ' ' + cls : ''), type: 'button', text: label, onclick: handler });
  }

  function hideDetail() {
    var box = document.querySelector('[data-market-detail]');
    box.hidden = true;
    box.textContent = '';
  }

  function showDetail(nodes) {
    var target = A.fill('[data-market-detail]', A.el('div', { class: 'box' }, nodes));
    target.hidden = false;
    target.scrollIntoView({ block: 'start' });
  }

  /* 사유를 받아 POST 하고 결과를 보인 뒤 다시 읽는다 */
  function act(path, body, confirmKey, after) {
    if (confirmKey && !window.confirm(t(confirmKey))) {
      return;
    }
    var reason = ask('market.reason');
    if (!reason) {
      return;
    }
    body.reason = reason;
    A.api('POST', path, body).then(function (result) {
      if (A.report(result, 'market.done')) {
        after();
      }
    });
  }

  /* 개당 가격 등록(mode unit)은 price 가 비고 unit_price·remaining 을 쓴다. 표에 보일 값만 바꾼 사본을 돌려 준다 */
  function unitView(row) {
    if (!row || row.mode !== 'unit') {
      return row;
    }
    var copy = Object.assign({}, row, { mode: t('market.mode_unit') });
    if (row.unit_price !== undefined && row.unit_price !== null) {
      copy.price = t('market.price_each', { n: row.unit_price });
    }
    if (row.remaining !== undefined && row.remaining !== null) {
      copy.quantity = row.remaining + '/' + row.quantity;
    }
    return copy;
  }

  /* 목록 ----------------------------------------------------------------- */

  var LISTS = {
    flags: {
      path: function () { return '/api/admin/market/flags'; },
      cols: ['id', 'rule', 'severity', 'price', 'seller_name', 'buyer_name', 'hold_until', 'test_units',
        'trade_status', 'created_at'],
      pick: function (row) { openTrade(row.trade_id); }
    },
    listings: {
      path: function (q) { return '/api/admin/market/listings?' + query(q, { player: 'seller' }); },
      cols: ['created_at', 'name_en', 'quantity', 'mode', 'kind', 'status', 'price', 'start_price', 'current_bid',
        'bid_count', 'seller_name', 'leader_name', 'ends_at', 'id'],
      pick: function (row) { openListing(row.id); }
    },
    trades: {
      path: function (q) { return '/api/admin/market/trades?' + query(q, {}); },
      cols: ['created_at', 'name_en', 'quantity', 'mode', 'price', 'fee', 'seller_name', 'buyer_name', 'status',
        'hold_until', 'test_units', 'id'],
      pick: function (row) { openTrade(row.id); }
    },
    bids: {
      path: function (q) { return '/api/admin/market/bids?' + query(q, { player: 'bidder' }); },
      cols: ['created_at', 'name_en', 'bidder_name', 'amount', 'status', 'listing_status', 'ends_at', 'listing_id'],
      pick: function (row) { openListing(row.listing_id); }
    }
  };

  /* 필터 칸을 쿼리 문자열로. rename 은 필터 이름을 API 이름으로 바꾼다(player → seller 등) */
  function query(q, rename) {
    return Object.keys(q).filter(function (name) { return q[name]; }).map(function (name) {
      return encodeURIComponent(rename[name] || name) + '=' + encodeURIComponent(q[name]);
    }).join('&');
  }

  function filters() {
    var form = document.querySelector('[data-form="market-filter"]');
    var out = {};
    ['player', 'template', 'status', 'from', 'to'].forEach(function (name) {
      out[name] = form.elements[name].value.trim();
    });
    return out;
  }

  /* keepDetail 이면 열린 상세를 두고 목록만 다시 읽는다(처리 뒤) */
  function loadList(keepDetail) {
    if (!keepDetail) {
      hideDetail();
    }
    if (mode === 'settings') {
      loadSettings();
      return;
    }
    var spec = LISTS[mode];
    A.api('GET', spec.path(filters())).then(function (result) {
      if (result.status !== 200) {
        A.report(result);
        return;
      }
      var nodes = [];
      if (mode === 'flags') {
        nodes.push(A.el('p', { class: 'note', text: t('market.flags_note') }));
      }
      nodes.push(A.table(result.body.rows.map(unitView), spec.cols, spec.pick));
      A.fill('[data-market-list]', A.el('div', {}, nodes));
    });
  }

  function setMode(next) {
    mode = next;
    A.each('[data-market-mode]', function (b) {
      b.classList.toggle('primary', b.getAttribute('data-market-mode') === mode);
    });
    // .row 의 display 가 hidden 속성보다 앞서서 style 로 숨긴다
    document.querySelector('[data-form="market-filter"]').style.display =
      mode === 'flags' || mode === 'settings' ? 'none' : '';
    loadList(false);
  }

  /* 상세 ----------------------------------------------------------------- */

  function openTrade(id) {
    A.api('GET', '/api/admin/market/trades/' + encodeURIComponent(id)).then(function (result) {
      if (result.status !== 200) {
        A.report(result);
        return;
      }
      var d = result.body;
      var trade = d.trade;
      var reload = function () { loadList(true); openTrade(id); };
      var actions = d.flags.filter(function (f) { return f.status === 'open'; }).map(function (f) {
        return [
          button(t('market.flag_ok', { id: f.id }), function () {
            act('/api/admin/market/flags/' + f.id, { status: 'ok' }, null, reload);
          }),
          button(t('market.flag_actioned', { id: f.id }), function () {
            act('/api/admin/market/flags/' + f.id, { status: 'actioned' }, null, reload);
          })
        ];
      }).reduce(function (all, pair) { return all.concat(pair); }, []);
      // 되돌리기는 판매 대금이 보류 중일 때만 된다(서버가 다시 판정한다)
      var held = Date.parse(String(trade.hold_until || '').replace(' ', 'T') + 'Z') > Date.now();
      if (trade.status === 'settled' && held) {
        actions.push(button(t('market.reverse'), function () {
          act('/api/admin/market/trades/' + encodeURIComponent(id) + '/reverse', {}, 'market.reverse_confirm', reload);
        }, 'danger'));
      } else if (trade.status === 'settled') {
        actions.push(A.el('span', { class: 'note', text: t('market.hold_over') }));
      }
      showDetail([
        A.el('h2', { text: t('market.trade') + ' · ' + (trade.name_en || '') + ' · ' + trade.price }),
        A.table([unitView(trade)], ['created_at', 'mode', 'kind', 'quantity', 'price', 'fee', 'seller_net', 'seller_name',
          'buyer_name', 'status', 'hold_until', 'test_units', 'reverse_note', 'listing_id']),
        A.el('div', { class: 'actions' }, actions),
        A.el('h3', { text: t('market.flag_list') }),
        A.table(d.flags, ['id', 'rule', 'severity', 'status', 'detail', 'reviewed_by', 'reviewed_at', 'review_note']),
        A.el('h3', { text: t('market.seller_recent') + ' · ' + A.cellText(trade.seller_name) }),
        A.table(d.seller_recent, ['created_at', 'name_en', 'price', 'seller_name', 'buyer_name', 'status']),
        A.el('h3', { text: t('market.buyer_recent') + ' · ' + A.cellText(trade.buyer_name) }),
        A.table(d.buyer_recent, ['created_at', 'name_en', 'price', 'seller_name', 'buyer_name', 'status'])
      ]);
    });
  }

  function openListing(id) {
    A.api('GET', '/api/admin/market/listings/' + encodeURIComponent(id)).then(function (result) {
      if (result.status !== 200) {
        A.report(result);
        return;
      }
      var d = result.body;
      var row = d.listing;
      var nodes = [
        A.el('h2', { text: t('market.listing') + ' · ' + row.name_en + (row.mode === 'unit' ? ' ' + unitView(row).quantity : row.quantity > 1 ? ' ×' + row.quantity : '') }),
        A.table([unitView(row)], ['created_at', 'mode', 'kind', 'status', 'price', 'start_price', 'current_bid', 'bid_count',
          'listing_fee', 'seller_name', 'leader_name', 'ends_at', 'original_ends_at', 'closed_at', 'id'])
      ];
      if (row.status === 'open') {
        nodes.push(A.el('div', { class: 'actions' }, [button(t('market.delist'), function () {
          act('/api/admin/market/listings/' + encodeURIComponent(id) + '/delist', {}, 'market.delist_confirm',
            function () { loadList(true); openListing(id); });
        }, 'danger')]));
      }
      if (row.status === 'void') {
        nodes.push(A.el('p', { class: 'notice', text: t('market.void_note') }));
      }
      nodes.push(A.el('h3', { text: t('market.bid_list') }),
        A.table(d.bids, ['created_at', 'bidder_name', 'amount', 'status']),
        A.el('h3', { text: t('market.trade_list') }),
        A.table(d.trades, ['created_at', 'buyer_id', 'price', 'fee', 'status', 'id'], function (tr) { openTrade(tr.id); }));
      showDetail(nodes);
    });
  }

  /* 설정 ----------------------------------------------------------------- */

  function loadSettings() {
    A.api('GET', '/api/admin/settings').then(function (result) {
      if (result.status !== 200) {
        A.report(result);
        return;
      }
      var d = result.body;
      var rows = d.keys.map(function (k) {
        return {
          key: k.key, value: k.value, 'default': k['default'],
          by: k.override ? k.override.updated_by + ' ' + k.override.updated_at : ''
        };
      });
      A.fill('[data-market-list]', A.el('div', {}, [
        A.el('p', { text: t('market.effective', d.effective) }),
        A.el('p', { class: 'note', text: t('market.settings_note') + ' ' + t('market.settings_pick') }),
        A.table(rows, ['key', 'value', 'default', 'by'], editSetting)
      ]));
    });
  }

  function editSetting(row) {
    var raw = window.prompt(t('market.value_prompt', { key: row.key, value: JSON.stringify(row.value) }));
    if (raw === null) {
      return;
    }
    var path = '/api/admin/settings/' + encodeURIComponent(row.key);
    var reason;
    if (!raw.trim()) {
      return;
    }
    if (raw.trim() === 'default') {
      reason = ask('market.reason');
      if (reason) {
        A.api('DELETE', path, { reason: reason }).then(function (r) { if (A.report(r, 'market.done')) { loadSettings(); } });
      }
      return;
    }
    var value;
    try {
      value = JSON.parse(raw);
    } catch (e) {
      A.message(t('market.bad_json'), true);
      return;
    }
    reason = ask('market.reason');
    if (reason) {
      A.api('PUT', path, { value: value, reason: reason }).then(function (r) {
        if (A.report(r, 'market.done')) {
          loadSettings();
        }
      });
    }
  }

  A.each('[data-market-mode]', function (b) {
    b.addEventListener('click', function () { setMode(b.getAttribute('data-market-mode')); });
  });
  document.querySelector('[data-form="market-filter"]').addEventListener('submit', function (event) {
    event.preventDefault();
    loadList(false);
  });
  A.onTab('market', function () { setMode(mode); });
}());
