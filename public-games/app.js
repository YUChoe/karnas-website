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

function text(key) {
  var entry = TEXT[key];
  if (!entry) {
    return key;
  }
  return entry[locale] || entry[LOCALES[0]];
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
    node.textContent = text(node.getAttribute('data-i18n'));
  });
  each('[data-i18n-content]', function (node) {
    node.setAttribute('content', text(node.getAttribute('data-i18n-content')));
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
