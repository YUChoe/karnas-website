/*
 * 관리 화면 아이템 탭: 정의 양식과 미리보기(content-editor R2·R3·R6·R9.2). items.js 의 ItemsUI 를 쓴다.
 *
 * 양식 칸(이름·설명·분류·칸·무게·묶음·아이콘·등급·가격)과 JSON 칸 둘(properties, 그 밖의 최상위 필드).
 * 칸을 고치면 잠시 뒤 서버 검사(POST /api/admin/items/validate)를 불러 오류·경고·조립 이름 표와
 * "기존 개체에 적용 안 됨 / 바로 바뀜" 을 오른쪽 미리보기에 보인다. 저장 전에 같은 내용을 확인 창으로 묻는다.
 * 전투 표·비교·겉모습은 양식 아래(items-preview.js), 아이콘 시트 고르기는 items-icons.js(단계 2).
 */

'use strict';

var ItemsForm = (function () {
  var A = Admin;
  var t = A.text;
  var U = ItemsUI;
  var HANDLED = ['template_id', 'name_en', 'name_ko', 'description_en', 'description_ko', 'category',
    'equipment_slot', 'weight', 'max_stack', 'icon', 'quality_enabled', 'properties'];
  var form = null;
  var timer = null;
  var last = null;

  function field(name, labelKey, value, attrs, tag) {
    var input = A.el(tag || 'input', Object.assign({ name: name }, attrs || {}));
    input.value = value === undefined || value === null ? '' : String(value);
    return A.el('label', {}, [A.el('span', { text: t(labelKey) }), input]);
  }

  function slotSelect(current) {
    var select = A.el('select', { name: 'equipment_slot' });
    var slots = U.state.slots.slice();
    if (current && slots.indexOf(current) === -1) {
      slots.push(current);
    }
    select.appendChild(A.el('option', { value: '', text: t('items.f_none') }));
    slots.forEach(function (slot) {
      var option = A.el('option', { value: slot, text: slot });
      option.selected = slot === current;
      select.appendChild(option);
    });
    return A.el('label', {}, [A.el('span', { text: t('items.f_slot') }), select]);
  }

  function extraOf(doc) {
    var extra = {};
    Object.keys(doc).forEach(function (key) {
      if (HANDLED.indexOf(key) === -1) {
        extra[key] = doc[key];
      }
    });
    return extra;
  }

  /* 양식 → 정의. JSON 이 틀리면 메시지를 남기고 null */
  function collect() {
    var e = form.elements;
    var props;
    var extra;
    try {
      props = JSON.parse(e.properties.value || '{}');
    } catch (error) {
      A.message(t('items.bad_json', { field: 'properties' }), true);
      return null;
    }
    try {
      extra = JSON.parse(e.extra.value || '{}');
    } catch (error) {
      A.message(t('items.bad_json', { field: t('items.f_extra') }), true);
      return null;
    }
    var values = {
      template_id: e.template_id.value.trim(), name_en: e.name_en.value, name_ko: e.name_ko.value,
      description_en: e.description_en.value, description_ko: e.description_ko.value,
      category: e.category.value.trim() || undefined, equipment_slot: e.equipment_slot.value || undefined,
      weight: Number(e.weight.value), max_stack: parseInt(e.max_stack.value, 10),
      icon: e.icon.value.trim() === '' ? undefined : Number(e.icon.value),
      quality_enabled: e.quality_enabled.checked ? true : undefined, properties: props
    };
    var doc = {};
    var original = U.state.detail.doc || {};
    Object.keys(original).concat(HANDLED, Object.keys(extra)).forEach(function (key) {
      if (Object.prototype.hasOwnProperty.call(doc, key)) {
        return;
      }
      var value = HANDLED.indexOf(key) !== -1 ? values[key] : extra[key];
      if (value !== undefined) {
        doc[key] = value;
      }
    });
    return doc;
  }

  function price() {
    var e = form.elements;
    if (e.buy_price.value === '' && e.sell_price.value === '') {
      return null;
    }
    return { buy_price: parseInt(e.buy_price.value || '0', 10), sell_price: parseInt(e.sell_price.value || '0', 10) };
  }

  /* 미리보기 ------------------------------------------------------------- */

  function list(titleKey, items, cls) {
    if (!items || !items.length) {
      return null;
    }
    return A.el('div', { class: cls || '' }, [A.el('h4', { text: t(titleKey) }),
      A.el('ul', {}, items.map(function (item) { return A.el('li', { text: item }); }))]);
  }

  function renderPreview(body) {
    var nodes = [A.el('h3', { text: t('items.preview') })];
    nodes.push(body.ok ? A.el('p', { class: 'note', text: t('items.no_issues') })
      : list('items.errors', body.errors, 'issues error'));
    [list('items.warnings', body.warnings, 'issues'),
      list('items.changes_copied', (body.changes || {}).copied),
      list('items.changes_runtime', (body.changes || {}).runtime)].forEach(function (node) {
      if (node) {
        nodes.push(node);
      }
    });
    var names = body.names || { rows: [], josa: [] };
    var rows = names.rows.map(function (row) {
      return { case: row['case'], en: row.display_name.en, ko: row.display_name.ko, compat: row.name.ko };
    });
    nodes.push(A.el('h4', { text: t('items.names') }));
    nodes.push(A.table(rows, ['case', 'en', 'ko', 'compat']));
    if (names.josa && names.josa.length) {
      nodes.push(A.el('p', { class: 'note', text: t('items.josa') + ': ' + names.josa.join(' · ') }));
    }
    A.fill('[data-items-preview]', A.el('div', {}, nodes));
    ItemsPreview.render(body);
  }

  function check() {
    var doc = collect();
    if (!doc) {
      return Promise.resolve(null);
    }
    var detail = U.state.detail;
    var body = { doc: doc, price: price(), character: ItemsPreview.character() };
    if (detail.template_id) {
      body.original_id = detail.template_id;
    }
    return A.api('POST', '/api/admin/items/validate', body).then(function (result) {
      if (result.status !== 200) {
        A.report(result);
        return null;
      }
      last = result.body;
      renderPreview(result.body);
      return result.body;
    });
  }

  function schedule() {
    window.clearTimeout(timer);
    timer = window.setTimeout(check, 500);
  }

  /* 저장 ----------------------------------------------------------------- */

  function reportSave(result) {
    if (result.status >= 200 && result.status < 300) {
      var body = result.body;
      if (!body.changed || !body.changed.length) {
        A.message(t('items.unchanged'), false);
      } else {
        A.message(t('items.saved', { commit: U.short(body.commit),
          resync: t('items.resync.' + body.resync) || body.resync || '-' }), false);
      }
      return true;
    }
    var errors = (result.body.error || {}).errors;
    A.report(result);
    if (errors && errors.length) {
      A.message(document.querySelector('[data-message]').textContent + ' — ' + errors.join('; '), true);
    }
    return false;
  }

  function reason() {
    var value = form.elements.reason.value.trim();
    if (!value) {
      A.message(t('error.REASON_REQUIRED'), true);
      form.elements.reason.focus();
    }
    return value;
  }

  function save() {
    var why = reason();
    if (!why) {
      return;
    }
    check().then(function (checked) {
      if (!checked || !checked.ok) {
        return;
      }
      var detail = U.state.detail;
      var doc = collect();
      var split = checked.changes || { copied: [], runtime: [] };
      var ask = t('items.confirm_save', { id: doc.template_id, copied: split.copied.join(', ') || '-',
        runtime: split.runtime.join(', ') || '-' });
      if (!window.confirm(ask)) {
        return;
      }
      var body = { doc: doc, price: price(), reason: why };
      var request = detail.template_id
        ? A.api('PUT', '/api/admin/items/' + encodeURIComponent(detail.template_id), Object.assign(body, { base: detail.base }))
        : A.api('POST', '/api/admin/items', Object.assign(body, { copied_from: detail.copied_from }));
      request.then(function (result) {
        if (reportSave(result)) {
          U.loadList();
          U.open(doc.template_id);
        }
      });
    });
  }

  function simple(method, suffix, confirmText) {
    var detail = U.state.detail;
    if (confirmText && !window.confirm(confirmText)) {
      return;
    }
    var why = reason();
    if (!why) {
      return;
    }
    A.api(method, '/api/admin/items/' + encodeURIComponent(detail.template_id) + suffix,
      { base: detail.base, reason: why }).then(function (result) {
      if (reportSave(result)) {
        U.loadList();
        if (method !== 'DELETE') {
          U.open(detail.template_id);
        } else {
          document.querySelector('[data-items-detail]').hidden = true;
        }
      }
    });
  }

  function clone() {
    var doc = collect();
    if (!doc) {
      return;
    }
    var source = U.state.detail.template_id;
    doc.template_id = source + '_copy';
    delete doc.hidden;
    U.openNew(doc, source);
  }

  function actions(detail) {
    var row = A.el('div', { class: 'actions' });
    row.appendChild(U.button(t('items.check'), check));
    row.appendChild(U.button(t(detail.template_id ? 'items.save' : 'items.create'), save, 'primary'));
    if (detail.template_id) {
      row.appendChild(U.button(t('items.clone'), clone));
      if (!detail.required) {
        var hidden = detail.doc.hidden === true;
        row.appendChild(U.button(t(hidden ? 'items.unhide' : 'items.hide'),
          function () { simple('POST', hidden ? '/unhide' : '/hide'); }));
        row.appendChild(U.button(t('items.delete'), function () {
          simple('DELETE', '', t('items.confirm_delete', { id: detail.template_id }));
        }, 'danger'));
      }
    }
    return row;
  }

  /* 겉모습 값 고르기: "그 밖의 최상위 필드" JSON 의 look[key] 를 바꾸고(null 이면 지움) 다시 검사 */
  function setLook(key, value) {
    var extra;
    try {
      extra = JSON.parse(form.elements.extra.value || '{}');
    } catch (error) {
      A.message(t('items.bad_json', { field: t('items.f_extra') }), true);
      return;
    }
    var look = Object.assign({}, extra.look || {});
    if (value === null) {
      delete look[key];
    } else {
      look[key] = value;
    }
    if (Object.keys(look).length) {
      extra.look = look;
    } else {
      delete extra.look;
    }
    form.elements.extra.value = JSON.stringify(extra, null, 2);
    schedule();
  }

  function iconRow() {
    var swatch = A.el('span', { class: 'icon-swatch' });
    var picker = A.el('div', { class: 'icon-picker' });
    var input = form.elements.icon;
    function current() {
      var n = parseInt(input.value, 10);
      return isNaN(n) ? null : n;
    }
    input.addEventListener('input', function () { ItemsIcons.swatch(swatch, current()); });
    ItemsIcons.swatch(swatch, current());
    var pick = U.button(t('items.icon_pick'), function () {
      ItemsIcons.toggle(picker, current(), function (n) {
        input.value = String(n);
        ItemsIcons.swatch(swatch, n);
        schedule();
      });
    });
    var clear = U.button(t('items.icon_clear'), function () {
      input.value = '';
      ItemsIcons.swatch(swatch, null);
      schedule();
    });
    return [A.el('div', { class: 'icon-row' }, [swatch, pick, clear]), picker];
  }

  function render(box, detail) {
    var doc = detail.doc || {};
    var p = detail.price || {};
    var idField = field('template_id', 'items.f_id', doc.template_id, detail.template_id ? { readonly: '' } : {});
    var graded = A.el('input', { type: 'checkbox', name: 'quality_enabled' });
    graded.checked = doc.quality_enabled === true;
    var classes = A.el('datalist', { id: 'items-classes' }, ((U.state.meta || {}).classes || []).map(function (c) {
      return A.el('option', { value: c });
    }));
    form = A.el('form', { class: 'item-form', autocomplete: 'off' }, [
      idField,
      A.el('div', { class: 'grid2' }, [field('name_en', 'items.f_name_en', doc.name_en),
        field('name_ko', 'items.f_name_ko', doc.name_ko)]),
      A.el('div', { class: 'grid2' }, [field('description_en', 'items.f_desc_en', doc.description_en, {}, 'textarea'),
        field('description_ko', 'items.f_desc_ko', doc.description_ko, {}, 'textarea')]),
      A.el('div', { class: 'grid4' }, [field('category', 'items.f_category', doc.category, { list: 'items-classes' }),
        slotSelect(doc.equipment_slot), field('weight', 'items.f_weight', doc.weight === undefined ? 1 : doc.weight,
          { type: 'number', step: '0.01', min: '0' }),
        field('max_stack', 'items.f_max_stack', doc.max_stack || 1, { type: 'number', min: '1', step: '1' })]),
      A.el('div', { class: 'grid4' }, [field('icon', 'items.f_icon', doc.icon, { type: 'number', min: '1', max: '284' }),
        A.el('label', { class: 'inline' }, [graded, A.el('span', { text: t('items.f_graded') })]),
        field('buy_price', 'items.f_buy', p.buy_price, { type: 'number', min: '0', step: '1' }),
        field('sell_price', 'items.f_sell', p.sell_price, { type: 'number', min: '0', step: '1' })]),
      A.el('p', { class: 'note', text: t('items.f_no_price') }),
      field('properties', 'items.f_props', JSON.stringify(doc.properties || {}, null, 2), { rows: '8' }, 'textarea'),
      field('extra', 'items.f_extra', JSON.stringify(extraOf(doc), null, 2), { rows: '6' }, 'textarea'),
      field('reason', 'items.f_reason', '', { maxlength: '500' }),
      classes
    ]);
    form.addEventListener('input', schedule);
    form.addEventListener('submit', function (event) { event.preventDefault(); });
    var icons = iconRow();
    var iconGrid = form.elements.icon.closest('.grid4');
    form.insertBefore(icons[1], iconGrid.nextSibling);
    form.insertBefore(icons[0], icons[1]);
    box.appendChild(A.el('div', { class: 'item-edit' }, [
      A.el('div', {}, [form, actions(detail)]),
      A.el('aside', { class: 'item-preview', 'data-items-preview': '' })
    ]));
    box.appendChild(A.el('div', { class: 'item-extra', 'data-items-extra': '' }));
    ItemsPreview.reset(check, setLook);
    last = null;
    check();
  }

  return { render: render, reportSave: reportSave, lastCheck: function () { return last; } };
}());
