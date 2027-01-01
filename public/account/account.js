/*
 * 계정 페이지(karnas.noizze.net/account/). 빌드 도구 없는 바닐라 JavaScript 다.
 *
 * 웹 서비스 API(/api/auth/*, /api/mfa/*, /api/account/password)를 부른다. 탈퇴는 leave.js 다. 세션은
 * HttpOnly 쿠키라 스크립트가 만지지 않는다. 상태를 바꾸는 요청에는 서버가 요구하는
 * X-Karnas-Request 헤더를 붙인다(CSRF 방어). 2단계 인증 QR 은 같은 폴더의
 * vendor/qrcode-1.4.4.js 로 canvas 에 그린다(CDN 을 쓰지 않는다).
 */

'use strict';

var LOCALES = ['en', 'ko'];
var STORAGE_KEY = 'karnas.locale';
var TEXT = window.ACCOUNT_TEXT || {};
var locale = LOCALES[0];
var me = null;
var message = null;

function text(key, params) {
  var entry = TEXT[key];
  var value = entry ? (entry[locale] || entry[LOCALES[0]]) : null;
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

function applyLocale(next) {
  locale = LOCALES.indexOf(next) === -1 ? LOCALES[0] : next;
  document.documentElement.lang = locale;
  try {
    window.localStorage.setItem(STORAGE_KEY, locale);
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
    button.setAttribute('aria-pressed', button.getAttribute('data-locale') === locale ? 'true' : 'false');
  });
  document.title = (text('title') || 'Account') + ' · ' + (locale === 'ko' ? '카르나스 연대기' : 'The Karnas Chronicles');
  if (me) {
    renderHome();
    window.AccountLeave.render();
  }
  renderMessage();
}

/* 서버 호출 --------------------------------------------------------------- */

function api(method, path, body) {
  var options = {
    method: method,
    credentials: 'same-origin',
    headers: { 'Accept': 'application/json' }
  };
  if (method !== 'GET') {
    options.headers['Content-Type'] = 'application/json';
    options.headers['X-Karnas-Request'] = '1';
    options.body = JSON.stringify(body || {});
  }
  return fetch(path, options).then(function (response) {
    return response.json().catch(function () {
      return {};
    }).then(function (data) {
      return { status: response.status, body: data };
    });
  }, function () {
    return { status: 0, body: { error: { code: 'NETWORK', message_key: 'web.error.network' } } };
  });
}

/* 화면 ------------------------------------------------------------------- */

function show(view) {
  each('[data-view]', function (section) {
    section.hidden = section.getAttribute('data-view') !== view;
  });
  if (view === 'wallet' && window.AccountWallet) {
    window.AccountWallet.open();
  }
  if (view === 'leave' || view === 'leaving') {
    window.AccountLeave.open(view);
  }
  var first = document.querySelector('[data-view="' + view + '"] input:not([hidden])');
  if (first && first.offsetParent !== null) {
    first.focus();
  }
}

function setMessage(key, params, isError) {
  message = key ? { key: key, params: params || {}, error: !!isError } : null;
  renderMessage();
}

function renderMessage() {
  var node = document.querySelector('[data-message]');
  if (!message) {
    node.hidden = true;
    return;
  }
  node.textContent = text(message.key, message.params) || text('web.error.unknown');
  node.className = message.error ? 'message error' : 'message';
  node.hidden = false;
}

function showError(result) {
  var error = (result.body && result.body.error) || {};
  if (error.code === 'SESSION_EXPIRED') {
    me = null;
    show('login');
  }
  if (error.code === 'PASSWORD_RULE' && error.rule) {
    setMessage(error.rule, error.params, true);
    return;
  }
  var params = {};
  if (error.retry_after) {
    params.minutes = Math.max(1, Math.ceil(error.retry_after / 60));
  }
  setMessage(text(error.message_key) ? error.message_key : 'web.error.unknown', params, true);
}

function flag(name) {
  var mfa = !!me.mfa;
  var resetup = !!me.mfa_resetup_required;
  var mustChange = !!me.must_change_password;
  switch (name) {
    case 'mfa': return mfa;
    case 'hold': return !!me.market_hold_until;
    case 'must_change': return mustChange;
    case 'resetup': return resetup;
    case 'no_mfa': return !mfa && !mustChange;
    case 'can_setup': return (!mfa || resetup) && !mustChange;
    case 'can_codes': return mfa && !resetup;
    default: return false;
  }
}

