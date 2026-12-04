/*
 * 관리 화면: 월드 리소스 10종의 표(필터·정렬·페이지)와 폼(생성·수정·삭제).
 *
 * 폼은 행의 컬럼으로 입력란을 만든다. JSON 값(객체·배열, JSON 처럼 보이는 문자열)은
 * 보내기 전에 구문을 검사한다. 기본키는 Godot 패널의 admin_resources.gd 규칙을 따른다:
 * 서버가 id 를 만드는 리소스는 생성 때 기본키를 받지 않고, 사람이 정하는 기본키는 생성
 * 때만 쓴다. 삭제는 확인 창을 거치고, 참조가 있으면 REFERENCED 와 참조 목록을 보인다.
 */

'use strict';

(function () {
  var A = Admin;
  var t = A.text;
  var defs = {};
  var page = 1;
  var total = 0;
  var pageSize = 50;
  var lastRows = [];

  function form() {
    return document.querySelector('[data-form="query"]');
  }

  function resourceName() {
    return form().elements.resource.value;
  }

  function loadDefs() {
    if (Object.keys(defs).length) {
      return Promise.resolve();
    }
    return A.api('GET', '/api/admin/world/resources').then(function (result) {
      var select = document.querySelector('[data-resources]');
      (result.body.resources || []).forEach(function (def) {
        defs[def.name] = def;
        select.appendChild(A.el('option', { value: def.name, text: def.name }));
      });
    });
  }

  function query() {
    var f = form();
    var params = ['page=' + page, 'page_size=' + pageSize];
    var filter = f.elements.filter.value.trim();
    if (filter) {
      try {
        JSON.parse(filter);
      } catch (error) {
        A.message(t('world.bad_json', { column: 'filter' }), true);
        return Promise.resolve();
      }
      params.push('filter=' + encodeURIComponent(filter));
    }
    if (f.elements.sort.value.trim()) {
      params.push('sort=' + encodeURIComponent(f.elements.sort.value.trim()));
      params.push('order=' + f.elements.order.value);
    }
    return A.api('GET', '/api/admin/world/' + resourceName() + '?' + params.join('&')).then(function (result) {
      if (result.status !== 200) {
        A.report(result);
        return;
      }
      total = result.body.total;
      lastRows = result.body.rows;
      document.querySelector('[data-page-label]').textContent =
        t('world.page', { page: page, pages: Math.max(1, Math.ceil(total / pageSize)), total: total });
      A.fill('[data-world-table]', A.table(lastRows, null, function (row) { openRow(row); }));
    });
  }

  function keyPath(def, row) {
    if (def.primary_key.length === 1) {
      return '/' + encodeURIComponent(String(row[def.primary_key[0]]));
    }
    var key = {};
    def.primary_key.forEach(function (column) { key[column] = row[column]; });
    return '/-?key=' + encodeURIComponent(JSON.stringify(key));
  }

  function openRow(row) {
    var def = defs[resourceName()];
    A.api('GET', '/api/admin/world/' + def.name + keyPath(def, row)).then(function (result) {
      if (result.status === 200) {
        renderForm(def, result.body.row, false);
      } else {
        A.report(result);
      }
    });
  }

  function writable(def, column, creating) {
    if (def.hidden.indexOf(column) !== -1) {
      return false;
    }
    if (def.primary_key.indexOf(column) !== -1) {
      return creating && !def.generates_id;
    }
    return def.readonly.indexOf(column) === -1;
  }

  function looksJson(value) {
    var v = value.trim();
    return (v[0] === '{' && v[v.length - 1] === '}') || (v[0] === '[' && v[v.length - 1] === ']');
  }

  function renderForm(def, row, creating) {
    var columns = Object.keys(row);
    if (creating && !columns.length) {
      columns = Object.keys(lastRows[0] || {});
      def.primary_key.forEach(function (k) {
        if (columns.indexOf(k) === -1) { columns.unshift(k); }
      });
    }
    var fields = columns.map(function (column) {
      var value = creating ? '' : row[column];
      var isObject = value !== null && typeof value === 'object';
      var input = A.el(String(value).length > 60 || isObject ? 'textarea' : 'input', {
        name: column, 'data-kind': isObject ? 'json' : typeof value
      });
      input.value = A.cellText(value);
      if (!writable(def, column, creating)) {
        input.setAttribute('readonly', 'readonly');
      }
      return A.el('label', {}, [A.el('span', { text: column }), input]);
    });
    var formNode = A.el('form', { class: 'box' }, [
      A.el('h2', { text: (creating ? t('world.new') : t('world.edit')) + ' · ' + def.name })
    ].concat(fields).concat([A.el('div', { class: 'actions' }, [
      A.el('button', { class: 'button primary', type: 'submit', text: t('world.save') }),
      creating ? A.el('span') : A.el('button', { class: 'button danger', type: 'button', text: t('world.delete'),
        onclick: function () { remove(def, row); } })
    ]), A.el('div', { 'data-references': '' })]));
    formNode.addEventListener('submit', function (event) {
      event.preventDefault();
      save(def, row, creating, formNode);
    });
    var target = A.fill('[data-world-form]', formNode);
    target.hidden = false;
    target.scrollIntoView({ block: 'start' });
  }

  function collect(def, row, creating, formNode) {
    var values = {};
    var bad = null;
    A.each('input, textarea', function (input) {
      var column = input.name;
      if (!column || input.hasAttribute('readonly')) {
        return;
      }
      var raw = input.value;
      var before = creating ? '' : A.cellText(row[column]);
      if (!creating && raw === before) {
        return;
      }
      if (creating && raw === '') {
        return;
      }
      var kind = input.getAttribute('data-kind');
      var value = raw;
      if (raw === '' && !creating) {
        value = null;
      } else if (kind === 'number' && raw.trim() !== '' && !isNaN(Number(raw))) {
        value = Number(raw);
      } else if (kind === 'boolean') {
        value = raw === 'true' || raw === '1';
      } else if (/^-?\d+$/.test(raw.trim()) && (creating || kind === 'object')) {
        value = Number(raw);
      }
      if (typeof value === 'string' && looksJson(value)) {
        try {
          JSON.parse(value);
        } catch (error) {
          bad = column;
        }
        if (kind === 'json') {
          value = JSON.parse(value);
        }
      }
      values[column] = value;
    }, formNode);
    return { values: values, bad: bad };
  }

  function save(def, row, creating, formNode) {
    var collected = collect(def, row, creating, formNode);
    if (collected.bad) {
      A.message(t('world.bad_json', { column: collected.bad }), true);
      return;
    }
    if (!Object.keys(collected.values).length) {
      A.message(t('world.no_change'), true);
      return;
    }
    var path = '/api/admin/world/' + def.name + (creating ? '' : keyPath(def, row));
    A.api(creating ? 'POST' : 'PATCH', path, { values: collected.values }).then(function (result) {
      if (A.report(result, 'world.saved')) {
        renderForm(def, result.body.row, false);
        query();
      }
    });
  }

  function remove(def, row) {
    if (!window.confirm(t('world.delete_confirm', { name: def.name }))) {
      return;
    }
    A.api('DELETE', '/api/admin/world/' + def.name + keyPath(def, row)).then(function (result) {
      if (A.report(result, 'world.deleted')) {
        document.querySelector('[data-world-form]').hidden = true;
        query();
        return;
      }
      var refs = result.body.error && result.body.error.references;
      if (refs) {
        A.fill('[data-references]', A.table(refs.map(function (r) {
          return { resource: r.resource, columns: r.columns.join(','), count: r.count, samples: r.samples };
        })));
      }
    });
  }

  form().addEventListener('submit', function (event) {
    event.preventDefault();
    page = 1;
    query();
  });
  form().elements.resource.addEventListener('change', function () {
    page = 1;
    document.querySelector('[data-world-form]').hidden = true;
    query();
  });
  A.each('[data-page]', function (button) {
    button.addEventListener('click', function () {
      var next = page + Number(button.getAttribute('data-page'));
      if (next >= 1 && (next - 1) * pageSize < total) {
        page = next;
        query();
      }
    });
  });
  document.querySelector('[data-new-row]').addEventListener('click', function () {
    renderForm(defs[resourceName()], {}, true);
  });
  A.onTab('world', function () { loadDefs().then(query); });
}());
