/*
 * 경매장 페이지(karnas.noizze.net/market/). 빌드 도구 없는 바닐라 JavaScript 다.
 *
 * 웹 서비스의 /api/market/* 를 부른다(경매장 design 8장). 판정은 모두 서버가 하고 화면은
 * 결과만 보인다(R10.4). 로그인과 2단계 인증은 계정 페이지(/account/?next=/market/)에서 한다.
 * 목록·상세는 웹 로그인(password 단계)이면 보이고, 팔기·사기·입찰·수령은 mfa 세션만 된다.
 * 경매장이 닫혀 있으면(SERVICE_UNAVAILABLE, market.enabled 꺼짐) "준비 중" 을 보인다.
 * 시험 재화 기간(test_units)에는 가격·잔액마다 "시험 재화" 를 붙이고 실제 통화 환산값을
 * 숨긴다(R10.5). 판매자 표시는 지갑 화면처럼 서버 설정(KARNAS_PAY_SELLER)이 있을 때만 보인다.
 *
 * 이 파일: 공통(문구, 호출, 화면 전환, 메시지, 금액·시간 표시, 세션). 목록·상세는 browse.js,
 * 입찰 칸은 bid.js, 팔기는 sell.js, 내 거래는 mine.js.
 */

'use strict';

var Market = (function () {
  var LOCALES = ['en', 'ko'];
  var STORAGE_KEY = 'karnas.locale';
  var TEXT = window.MARKET_TEXT || {};
  var LOGIN = '/account/?next=/market/';
  var state = {
    locale: 'en', auth: null, mine: null, packs: null, closed: false,
    view: null, timers: [], handlers: {}, message: null
  };

  function text(key, params) {
    var entry = TEXT[key];
    var value = entry ? (entry[state.locale] || entry.en) : null;
    if (value === null) {
      return null;
    }
    return value.replace(/\{(\w+)\}/g, function (all, name) {
      return params && params[name] !== undefined && params[name] !== null ? String(params[name]) : all;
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
      var value = attrs[name];
      if (value === null || value === undefined || value === false) {
        return;
      }
      if (name === 'text') {
        node.textContent = value;
      } else if (name.slice(0, 2) === 'on') {
        node.addEventListener(name.slice(2), value);
      } else {
        node.setAttribute(name, value === true ? '' : value);
      }
    });
    (children || []).forEach(function (child) {
      if (child !== null && child !== undefined) {
        node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
      }
    });
    return node;
  }

  function fill(target, nodes) {
    var node = typeof target === 'string' ? document.querySelector(target) : target;
    node.textContent = '';
    (Array.isArray(nodes) ? nodes : [nodes]).forEach(function (child) {
      if (child) {
        node.appendChild(child);
      }
    });
    return node;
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
        var code = data && data.error && data.error.code;
        // 세션이 끝났거나 2단계 확인이 필요하면 계정 페이지에서 로그인하고 돌아온다. 탈퇴를 신청한 계정은
        // 계정 페이지가 취소 화면을 연다
        if (code === 'SESSION_EXPIRED' || code === 'MFA_REQUIRED' || code === 'ACCOUNT_LEAVING') {
          window.location.assign(LOGIN);
        } else if (code === 'SERVICE_UNAVAILABLE' && path.indexOf('/api/market/') === 0) {
          state.closed = true;
          show('closed');
        }
        return { status: response.status, body: data };
      });
    }, function () {
      return { status: 0, body: { error: { code: 'NETWORK', message_key: 'web.error.network' } } };
    });
  }

  /* 메시지 --------------------------------------------------------------- */

  function setMessage(key, params, isError) {
    state.message = key ? { key: key, params: params || {}, error: !!isError } : null;
    renderMessage();
  }

  function renderMessage() {
    var node = document.querySelector('[data-message]');
    var m = state.message;
    node.hidden = !m;
    if (!m) {
      return;
    }
    var value = text(m.key, m.params) || text('web.error.unknown');
    if (m.key === 'web.error.not_eligible' && m.params.reason) {
      value = text('sell.cannot', { reason: text('reason.' + m.params.reason) || m.params.reason });
    }
    node.textContent = value;
    node.className = m.error ? 'message error' : 'message';
    node.scrollIntoView({ block: 'nearest' });
  }

  /* 오류 본문의 값(min_bid, price, limit, reason …)을 문구 자리에 넣는다 */
  function showError(result) {
    var error = (result.body && result.body.error) || {};
    var key = error.message_key && text(error.message_key) ? error.message_key : 'web.error.unknown';
    setMessage(key, error, true);
  }

  /* 금액·시간 ------------------------------------------------------------ */

  function testUnits() {
    return !!((state.mine && state.mine.test_units) || state.listTest);
  }

  /* "12 카르나스 코인 [시험 재화]". 시험 재화 기간에는 표시를 붙인다(R10.5) */
  function units(n) {
    var node = el('span', { 'class': 'units' }, [String(n) + ' ' + text('currency')]);
    if (testUnits()) {
      node.appendChild(el('span', { 'class': 'test-tag', text: text('test.tag') }));
    }
    return node;
  }

  function unitsText(n) {
    return String(n) + ' ' + text('currency') + (testUnits() ? ' (' + text('test.tag') + ')' : '');
  }

  /* 실제 통화 환산값. 시험 재화 기간이거나 묶음 정보가 없으면 null(R10.5) */
  function money(n) {
    var packs = state.packs;
    if (testUnits() || !packs || !packs.micro_per_unit) {
      return null;
    }
    var amount = (n * packs.micro_per_unit / 1000 / 100).toFixed(2);
    return packs.currency === 'EUR' ? '€' + amount : amount + ' ' + packs.currency;
  }

  function parseTime(value) {
    return value ? new Date(value).getTime() : NaN;
  }

  function when(value) {
    var t = parseTime(value);
    return isNaN(t) ? '-' : new Date(t).toLocaleString(state.locale);
  }

  function pad(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function left(value) {
    var ms = parseTime(value) - Date.now();
    if (isNaN(ms) || ms <= 0) {
      return text('time.ended');
    }
    var s = Math.floor(ms / 1000);
    var d = Math.floor(s / 86400);
    var h = Math.floor((s % 86400) / 3600);
    var m = Math.floor((s % 3600) / 60);
    var span = d > 0 ? text('time.d', { d: d, h: h })
      : h > 0 ? text('time.h', { h: h, m: pad(m) })
        : m > 0 ? text('time.m', { m: m, s: pad(s % 60) }) : text('time.s', { s: s % 60 });
    return text('time.left', { t: span });
  }

  /* 남은 시간 칸. 1초마다 다시 쓴다(서버 값은 30초·10초마다 새로 읽는다) */
  function clock(endsAt) {
    var node = el('span', { 'class': 'clock', 'data-ends': endsAt, text: left(endsAt) });
    return node;
  }

  function tickClocks() {
    each('[data-ends]', function (node) {
      node.textContent = left(node.getAttribute('data-ends'));
    });
  }

  function itemName(row) {
    var name = state.locale === 'ko' ? (row.name_ko || row.name_en) : (row.name_en || row.name_ko);
    return name || '?';
  }

  function categoryText(category) {
    return category ? (text('category.' + category) || category) : '-';
  }

  /* 화면 ---------------------------------------------------------------- */

  function clearTimers() {
    state.timers.forEach(function (id) { window.clearTimeout(id); });
    state.timers = [];
  }

  /* 화면을 떠나면 끊기는 반복 호출(30초·10초 갱신) */
  function later(fn, ms) {
    state.timers.push(window.setTimeout(fn, ms));
  }

  function canTrade() {
    return !!(state.auth && state.auth.level === 'mfa');
  }

  function show(view) {
    if (state.closed && view !== 'closed') {
      view = 'closed';
    }
    clearTimers();
    state.view = view;
    each('[data-view]', function (section) {
      section.hidden = section.getAttribute('data-view') !== view;
    });
    document.querySelector('[data-tabs]').hidden = view === 'closed' || view === 'loading';
    each('[data-tab]', function (button) {
      var tab = button.getAttribute('data-tab');
      button.hidden = tab !== 'browse' && !canTrade();
      button.setAttribute('aria-pressed', tab === view || (tab === 'browse' && view === 'detail') ? 'true' : 'false');
    });
    document.querySelector('[data-need-mfa]').hidden = canTrade() || view === 'closed';
    document.querySelector('[data-test-banner]').hidden = !testUnits() || view === 'closed';
  }

  /* 해시 경로: #browse, #listing/<id>, #sell, #mine */
  function route() {
    if (state.keepMessage) {
      state.keepMessage = false;
    } else if (state.message) {
      setMessage(null);
    }
    var hash = window.location.hash.replace(/^#/, '');
    var parts = hash.split('/');
    var name = parts[0] || 'browse';
    if ((name === 'sell' || name === 'mine') && !canTrade()) {
      name = 'browse';
      history.replaceState(null, '', '#browse');
    }
    var handler = state.handlers[name === 'listing' ? 'detail' : name] || state.handlers.browse;
    handler(parts[1]);
  }

  /* 코드가 옮기는 화면 전환(구매·등록 뒤)은 방금 보인 결과 메시지를 남긴다. 사용자가 링크·탭으로
   * 옮기면 route() 가 지운다 */
  function go(hash) {
    state.keepMessage = !!state.message;
    if (window.location.hash === '#' + hash) {
      route();
    } else {
      window.location.hash = hash;
    }
  }

  function applyLocale(next) {
    state.locale = LOCALES.indexOf(next) === -1 ? LOCALES[0] : next;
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
    each('.langs button', function (button) {
      button.setAttribute('aria-pressed', button.getAttribute('data-locale') === state.locale ? 'true' : 'false');
    });
    document.title = text('title') + ' · ' + (state.locale === 'ko' ? '카르나스 연대기' : 'The Karnas Chronicles');
    renderMessage();
  }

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
    var languages = navigator.languages || [navigator.language || ''];
    for (var i = 0; i < languages.length; i += 1) {
      var prefix = String(languages[i]).slice(0, 2).toLowerCase();
      if (LOCALES.indexOf(prefix) !== -1) {
        return prefix;
      }
    }
    return LOCALES[0];
  }

  /* 내 거래 정보(/api/market/me, mfa 세션만): 등록 가능 인벤토리, 내 등록·입찰, 수령함, 지갑, 자격 */
  function loadMine() {
    if (!canTrade()) {
      state.mine = null;
      return Promise.resolve(null);
    }
    return api('GET', '/api/market/me').then(function (result) {
      state.mine = result.status === 200 ? result.body : null;
      return state.mine;
    });
  }

  function config() {
    return (state.mine && state.mine.config) || null;
  }

  function start() {
    each('.langs button', function (button) {
      button.addEventListener('click', function () {
        applyLocale(button.getAttribute('data-locale'));
        route();
      });
    });
    each('[data-tab]', function (button) {
      button.addEventListener('click', function () {
        setMessage(null);
        go(button.getAttribute('data-tab'));
      });
    });
    window.addEventListener('hashchange', route);
    window.setInterval(tickClocks, 1000);
    applyLocale(initialLocale());
    api('GET', '/api/auth/me').then(function (result) {
      if (result.status !== 200) {
        window.location.assign(LOGIN);
        return null;
      }
      state.auth = result.body;
      // 2단계 인증을 켠 계정이 아직 코드를 넣지 않았으면 계정 페이지에서 마저 한다
      if (state.auth.level !== 'mfa' && state.auth.mfa) {
        window.location.assign(LOGIN);
        return null;
      }
      return Promise.all([
        loadMine(),
        api('GET', '/api/pay/packs').then(function (r) { state.packs = r.status === 200 ? r.body : null; })
      ]).then(route);
    });
  }

  // 다른 파일(browse·bid·sell·mine)이 화면 처리기를 등록한 뒤 시작한다. 스크립트는 body 끝의
  // 동기 스크립트라 DOMContentLoaded 전에 모두 실행된다
  document.addEventListener('DOMContentLoaded', start);

  return {
    state: state, text: text, el: el, fill: fill, each: each, api: api, show: show, go: go,
    setMessage: setMessage, showError: showError, units: units, unitsText: unitsText, money: money,
    when: when, left: left, clock: clock, parseTime: parseTime, itemName: itemName,
    categoryText: categoryText, later: later, canTrade: canTrade, loadMine: loadMine, config: config,
    testUnits: testUnits
  };
}());