function renderHome() {
  document.querySelector('[data-name]').textContent = me.display_name || me.username;
  document.querySelector('[data-field="username"]').textContent = me.username;
  document.querySelector('[data-field="mfa"]').textContent = text(me.mfa ? 'home.mfa.on' : 'home.mfa.off');
  document.querySelector('[data-field="recovery_left"]').textContent = String(me.recovery_codes_left || 0);
  document.querySelector('[data-field="market_hold"]').textContent =
    me.market_hold_until ? new Date(me.market_hold_until).toLocaleString(locale) : '';
  each('[data-if]', function (node) {
    node.hidden = !flag(node.getAttribute('data-if'));
  });
}

/* 관리 화면·경매장·랜딩에서 넘어온 경우(?next=/admin/, ?next=/market/, ?next=/) 2단계 확인 뒤
 * 돌려보낸다. 다른 주소는 받지 않는다(열린 리다이렉트 방지). 복구 코드를 보여 줄 때는 돌려보내지 않고,
 * 코드 화면의 'I have saved them'(loadMe) 에서 돌려보낸다 */
var NEXT_TARGETS = ['/admin/', '/market/', '/'];

function nextTarget() {
  var next = new URLSearchParams(window.location.search).get('next');
  return NEXT_TARGETS.indexOf(next) !== -1 ? next : null;
}

function loadMe(view, stay) {
  return api('GET', '/api/auth/me').then(function (result) {
    if (result.status !== 200) {
      me = null;
      show('login');
      return;
    }
    me = result.body;
    renderHome();
    if (me.level === 'password' && me.mfa) {
      show('mfa');
    } else if (me.leaving_due_at) {
      // 탈퇴를 신청한 계정은 취소와 로그아웃만 된다
      show('leaving');
    } else if (me.must_change_password) {
      show('password');
    } else if (nextTarget() && !stay && (me.level === 'mfa' || (nextTarget() !== '/admin/' && !me.mfa))) {
      // 2단계 인증이 꺼진 계정은 관리 화면 말고는 그대로 돌려보낸다. 경매장 둘러보기·랜딩은 되고,
      // 사고팔기는 경매장 화면이 계정으로 안내한다
      window.location.assign(nextTarget());
    } else {
      show(view || 'home');
    }
  });
}

/* 게임의 "웹에서 충전" 버튼과 결제 뒤 돌아오는 주소는 #wallet, 탈퇴 화면을 바로 여는 주소는 #leave 다 */
function landingView() {
  if (window.location.hash === '#leave') {
    return 'leave';
  }
  return window.location.hash.indexOf('#wallet') === 0 ? 'wallet' : 'home';
}

function afterStep(next) {
  if (next === 'mfa') {
    show('mfa');
    return;
  }
  loadMe(next === 'change_password' ? 'password' : landingView());
}

function drawQr(uri) {
  var canvas = document.querySelector('[data-qr]');
  var qr = window.qrcode(0, 'M');
  qr.addData(uri);
  qr.make();
  var cell = 5;
  var margin = cell * 4;
  var size = qr.getModuleCount() * cell + margin * 2;
  canvas.width = size;
  canvas.height = size;
  var context = canvas.getContext('2d');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, size, size);
  context.translate(margin, margin);
  qr.renderTo2dContext(context, cell);
}

function showCodes(codes) {
  var list = document.querySelector('[data-codes]');
  list.textContent = '';
  codes.forEach(function (code) {
    var item = document.createElement('li');
    item.textContent = code;
    list.appendChild(item);
  });
  show('codes');
}

/* 폼과 버튼 --------------------------------------------------------------- */

function values(form) {
  var out = {};
  each('input', function (input) {
    if (!input.closest('[hidden]')) {
      out[input.name] = input.value;
    }
  }, form);
  return out;
}

function clear(form) {
  each('input[type="password"], input[inputmode="numeric"], input[name="recovery_code"]', function (input) {
    input.value = '';
  }, form);
}

