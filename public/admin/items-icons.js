/*
 * 관리 화면 아이템 탭: 아이콘 시트에서 번호 고르기(content-editor 단계 2, R4·E2.2).
 *
 * 서버가 관리자에게만 주는 시트(GET /api/admin/items/icon-sheet, Shikashi v2 512×867, 32px 칸)와 번호표
 * (GET /api/admin/items/icon-sheet/index)를 한 번 받아 둔다. 시트는 blob 주소 하나로 모든 칸이 같이 쓴다.
 * 번호는 클라이언트 IconSheet 와 같은 1~284 다.
 */

'use strict';

var ItemsIcons = (function () {
  var A = Admin;
  var t = A.text;
  var loaded = null;

  function load() {
    if (loaded) {
      return loaded;
    }
    var index = A.api('GET', '/api/admin/items/icon-sheet/index');
    var sheet = fetch('/api/admin/items/icon-sheet', { credentials: 'same-origin' }).then(function (response) {
      if (!response.ok) {
        throw new Error('icon sheet ' + response.status);
      }
      return response.blob();
    });
    loaded = Promise.all([index, sheet]).then(function (parts) {
      if (parts[0].status !== 200) {
        throw new Error('icon index ' + parts[0].status);
      }
      var byNumber = {};
      parts[0].body.groups.forEach(function (group) {
        group.icons.forEach(function (icon) {
          byNumber[icon[0]] = { n: icon[0], x: icon[1], y: icon[2], name: icon[3], group: group.name };
        });
      });
      return { index: parts[0].body, byNumber: byNumber, url: URL.createObjectURL(parts[1]) };
    });
    loaded.catch(function () { loaded = null; });
    return loaded;
  }

  function cell(data, icon, attrs) {
    var node = A.el('span', Object.assign({ class: 'icon-cell', title: icon ? icon.n + ' ' + icon.name : '' }, attrs || {}));
    if (icon) {
      node.style.backgroundImage = 'url(' + data.url + ')';
      node.style.backgroundPosition = (-icon.x) + 'px ' + (-icon.y) + 'px';
    }
    return node;
  }

  /* 번호 칸 옆의 지금 아이콘. 번호가 바뀌면 다시 부른다 */
  function swatch(target, number) {
    target.textContent = '';
    if (!number) {
      target.appendChild(A.el('span', { class: 'note', text: t('items.icon_none') }));
      return;
    }
    load().then(function (data) {
      var icon = data.byNumber[number];
      target.textContent = '';
      target.appendChild(cell(data, icon));
      target.appendChild(A.el('span', { class: 'note', text: icon ? icon.name + ' · ' + icon.group : t('items.icon_out') }));
    }).catch(function (error) {
      target.textContent = String(error.message || error);
    });
  }

  /* 시트 고르기 창을 target 안에 연다(이미 열렸으면 닫는다). onPick(number) */
  function toggle(target, current, onPick) {
    if (target.childNodes.length) {
      target.textContent = '';
      return;
    }
    target.appendChild(A.el('p', { class: 'note', text: t('items.icon_loading') }));
    load().then(function (data) {
      target.textContent = '';
      data.index.groups.forEach(function (group) {
        target.appendChild(A.el('h4', { text: group.name + ' (' + group.icons[0][0] + '–' +
          group.icons[group.icons.length - 1][0] + ')' }));
        target.appendChild(A.el('div', { class: 'icon-grid' }, group.icons.map(function (raw) {
          var icon = data.byNumber[raw[0]];
          var node = cell(data, icon, { role: 'button', tabindex: '0' });
          if (icon.n === current) {
            node.classList.add('on');
          }
          node.addEventListener('click', function () {
            target.textContent = '';
            onPick(icon.n);
          });
          return node;
        })));
      });
      target.appendChild(A.el('p', { class: 'note', text: data.index.attribution }));
    }).catch(function (error) {
      target.textContent = t('items.icon_failed') + ' ' + String(error.message || error);
    });
  }

  return { swatch: swatch, toggle: toggle };
}());
