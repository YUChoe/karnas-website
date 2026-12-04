/*
 * 관리 화면: 지갑(admin-console R5, tasks C7·C9; 서버 wallet R9.1). admin.js 의 Admin 을 쓴다.
 *
 * 유료 재화 지급·회수, 스킨 지급·회수, 잔액·lot·원장·주문·크리에이터 적립 조회, 전체 원장
 * 재계산. 지급 한도는 없다. 모든 변경은 사유를 받고 서버가 감사에 남긴다.
 */

'use strict';

(function () {
  var A = Admin;
  var t = A.text;
  var current = null;
  var catalog = null;

  function ask(key) {
    var value = window.prompt(t(key));
    return value && value.trim() ? value.trim() : null;
  }

  function button(key, handler) {
    return A.el('button', { class: 'button', type: 'button', text: t(key), onclick: handler });
  }

  function change(path, body) {
    var reason = ask('wallet.reason');
    if (!reason) {
      return;
    }
    body.reason = reason;
    A.api('POST', '/api/admin/wallet/' + encodeURIComponent(current) + path, body).then(function (result) {
      if (A.report(result, 'wallet.changed')) {
        load(current);
      }
    });
  }

  function units(path) {
    var value = Number(ask('wallet.units'));
    if (!Number.isInteger(value) || value <= 0) {
      return;
    }
    change(path, { units: value });
  }

  function giveSkin() {
    var ids = catalog ? catalog.skins.map(function (s) { return s.id; }).join(', ') : '';
    var id = window.prompt(t('wallet.skin_pick', { ids: ids }));
    if (id && id.trim()) {
      change('/skins', { id: id.trim(), on: true });
    }
  }

  function takeSkin(sku) {
    change('/skins', { id: sku.replace(/^skin:/, ''), on: false });
  }

  function render(data) {
    var skinRows = data.skins.map(function (row) {
      var copy = Object.assign({}, row);
      copy.take = '×';
      return copy;
    });
    var skins = A.table(skinRows, ['sku', 'slot', 'source', 'status', 'equipped', 'copy_id', 'take'],
      function (row) { takeSkin(row.sku); });
    var box = A.el('div', { class: 'box' }, [
      A.el('h2', { text: (data.player.username || '') + (data.player.display_name ? ' · ' + data.player.display_name : '') }),
      A.el('p', { text: t('wallet.summary', data.balance) }),
      A.el('p', { class: 'note', text: t('wallet.no_limit') }),
      A.el('div', { class: 'actions' }, [
        button('wallet.grant', function () { units('/grant'); }),
        button('wallet.revoke', function () { units('/revoke'); }),
        button('wallet.skin_grant', giveSkin)
      ]),
      A.el('h3', { text: t('wallet.skins') + ' (' + t('wallet.skin_revoke') + ': ×)' }),
      skins,
      A.el('h3', { text: t('wallet.lots') }),
      A.table(data.lots, ['created_at', 'source', 'units_total', 'units_left', 'unit_net_micro', 'currency',
        'available_at', 'refundable_until', 'status', 'order_id', 'trade_id', 'id']),
      A.el('h3', { text: t('wallet.ledger') }),
      A.table(data.ledger, ['created_at', 'reason', 'purpose', 'delta', 'value_micro', 'ref', 'lot_id']),
      A.el('h3', { text: t('wallet.orders') }),
      A.table(data.orders, ['created_at', 'provider', 'pack', 'currency', 'gross_minor', 'net_minor', 'status',
        'provider_txn_id', 'id']),
      A.el('h3', { text: t('wallet.accruals') }),
      A.table(data.creator_accruals, ['created_at', 'creator_id', 'sku', 'value_micro', 'share_micro', 'currency',
        'status', 'payable_at'])
    ]);
    var target = A.fill('[data-wallet-detail]', box);
    target.hidden = false;
  }

  function load(id) {
    current = id;
    var ready = catalog ? Promise.resolve() : A.api('GET', '/api/admin/wallet/catalog').then(function (result) {
      if (result.status === 200) {
        catalog = result.body;
      }
    });
    return ready.then(function () {
      return A.api('GET', '/api/admin/wallet/' + encodeURIComponent(id));
    }).then(function (result) {
      if (result.status !== 200) {
        A.report(result);
        return;
      }
      render(result.body);
    });
  }

  function find(q) {
    A.api('GET', '/api/admin/accounts?q=' + encodeURIComponent(q || '')).then(function (result) {
      if (result.status !== 200) {
        A.report(result);
        return;
      }
      var rows = result.body.rows;
      A.fill('[data-wallet-matches]', A.table(rows, ['username', 'display_name', 'id'], function (row) {
        load(row.id);
      }));
      if (rows.length === 1) {
        load(rows[0].id);
      }
    });
  }

  function audit() {
    A.api('POST', '/api/admin/wallet/audit', {}).then(function (result) {
      if (!A.report(result)) {
        return;
      }
      var bad = result.body.mismatches;
      A.message(bad.length ? t('wallet.audit_bad', { count: bad.length }) : t('wallet.audit_ok'), !!bad.length);
      A.fill('[data-wallet-matches]', A.table(bad, ['player_id', 'ledger_lots', 'lots', 'ledger_debt', 'debt']));
    });
  }

  document.querySelector('[data-form="wallet-find"]').addEventListener('submit', function (event) {
    event.preventDefault();
    find(event.target.elements.q.value.trim());
  });
  document.querySelector('[data-wallet-audit]').addEventListener('click', audit);

  window.AdminWallet = {
    show: function (id) {
      document.querySelector('[data-tab="wallet"]').click();
      load(id);
    }
  };
}());
