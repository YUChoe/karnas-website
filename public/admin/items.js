/*
 * 관리 화면: 아이템 정의 에디터(content-editor 단계 1, R1·R6·R8). admin.js 의 Admin 을 쓴다.
 *
 * 왼쪽 목록(검색·분류·칸·상태 거르기, 새로 만들기, 콘텐츠 내보내기), 오른쪽 상세. 상세의 작은 탭은
 * 정의(items-form.js) · 참조 · 이력 · 지급(items-grant.js) 이다. 저장·검사·판정은 모두 서버가 한다.
 * 이 파일: 목록, 상세 틀, 참조, 이력·되돌리기.
 */

'use strict';

var ItemsUI = (function () {
  var A = Admin;
  var t = A.text;
  var state = { rows: [], meta: {}, detail: null, pane: 'basic', slots: [] };

  function button(label, handler, cls) {
    return A.el('button', { class: 'button' + (cls ? ' ' + cls : ''), type: 'button', text: label, onclick: handler });
  }

  function short(commit) {
    return commit ? String(commit).slice(0, 10) : '-';
  }

  /* 목록 ----------------------------------------------------------------- */

  function options(select, values, anyKey, current) {
    select.textContent = '';
    select.appendChild(A.el('option', { value: '', text: t(anyKey) }));
    values.forEach(function (value) {
      var option = A.el('option', { value: value, text: value });
      if (value === current) {
        option.selected = true;
      }
      select.appendChild(option);
    });
  }

  function query() {
    var form = document.querySelector('[data-form="items-filter"]');
    return ['q', 'class', 'slot', 'status'].filter(function (name) {
      return form.elements[name].value;
    }).map(function (name) {
      return name + '=' + encodeURIComponent(form.elements[name].value.trim());
    }).join('&');
  }

  function statusText(row) {
    var parts = [t(row.status === 'hidden' ? 'items.hidden' : 'items.active')];
    if (row.required) {
      parts.push(t('items.required'));
    }
    return parts.join(' · ');
  }

  function loadList() {
    return A.api('GET', '/api/admin/items?' + query()).then(function (result) {
      if (result.status !== 200) {
        A.report(result);
        return;
      }
      var body = result.body;
      state.rows = body.rows;
      state.meta = body;
      var form = document.querySelector('[data-form="items-filter"]');
      if (!form.elements['class'].options.length) {
        options(form.elements['class'], body.classes, 'items.any_class', '');
        options(form.elements.status, body.statuses, 'items.any_status', '');
      }
      var slots = {};
      body.rows.forEach(function (row) { if (row.slot) { slots[row.slot] = true; } });
      if (!form.elements.slot.options.length) {
        state.slots = Object.keys(slots).sort();
        options(form.elements.slot, state.slots, 'items.any_slot', '');
      }
      var rows = body.rows.map(function (row) {
        return {
          id: row.template_id, ko: row.name_ko, en: row.name_en, class: row['class'], slot: row.slot || '',
          weight: row.weight, price: row.buy_price === null ? '' : row.buy_price + '/' + row.sell_price,
          icon: row.icon || '', objects: row.objects, status: statusText(row)
        };
      });
      A.fill('[data-items-list]', A.el('div', {}, [
        A.el('p', { class: 'note', text: t('items.count', { n: rows.length, total: body.total }) }),
        A.table(rows, ['id', 'ko', 'en', 'class', 'slot', 'weight', 'price', 'icon', 'objects', 'status'],
          function (row) { A.message('', false); open(row.id); })
      ]));
    });
  }

  /* 상세 틀 --------------------------------------------------------------- */

  var PANES = ['basic', 'refs', 'history', 'grant'];

  function paneTabs() {
    return A.el('div', { class: 'actions pane-tabs' }, PANES.filter(function (name) {
      return state.detail.template_id || name === 'basic';
    }).map(function (name) {
      var b = button(t('items.tab_' + name), function () { showPane(name); });
      b.setAttribute('aria-pressed', name === state.pane ? 'true' : 'false');
      return b;
    }));
  }

  function showPane(name) {
    state.pane = name;
    var box = A.el('div', { class: 'item-pane' });
    var title = state.detail.template_id ? t('items.editing', { id: state.detail.template_id }) : t('items.creating');
    var node = A.fill('[data-items-detail]', A.el('div', {}, [A.el('h2', { text: title }), paneTabs(), box]));
    node.hidden = false;
    if (name === 'basic') {
      ItemsForm.render(box, state.detail);
    } else if (name === 'refs') {
      renderRefs(box, state.detail.references || {});
    } else if (name === 'history') {
      loadHistory(box);
    } else {
      ItemsGrant.render(box, state.detail);
    }
  }

  function open(tid, pane) {
    return A.api('GET', '/api/admin/items/' + encodeURIComponent(tid)).then(function (result) {
      if (result.status !== 200) {
        A.report(result);
        return;
      }
      state.detail = result.body;
      showPane(pane || 'basic');
    });
  }

  function openNew(doc, copiedFrom) {
    state.detail = { template_id: null, doc: doc, base: null, price: null, copied_from: copiedFrom || null };
    showPane('basic');
  }

  function startNew() {
    var cls = document.querySelector('[data-items-new-class]').value || 'misc';
    A.api('GET', '/api/admin/items/_starter?class=' + encodeURIComponent(cls)).then(function (result) {
      if (result.status === 200) {
        openNew(result.body.doc, null);
      } else {
        A.report(result);
      }
    });
  }

  /* 참조 ----------------------------------------------------------------- */

  function renderRefs(box, refs) {
    var objects = Object.keys(refs.objects || {}).map(function (where) {
      return { location_type: where, count: refs.objects[where] };
    });
    box.appendChild(A.el('p', { class: 'note', text: t('items.refs_blocking', { n: refs.blocking || 0 }) }));
    box.appendChild(A.el('h3', { text: t('items.refs_content') }));
    box.appendChild(A.table(refs.content || [], ['where', 'field', 'count']));
    box.appendChild(A.el('h3', { text: t('items.refs_db') }));
    box.appendChild(A.table(refs.db || [], ['where', 'field', 'id', 'name', 'count']));
    box.appendChild(A.el('h3', { text: t('items.refs_objects') }));
    box.appendChild(A.table(objects, ['location_type', 'count']));
  }

  /* 이력 ----------------------------------------------------------------- */

  function askReason() {
    var value = window.prompt(t('items.f_reason'));
    return value && value.trim() ? value.trim() : null;
  }

  function showDiff(box, tid, commit) {
    A.api('GET', '/api/admin/items/' + encodeURIComponent(tid) + '/history/' + commit).then(function (result) {
      if (result.status !== 200) {
        A.report(result);
        return;
      }
      var nodes = [A.el('h3', { text: t('items.diff_title', { commit: short(commit) }) })];
      if (!result.body.exists) {
        nodes.push(A.el('p', { class: 'note', text: t('items.diff_gone') }));
      }
      nodes.push(A.table(result.body.diff, ['field', 'before', 'after']));
      A.fill('[data-items-diff]', A.el('div', { class: 'box' }, nodes));
    });
  }

  function revert(tid, commit) {
    if (!window.confirm(t('items.confirm_revert', { commit: short(commit) }))) {
      return;
    }
    var reason = askReason();
    if (!reason) {
      return;
    }
    A.api('POST', '/api/admin/items/' + encodeURIComponent(tid) + '/revert',
      { commit: commit, base: state.detail.base, reason: reason }).then(function (result) {
      if (ItemsForm.reportSave(result)) {
        loadList();
        open(tid, 'history');
      }
    });
  }

  function loadHistory(box) {
    var tid = state.detail.template_id;
    A.api('GET', '/api/admin/items/' + encodeURIComponent(tid) + '/history').then(function (result) {
      if (result.status !== 200) {
        A.report(result);
        return;
      }
      if (!result.body.git) {
        box.appendChild(A.el('p', { class: 'note', text: t('items.history_none') }));
        return;
      }
      var list = A.el('div', { class: 'table-wrap' });
      var table = A.el('table', {}, [A.el('thead', {}, [A.el('tr', {}, ['commit', 'date', 'author', 'subject', '']
        .map(function (c) { return A.el('th', { text: c }); }))])]);
      var tbody = A.el('tbody');
      result.body.revisions.forEach(function (rev, index) {
        var actions = A.el('td', {}, [button(t('items.view'), function () { showDiff(box, tid, rev.commit); })]);
        if (index > 0) {
          actions.appendChild(button(t('items.revert'), function () { revert(tid, rev.commit); }));
        }
        tbody.appendChild(A.el('tr', {}, [A.el('td', { text: short(rev.commit) }), A.el('td', { text: rev.date }),
          A.el('td', { text: rev.author }), A.el('td', { text: rev.subject }), actions]));
      });
      table.appendChild(tbody);
      list.appendChild(table);
      box.appendChild(list);
      box.appendChild(A.el('div', { 'data-items-diff': '' }));
    });
  }

  /* 시작 ----------------------------------------------------------------- */

  function start() {
    document.querySelector('[data-form="items-filter"]').addEventListener('submit', function (event) {
      event.preventDefault();
      loadList();
    });
    document.querySelector('[data-items-new]').addEventListener('click', startNew);
    A.onTab('items', loadList);
  }

  document.addEventListener('DOMContentLoaded', start);

  return {
    state: state, open: open, openNew: openNew, loadList: loadList, button: button, short: short,
    askReason: askReason
  };
}());