var FORMS = {
  login: function (data) {
    return api('POST', '/api/auth/login', { username: data.username, password: data.password })
      .then(function (result) {
        return result.status === 200 ? afterStep(result.body.next) : showError(result);
      });
  },
  mfa: function (data, form) {
    var body = form.getAttribute('data-mode') === 'recovery'
      ? { recovery_code: data.recovery_code } : { code: data.code };
    return api('POST', '/api/auth/mfa', body).then(function (result) {
      return result.status === 200 ? afterStep(result.body.next) : showError(result);
    });
  },
  activate: function (data) {
    return api('POST', '/api/mfa/activate', { code: data.code }).then(function (result) {
      if (result.status !== 200) {
        return showError(result);
      }
      return loadMe('home', true).then(function () {
        showCodes(result.body.recovery_codes);
      });
    });
  },
  codes: function (data) {
    return api('POST', '/api/mfa/recovery-codes', { code: data.code }).then(function (result) {
      if (result.status !== 200) {
        return showError(result);
      }
      return loadMe('home', true).then(function () {
        showCodes(result.body.recovery_codes);
      });
    });
  },
  password: function (data) {
    if (data['new'] !== data.confirm) {
      setMessage('password.mismatch', {}, true);
      return null;
    }
    var body = { current: data.current, 'new': data['new'] };
    if (me && me.mfa) {
      body.code = data.code;
    }
    return api('POST', '/api/account/password', body).then(function (result) {
      if (result.status !== 200) {
        return showError(result);
      }
      setMessage('password.done');
      return loadMe('home');
    });
  },
  disable: function (data) {
    return api('POST', '/api/mfa/disable', { password: data.password, code: data.code })
      .then(function (result) {
        if (result.status !== 200) {
          return showError(result);
        }
        setMessage('disable.done');
        return loadMe('home');
      });
  },
  leave: function (data, form) {
    return window.AccountLeave.request(data, form);
  }
};

var ACTIONS = {
  home: function () {
    setMessage(null);
    loadMe('home');
  },
  password: function () {
    setMessage(null);
    show('password');
  },
  disable: function () {
    setMessage(null);
    show('disable');
  },
  codes: function () {
    setMessage(null);
    show('codes-confirm');
  },
  leave: function () {
    setMessage(null);
    show('leave');
  },
  'leave-cancel': function (button) {
    window.AccountLeave.cancel(button);
  },
  setup: function () {
    setMessage(null);
    api('POST', '/api/mfa/setup').then(function (result) {
      if (result.status !== 200) {
        return showError(result);
      }
      document.querySelector('[data-secret]').textContent = result.body.secret.replace(/(.{4})/g, '$1 ').trim();
      drawQr(result.body.uri);
      show('setup');
    });
  },
  logout: function () {
    api('POST', '/api/auth/logout').then(function () {
      me = null;
      setMessage(null);
      show('login');
    });
  },
  'logout-all': function () {
    api('POST', '/api/auth/logout-all').then(function () {
      me = null;
      setMessage(null);
      show('login');
    });
  },
  'toggle-recovery': function (button) {
    var form = button.closest('form');
    var recovery = form.getAttribute('data-mode') !== 'recovery';
    form.setAttribute('data-mode', recovery ? 'recovery' : 'code');
    form.querySelector('[data-when="code"]').hidden = recovery;
    form.querySelector('[data-when="recovery"]').hidden = !recovery;
    button.setAttribute('data-i18n', recovery ? 'mfa.use_code' : 'mfa.use_recovery');
    button.textContent = text(button.getAttribute('data-i18n'));
  }
};

function start() {
  each('.langs button', function (button) {
    button.addEventListener('click', function () {
      applyLocale(button.getAttribute('data-locale'));
    });
  });
  each('form[data-form]', function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var submit = form.querySelector('button[type="submit"]');
      submit.disabled = true;
      setMessage(null);
      Promise.resolve(FORMS[form.getAttribute('data-form')](values(form), form)).then(function () {
        submit.disabled = false;
        clear(form);
      });
    });
  });
  each('[data-action]', function (button) {
    button.addEventListener('click', function () {
      ACTIONS[button.getAttribute('data-action')](button);
    });
  });
  applyLocale(initialLocale());
  loadMe(landingView());
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start);
} else {
  start();
}
