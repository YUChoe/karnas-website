/*
 * 관리 화면(karnas.noizze.net/admin/). 빌드 도구 없는 바닐라 JavaScript 다.
 *
 * 웹 서비스의 /api/admin/* 를 부른다. 로그인은 계정 페이지(/account/)에서 비밀번호와
 * 2단계 인증 코드로 한다. 관리 경로는 15분 쓰지 않으면 다시 코드를 받는다. 상태를 바꾸는
 * 요청에는 X-Karnas-Request 헤더를 붙인다(CSRF 방어).
 *
 * 이 파일: 공통(문구, 호출, 탭, 메시지, 표), 대시보드, 감사. 계정·월드·맵·액션은 각 파일.
 */

'use strict';

var Admin = (function () {
  var LOCALES = ['en', 'ko'];
  var STORAGE_KEY = 'karnas.locale';
  var TEXT = window.ADMIN_TEXT || {};
  var state = { locale: 'en', me: null, tab: 'dashboard', tabHandlers: {} };

  function text(key, params) {
    var entry = TEXT[key];
    var value = entry ? (entry[state.locale] || entry.en) : null;
    if (value === null) {
      return null;
    }
    return value.replace(/\{(\w+)\}/g, function (all, name) {
      return params && params[name] !== undefined ? String(params[name]) : all;
    });
  }

  function each(selector, visit, root) {
    var nodes = (root || document).querySelectorAll(selector);
    for (var i = 0; i < nodes.length; i += 1) {
      visit(nodes[i]);
    }
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (name) {
      if (name === 'text') {
        node.textContent = attrs[name];
      } else if (name.slice(0, 2) === 'on') {
        node.addEventListener(name.slice(2), attrs[name]);
      } else {
        node.setAttribute(name, attrs[name]);
      }
    });
    (children || []).forEach(function (child) {
      node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    });
    return node;
  }

  // 지운 계정의 거래가 함께 가리키는 행(서버의 DELETED_ACCOUNT)
  var DELETED_ACCOUNT = 'deleted-account';

  function cellText(value) {
    if (value === null || value === undefined) {
      return '';
    }
    if (value === DELETED_ACCOUNT) {
      return text('accounts.left');
    }
    return typeof value === 'object' ? JSON.stringify(value) : String(value);
  }

  /* 서버 호출 ------------------------------------------------------------- */

  function api(method, path, body) {
    var options = { method: method, credentials: 'same-origin', headers: { 'Accept': 'application/json' } };
    if (method !== 'GET') {
      options.headers['Content-Type'] = 'application/json';
      options.headers['X-Karnas-Request'] = '1';
      options.body = JSON.stringify(body || {});
    }
    return fetch(path, options).then(function (response) {
      return response.json().catch(function () { return {}; }).then(function (data) {
        var result = { status: response.status, body: data };
        var code = data && data.error && data.error.code;
        if (code === 'SESSION_EXPIRED' || code === 'MFA_REQUIRED' ||
            (response.status === 404 && path === '/api/admin/me')) {
          show('denied');
        }
        return result;
      });
    }, function () {
      return { status: 0, body: { error: { code: 'NETWORK' } } };
    });
  }

  /* 메시지 --------------------------------------------------------------- */

  function message(textValue, isError) {
    var node = document.querySelector('[data-message]');
    node.textContent = textValue;
    node.className = isError ? 'message error' : 'message';
    node.hidden = !textValue;
    if (textValue) {
      node.scrollIntoView({ block: 'nearest' });
    }
  }

  function errorText(result) {
    var error = (result.body && result.body.error) || {};
    var code = error.code || 'UNKNOWN';
    var known = text('error.' + (error.reason === 'account_deleted' ? 'ACCOUNT_DELETED' : code));
    var detail = error.detail ? ' — ' + error.detail : '';
    return (known || code) + detail;
  }

  /* 결과를 보여 주고 성공 여부를 돌려준다. 504 면 게임 서버를 확인하라고 적는다 */
  function report(result, okKey) {
    if (result.status >= 200 && result.status < 300) {
      var done = okKey ? text(okKey) || okKey : text('done');
      // 게임 서버가 접속 확인에 답하지 않아 접속 아님으로 보고 진행했다(감사에 남는다)
      if (result.body && result.body.presence === 'unconfirmed') {
        done += ' ' + text('presence.unconfirmed');
      }
      message(done, false);
      return true;
    }
    message(errorText(result), true);
    return false;
  }

  function pending(on) {
    if (on) {
      message(text('pending.game'), false);
    }
  }

  /* 화면 ----------------------------------------------------------------- */

  function show(view) {
    each('[data-view]', function (section) {
      section.hidden = section.getAttribute('data-view') !== view;
    });
    document.querySelector('[data-tabs]').hidden = view === 'denied' || view === 'loading';
    each('[data-tab]', function (button) {
      button.setAttribute('aria-pressed', button.getAttribute('data-tab') === view ? 'true' : 'false');
    });
  }

  function openTab(name) {
    state.tab = name;
    message('', false);
    show(name);
    var handler = state.tabHandlers[name];
    if (handler) {
      handler();
    }
  }

  function onTab(name, handler) {
    state.tabHandlers[name] = handler;
  }

  /* 행 목록을 표로 그린다. columns 가 없으면 첫 행의 키. labels 가 있으면 머리글을 그 이름으로 */
  function table(rows, columns, onRow, labels) {
    if (!rows || !rows.length) {
      return el('p', { class: 'note', text: text('empty') });
    }
    var cols = columns || Object.keys(rows[0]);
    var head = el('tr', {}, cols.map(function (c) { return el('th', { text: (labels && labels[c]) || c }); }));
    var body = rows.map(function (row) {
      var tr = el('tr', {}, cols.map(function (c) {
        return el('td', { text: cellText(row[c]), title: cellText(row[c]) });
      }));
      if (onRow) {
        tr.className = 'pick';
        tr.addEventListener('click', function () { onRow(row); });
      }
      return tr;
    });
    return el('div', { class: 'table-wrap' }, [el('table', {}, [el('thead', {}, [head]), el('tbody', {}, body)])]);
  }

  function fill(selector, node) {
    var target = document.querySelector(selector);
    target.textContent = '';
    if (node) {
      target.appendChild(node);
    }
    return target;
  }

  /* 언어 ----------------------------------------------------------------- */

  function initialLocale() {
    var stored = null;
    try {
      stored = window.localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      stored = null;
    }
    if (LOCALES.indexOf(stored) !== -1) {
      return stored;
    }
    var prefix = String(navigator.language || '').slice(0, 2).toLowerCase();
    return LOCALES.indexOf(prefix) !== -1 ? prefix : 'en';
  }

  function applyLocale(next) {
    state.locale = LOCALES.indexOf(next) === -1 ? 'en' : next;
    document.documentElement.lang = state.locale;
    try {
      window.localStorage.setItem(STORAGE_KEY, state.locale);
    } catch (error) {
      // 저장이 막혀도 전환은 된다
    }
    each('[data-i18n]', function (node) {
      var value = text(node.getAttribute('data-i18n'));
      if (value !== null) {
        node.textContent = value;
      }
    });
    each('[data-i18n-placeholder]', function (node) {
      var value = text(node.getAttribute('data-i18n-placeholder'));
      if (value !== null) {
        node.setAttribute('placeholder', value);
      }
    });
    each('.langs button', function (button) {
      button.setAttribute('aria-pressed', button.getAttribute('data-locale') === state.locale ? 'true' : 'false');
    });
    document.title = (text('title') || 'Admin') + ' · ' + (state.locale === 'ko' ? '카르나스 연대기' : 'The Karnas Chronicles');
  }

  /* 대시보드 ------------------------------------------------------------- */

  function loadDashboard() {
    return api('GET', '/api/admin/me').then(function (result) {
      if (result.status !== 200) {
        return;
      }
      state.me = result.body;
      document.querySelector('[data-who]').textContent = result.body.username + ' (' + result.body.channel + ')';
      var counts = document.querySelector('[data-counts]');
      counts.textContent = '';
      var c = result.body.counts || {};
      Object.keys(c).forEach(function (name) {
        counts.appendChild(el('dt', { text: text('count.' + name) || name }));
        counts.appendChild(el('dd', { text: String(c[name]) }));
      });
      counts.appendChild(el('dt', { text: text('count.sanctioned') }));
      counts.appendChild(el('dd', { text: String(result.body.sanctioned_accounts) }));
      // 경매 탐지 큐의 열린 표시(admin-console C8). 경매 탭의 탐지 큐에서 처리한다
      counts.appendChild(el('dt', { text: text('count.open_flags') }));
      counts.appendChild(el('dd', { text: String(result.body.open_flags || 0) }));
      loadContentStatus(counts);
      fill('[data-recent]', table(result.body.recent_audit,
        ['ts', 'actor_name', 'channel', 'operation', 'target_id', 'result', 'reason_code']));
    });
  }

  /* 콘텐츠 루트 상태(content-editor design 6.6): 루트·kind·format, 로컬 git HEAD, 커밋 안 된 파일 */
  function loadContentStatus(counts) {
    return api('GET', '/api/admin/content/status').then(function (result) {
      if (result.status !== 200) {
        return;
      }
      var s = result.body;
      var dirty = s.dirty || [];
      counts.appendChild(el('dt', { text: text('count.content') }));
      counts.appendChild(el('dd', { text: s.root + ' (' + (s.kind || '?') + ', format ' + (s.format || '?') + ')' }));
      counts.appendChild(el('dt', { text: text('count.content_head') }));
      counts.appendChild(el('dd', { text: s.head ? String(s.head).slice(0, 12) : '-' }));
      counts.appendChild(el('dt', { text: text('count.content_dirty') }));
      counts.appendChild(el('dd', { text: dirty.length ? dirty.length + ': ' + dirty.slice(0, 5).join(', ') : '0' }));
    });
  }

  function loadStats() {
    pending(true);
    return api('GET', '/api/admin/world/stats').then(function (result) {
      if (!report(result)) {
        return;
      }
      var stats = result.body;
      var online = (stats.players && stats.players.online) || [];
      var rooms = stats.rooms || {};
      var objects = stats.objects || {};
      var box = el('div', {}, [
        table([stats.counts || {}]),
        el('h3', { text: text('dashboard.rooms') }),
        table([rooms], ['total_rooms', 'rooms_with_players']),
        el('h3', { text: text('dashboard.objects') + ' (' + (objects.total_objects || 0) + ')' }),
        table(objects.by_location_type ? [objects.by_location_type] : []),
        el('h3', { text: text('dashboard.engine') }),
        table(stats.engine ? [stats.engine] : []),
        el('h3', { text: text('dashboard.online') + ' (' + online.length + ')' }),
        table(online, ['username', 'current_room', 'ip_address'])
      ]);
      fill('[data-stats]', box);
    });
  }

  /* 감사 ----------------------------------------------------------------- */

  function searchAudit(form) {
    var params = [];
    ['actor', 'op', 'target', 'from', 'to'].forEach(function (name) {
      var value = form ? form.elements[name].value.trim() : '';
      if (value) {
        params.push(name + '=' + encodeURIComponent(value));
      }
    });
    return api('GET', '/api/admin/audit?' + params.join('&')).then(function (result) {
      if (result.status !== 200) {
        report(result);
        return;
      }
      fill('[data-audit-rows]', table(result.body.rows,
        ['id', 'ts', 'actor_name', 'channel', 'operation', 'target_type', 'target_id', 'result',
          'reason_code', 'reason_note', 'params', 'ip']));
    });
  }

  function verifyAudit() {
    return api('GET', '/api/admin/audit/verify').then(function (result) {
      if (result.status !== 200) {
        report(result);
        return;
      }
      message(result.body.ok ? text('audit.chain_ok', { n: result.body.checked })
        : text('audit.chain_broken', { id: result.body.broken_id }), !result.body.ok);
    });
  }

  /* 시작 ----------------------------------------------------------------- */

  function start() {
    applyLocale(initialLocale());
    each('.langs button', function (button) {
      button.addEventListener('click', function () {
        applyLocale(button.getAttribute('data-locale'));
        openTab(state.tab);
      });
    });
    each('[data-tab]', function (button) {
      button.addEventListener('click', function () { openTab(button.getAttribute('data-tab')); });
    });
    document.querySelector('[data-load-stats]').addEventListener('click', loadStats);
    document.querySelector('[data-form="audit"]').addEventListener('submit', function (event) {
      event.preventDefault();
      searchAudit(event.target);
    });
    document.querySelector('[data-audit-verify]').addEventListener('click', verifyAudit);
    onTab('dashboard', loadDashboard);
    onTab('audit', function () { searchAudit(document.querySelector('[data-form="audit"]')); });
    api('GET', '/api/admin/me').then(function (result) {
      if (result.status === 200) {
        openTab('dashboard');
      } else {
        show('denied');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', start);

  return {
    api: api, text: text, el: el, each: each, table: table, fill: fill, report: report,
    message: message, pending: pending, onTab: onTab, cellText: cellText, state: state
  };
}());
