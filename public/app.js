/*
 * 랜딩 사이트 스크립트. 빌드 도구를 쓰지 않는 바닐라 JavaScript 다.
 *
 * 문구는 영어와 한국어를 모두 담는다. 게임 클라이언트가 두 언어를 지원하므로
 * 랜딩만 영어로 두면 한국어 사용자가 소개조차 읽지 못한다.
 *
 * 계정 생성은 여기에 없다. Godot 클라이언트가 게임 채널의 `register` 로 직접
 * 만든다. 이 페이지는 소개와 위 막대의 로그인 입구만 둔다.
 * 로그인 자체는 계정 페이지(/account/?next=/)가 하고 끝나면 여기로 돌려보낸다.
 */

'use strict';

/** 지원 언어. 첫 항목이 기본이다. */
var LOCALES = ['en', 'ko'];

/** 언어 선택을 기억하는 키 */
var STORAGE_KEY = 'karnas.locale';

/**
 * 게임 목록 페이지 주소. 상단 '← noizze games' 링크가 쓴다.
 *
 * 목록 페이지 주소가 바뀌면 여기만 바꾼다.
 */
var GAMES_HOME = 'https://games.noizze.net/';

var TEXT = window.LANDING_TEXT || {};
var locale = LOCALES[0];

/**
 * 키의 문구. text.js 에 없는 키는 null 이다.
 *
 * 브라우저 캐시 때문에 index.html 과 text.js 의 판이 어긋날 수 있다. 그때 키
 * 이름을 화면에 내지 않고 index.html 의 기본 문구를 그대로 둔다.
 */
function text(key) {
  var entry = TEXT[key];
  if (!entry) {
    return null;
  }
  return entry[locale] || entry[LOCALES[0]] || null;
}

/** 문구가 있을 때만 바꾼다. 없으면 지금 값(index.html 기본 문구)을 둔다. */
function setText(node, key) {
  var value = text(key);
  if (value !== null) {
    node.textContent = value;
  }
}

function setAttr(node, name, key) {
  var value = text(key);
  if (value !== null) {
    node.setAttribute(name, value);
  }
}

/** 저장된 선택 → 브라우저 언어 → 기본값 순으로 고른다. */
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
    // 저장이 막힌 브라우저에서도 전환 자체는 동작해야 한다
  }

  each('[data-i18n]', function (node) {
    setText(node, node.getAttribute('data-i18n'));
  });
  each('[data-i18n-alt]', function (node) {
    setAttr(node, 'alt', node.getAttribute('data-i18n-alt'));
  });
  each('[data-i18n-content]', function (node) {
    setAttr(node, 'content', node.getAttribute('data-i18n-content'));
  });
  each('.langs button', function (button) {
    button.setAttribute(
      'aria-pressed',
      button.getAttribute('data-locale') === locale ? 'true' : 'false'
    );
  });

  applyImages();
  document.title = text('hero.title') || document.title;

  var select = document.getElementById('preferredLocale');
  if (select && !select.dataset.touched) {
    select.value = locale;
  }
}

function each(selector, visit) {
  var nodes = document.querySelectorAll(selector);
  for (var i = 0; i < nodes.length; i += 1) {
    visit(nodes[i]);
  }
}

/**
 * 게임 화면 캡처를 언어에 맞춘다. 캡처는 언어별로 따로 찍었다(게임 UI 언어와 캐릭터
 * 이름이 다르다). index.html 의 src 는 영어판, data-src-ko 는 한국어판이다.
 */
function applyImages() {
  each('img[data-src-ko]', function (image) {
    if (!image.dataset.srcEn) {
      image.dataset.srcEn = image.getAttribute('src');
    }
    var next = locale === 'ko' ? image.dataset.srcKo : image.dataset.srcEn;
    if (image.getAttribute('src') !== next) {
      image.setAttribute('src', next);
    }
  });
}

/* 게임 화면 크게 보기 ------------------------------------------------- */

/** 확대할 게임 화면. 묶음(대표 화면, 특징 목록) 안에서만 좌우로 넘긴다. */
var ZOOM_GROUPS = ['.key-art img', '.features img'];

var zoom = { box: null, image: null, caption: null, group: [], index: 0, opener: null };

function buildZoom() {
  var box = document.createElement('div');
  box.className = 'lightbox';
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure>'
    + '<button type="button" class="lb-close">×</button>'
    + '<button type="button" class="lb-prev">‹</button>'
    + '<button type="button" class="lb-next">›</button>';
  document.body.appendChild(box);

  zoom.box = box;
  zoom.image = box.querySelector('img');
  zoom.caption = box.querySelector('figcaption');

  // 버튼이 아닌 곳(어두운 바탕, 그림)을 누르면 닫는다. 그림 상자는 화면에 맞춰 커서 여백도 그림 요소다
  box.addEventListener('click', function (event) {
    if (event.target.tagName !== 'BUTTON') {
      closeZoom();
    }
  });
  box.querySelector('.lb-close').addEventListener('click', closeZoom);
  box.querySelector('.lb-prev').addEventListener('click', function () { stepZoom(-1); });
  box.querySelector('.lb-next').addEventListener('click', function () { stepZoom(1); });
  box.addEventListener('keydown', zoomKey);
}

