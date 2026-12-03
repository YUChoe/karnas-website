/*
 * 게임 목록 페이지 스크립트. 언어 전환만 한다.
 *
 * 카르나스 랜딩(public/app.js)의 언어 선택 규칙을 그대로 따른다. 저장된 선택 →
 * 브라우저 언어 → 영어 순이다. 두 사이트는 도메인이 달라 저장소를 나누어 쓴다.
 */

'use strict';

/** 지원 언어. 첫 항목이 기본이다. */
var LOCALES = ['en', 'ko'];

/** 언어 선택을 기억하는 키 */
var STORAGE_KEY = 'noizze.locale';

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

function each(selector, visit) {
  var nodes = document.querySelectorAll(selector);
  for (var i = 0; i < nodes.length; i += 1) {
    visit(nodes[i]);
  }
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
  each('[data-i18n-content]', function (node) {
    setAttr(node, 'content', node.getAttribute('data-i18n-content'));
  });
  each('.langs button', function (button) {
    button.setAttribute(
      'aria-pressed',
      button.getAttribute('data-locale') === locale ? 'true' : 'false'
    );
  });
}

function start() {
  each('.langs button', function (button) {
    button.addEventListener('click', function () {
      applyLocale(button.getAttribute('data-locale'));
    });
  });

  applyLocale(initialLocale());
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start);
} else {
  start();
}
