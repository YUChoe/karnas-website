/*
 * 관리 화면: 계정(검색, 상세, 임시 비밀번호, 2단계 인증 재설정, 정지·경매 중단, 관리자 지정,
 * 시험 계정 표시·삭제, 표시 이름, 강제 종료, 생성). admin.js 의 Admin 을 쓴다.
 *
 * 작업마다 사유를 받는다. 임시 비밀번호의 사유 칸에는 본인 확인 근거를 적는다.
 * 임시 비밀번호는 이 화면에 한 번만 보이고 어디에도 저장되지 않는다.
 */

'use strict';

(function () {
  var A = Admin;
  var t = A.text;
  var current = null;

  function askReason(key) {
    var reason = window.prompt(t(key || 'accounts.reason'));
    return reason && reason.trim() ? reason.trim() : null;
  }

  function search(q) {
    return A.api('GET', '/api/admin/accounts?q=' + encodeURIComponent(q || '')).then(function (result) {
      if (result.status !== 200) {
        A.report(result);
        return;
      }
      A.fill('[data-account-list]', A.table(result.body.rows,
        ['username', 'display_name', 'is_admin', 'mfa', 'suspended', 'test', 'last_login', 'id'],
        function (row) { load(row.id); }));
    });
  }

  function post(path, body, okKey) {
    A.pending(path.indexOf('/kick') !== -1 || path.indexOf('/display-name') !== -1 ||
      path.indexOf('/admin') !== -1);
    return A.api('POST', path, body).then(function (result) {
      var ok = A.report(result, okKey);
      if (ok && current) {
        load(current);
      }
      return result;
    });
  }

  function withReason(path, extra, okKey, reasonKey) {
    var reason = askReason(reasonKey);
    if (!reason) {
      return;
    }
    var body = extra || {};
    body.reason = reason;
    post(path, body, okKey);
  }

  function tempPassword(id) {
    var reason = askReason('accounts.reason_identity');
    if (!reason) {
      return;
    }
    A.api('POST', '/api/admin/accounts/' + id + '/temp-password', { reason: reason }).then(function (result) {
      if (A.report(result)) {
        var box = document.querySelector('[data-temp-password]');
        box.textContent = t('accounts.temp_shown', { value: result.body.temp_password });
        box.hidden = false;
      }
    });
  }

  function sanction(id, kind) {
    var days = window.prompt(t('accounts.days'));
    if (days === null) {
      return;
    }
    var extra = { kind: kind };
    if (days.trim()) {
      extra.days = Number(days);
    }
    withReason('/api/admin/accounts/' + id + '/sanctions', extra, 'done');
  }

  function remove(id, username) {
    if (!window.confirm(t('accounts.delete_confirm', { name: username }))) {
      return;
    }
    var reason = askReason();
    if (!reason) {
      return;
    }
    A.pending(true);
    A.api('DELETE', '/api/admin/accounts/' + id, { reason: reason }).then(function (result) {
      if (A.report(result, 'accounts.deleted')) {
        current = null;
        document.querySelector('[data-account-detail]').hidden = true;
        search('');
      }
    });
  }

  function button(key, handler) {
    return A.el('button', { class: 'button', type: 'button', text: t(key), onclick: handler });
  }

  function facts(pairs) {
    var dl = A.el('dl', { class: 'facts' });
    pairs.forEach(function (pair) {
      dl.appendChild(A.el('dt', { text: t(pair[0]) || pair[0] }));
      dl.appendChild(A.el('dd', { text: A.cellText(pair[1]) }));
    });
    return dl;
  }

  function render(data) {
    var p = data.player;
    var s = data.security;
    var id = p.id;
    var base = '/api/admin/accounts/' + id;
    var lifts = data.active_sanctions.map(function (row) {
      return button('accounts.lift', function () {
        withReason('/api/admin/sanctions/' + row.id + '/lift', {}, 'done');
      });
    });
    var box = A.el('div', { class: 'box' }, [
      A.el('h2', { text: p.username + (p.display_name ? ' · ' + p.display_name : '') }),
      facts([['field.id', id], ['field.created', p.created_at], ['field.last_login', p.last_login],
        ['field.admin', !!p.is_admin], ['field.mfa', s.mfa || '-'], ['field.locked', s.locked_until || '-'],
        ['field.must_change', s.must_change_password], ['field.test', data.test_mark ? data.test_mark.note || 'yes' : '-'],
        ['field.position', p.last_room_x + ', ' + p.last_room_y],
        ['field.wallet', data.wallet ? t('wallet.summary', data.wallet) : '-'], ['field.market', t('later')]]),
      A.el('p', { class: 'notice', hidden: 'hidden', 'data-temp-password': '' }),
      A.el('div', { class: 'actions' }, [
        button('accounts.temp_password', function () { tempPassword(id); }),
        button('accounts.mfa_reset', function () { withReason(base + '/mfa-reset', {}, 'done'); }),
        button('accounts.suspend', function () { sanction(id, 'suspend'); }),
        button('accounts.market_halt', function () { sanction(id, 'market_halt'); }),
        button(p.is_admin ? 'accounts.admin_off' : 'accounts.admin_on', function () {
          withReason(base + '/admin', { on: !p.is_admin }, 'done');
        }),
        button(data.test_mark ? 'accounts.test_off' : 'accounts.test_on', function () {
          post(base + '/test-mark', { on: !data.test_mark, note: 'admin screen' }, 'done');
        }),
        button('accounts.kick', function () { withReason(base + '/kick', {}, 'done'); }),
        button('accounts.display_name', function () {
          var name = window.prompt(t('accounts.new_display_name'), p.display_name || '');
          if (name) {
            withReason(base + '/display-name', { display_name: name }, 'done');
          }
        }),
        button('accounts.delete', function () { remove(id, p.username); }),
        button('wallet.open', function () { window.AdminWallet.show(id); })
      ].concat(lifts)),
      A.el('h3', { text: t('accounts.sanctions') }),
      A.table(data.sanctions, ['id', 'kind', 'reason', 'starts_at', 'ends_at', 'created_by', 'lifted_at', 'lifted_by']),
      A.el('h3', { text: t('accounts.inventory') }),
      A.table(data.inventory, ['id', 'name_en', 'name_ko', 'equipment_slot', 'is_equipped', 'properties']),
      A.el('h3', { text: t('accounts.security_events') }),
      A.table(s.recent_events, ['created_at', 'event', 'ip', 'detail']),
      A.el('h3', { text: t('accounts.audit') }),
      A.table(data.audit, ['ts', 'actor_name', 'operation', 'result', 'reason_code', 'reason_note'])
    ]);
    var target = A.fill('[data-account-detail]', box);
    target.hidden = false;
    target.scrollIntoView({ block: 'start' });
  }

  function load(id) {
    current = id;
    return A.api('GET', '/api/admin/accounts/' + encodeURIComponent(id)).then(function (result) {
      if (result.status !== 200) {
        A.report(result);
        return;
      }
      render(result.body);
    });
  }

  function create(form) {
    var body = {
      username: form.elements.username.value.trim(),
      password: form.elements.password.value,
      email: form.elements.email.value.trim() || null
    };
    A.api('POST', '/api/admin/accounts', body).then(function (result) {
      if (A.report(result, 'accounts.created')) {
        form.reset();
        load(result.body.player_id);
      }
    });
  }

  document.querySelector('[data-form="search"]').addEventListener('submit', function (event) {
    event.preventDefault();
    search(event.target.elements.q.value.trim());
  });
  document.querySelector('[data-form="create-account"]').addEventListener('submit', function (event) {
    event.preventDefault();
    create(event.target);
  });
  A.onTab('accounts', function () {
    search(document.querySelector('[data-form="search"]').elements.q.value.trim());
  });
  window.AdminAccounts = { load: load };
}());