function showZoom() {
  var source = zoom.group[zoom.index];
  zoom.image.src = source.getAttribute('src');
  zoom.image.alt = source.alt;
  zoom.caption.textContent = source.alt;
}

function openZoom(group, index) {
  zoom.group = group;
  zoom.index = index;
  zoom.opener = group[index];
  zoom.box.setAttribute('aria-label', text('lb.dialog') || 'Enlarged game screen');
  [['.lb-close', 'lb.close', 'Close'], ['.lb-prev', 'lb.prev', 'Previous image'],
    ['.lb-next', 'lb.next', 'Next image']].forEach(function (item) {
    zoom.box.querySelector(item[0]).setAttribute('aria-label', text(item[1]) || item[2]);
  });
  zoom.box.classList.toggle('lb-single', group.length < 2);
  showZoom();
  zoom.box.hidden = false;
  document.documentElement.classList.add('lb-open');
  zoom.box.querySelector('.lb-close').focus();
}

function closeZoom() {
  zoom.box.hidden = true;
  document.documentElement.classList.remove('lb-open');
  if (zoom.opener) {
    zoom.opener.focus();
  }
}

function stepZoom(delta) {
  var count = zoom.group.length;
  if (count < 2) {
    return;
  }
  zoom.index = (zoom.index + delta + count) % count;
  zoom.opener = zoom.group[zoom.index];
  showZoom();
}

/** Esc 닫기, 좌우 화살표 넘기기, Tab 은 대화 상자 안의 버튼 사이에서만 돈다. */
function zoomKey(event) {
  if (event.key === 'Escape') {
    closeZoom();
  } else if (event.key === 'ArrowLeft') {
    stepZoom(-1);
  } else if (event.key === 'ArrowRight') {
    stepZoom(1);
  } else if (event.key === 'Tab') {
    var buttons = Array.prototype.filter.call(
      zoom.box.querySelectorAll('button'),
      function (button) { return button.offsetParent !== null; }
    );
    var at = buttons.indexOf(document.activeElement);
    var next = (at + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length;
    buttons[next].focus();
  } else {
    return;
  }
  event.preventDefault();
}

function initZoom() {
  buildZoom();
  ZOOM_GROUPS.forEach(function (selector) {
    var group = Array.prototype.slice.call(document.querySelectorAll(selector));
    group.forEach(function (image, index) {
      image.tabIndex = 0;
      image.setAttribute('role', 'button');
      image.setAttribute('aria-haspopup', 'dialog');
      image.addEventListener('click', function () { openZoom(group, index); });
      image.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openZoom(group, index);
        }
      });
    });
  });
}

/* 위 막대의 로그인 상태 ------------------------------------------------- */

/**
 * 계정 페이지와 같은 웹 서비스 API 를 부른다. 세션은 HttpOnly 쿠키라 스크립트가
 * 만지지 않고, 상태를 바꾸는 요청에는 서버가 요구하는 X-Karnas-Request 헤더를
 * 붙인다(CSRF 방어).
 */
function api(method, path) {
  var options = {
    method: method,
    credentials: 'same-origin',
    headers: { 'Accept': 'application/json' }
  };
  if (method !== 'GET') {
    options.headers['Content-Type'] = 'application/json';
    options.headers['X-Karnas-Request'] = '1';
    options.body = '{}';
  }
  return fetch(path, options).then(function (response) {
    return response.json().catch(function () {
      return {};
    }).then(function (data) {
      return { status: response.status, body: data };
    });
  }, function () {
    return { status: 0, body: {} };
  });
}

/**
 * me 가 null 이면 로그아웃 상태로 그린다.
 *
 * 2단계 인증을 켰는데 아직 코드를 넣지 않은 세션(level 'password')도 로그인
 * 전으로 본다. '로그인'을 누르면 계정 페이지가 코드 입력부터 이어 간다.
 */
function renderSession(me) {
  var signedIn = !!me && (me.level === 'mfa' || !me.mfa);
  document.querySelector('[data-session="out"]').hidden = signedIn;
  document.querySelector('[data-session="in"]').hidden = !signedIn;
  document.querySelector('[data-session-name]').textContent =
    signedIn ? (me.display_name || me.username) : '';
}

function loadSession() {
  api('GET', '/api/auth/me').then(function (result) {
    renderSession(result.status === 200 ? result.body : null);
  });
}

function logout(button) {
  button.disabled = true;
  api('POST', '/api/auth/logout').then(function () {
    button.disabled = false;
    loadSession();
  });
}

function start() {
  each('.langs button', function (button) {
    button.addEventListener('click', function () {
      applyLocale(button.getAttribute('data-locale'));
    });
  });

  each('[data-games-home]', function (link) {
    link.href = GAMES_HOME;
  });

  each('[data-logout]', function (button) {
    button.addEventListener('click', function () {
      logout(button);
    });
  });

  applyLocale(initialLocale());
  initZoom();
  loadSession();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start);
} else {
  start();
}
