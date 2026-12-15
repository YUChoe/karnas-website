/*
 * 관리 화면 아이템 탭: 지급(content-editor R7, design 6.2, owner Q5 a). items.js 의 ItemsUI 를 쓴다.
 *
 * 캐릭터 소지품(아이디 또는 id, 접속 여부 무관) 또는 방 바닥(x, y)에 새 개체를 만든다. 등급·강화값·수치 앎·
 * 개인 이름·수량을 고르고 사유를 적는다. 강화 상한·숨김·귀속·화폐 거절은 서버(게임 액션 grant_item)가 판정한다.
 */

'use strict';

var ItemsGrant = (function () {
  var A = Admin;
  var t = A.text;
  var U = ItemsUI;

  function input(name, labelKey, attrs, value) {
    var node = A.el('input', Object.assign({ name: name }, attrs || {}));
    if (value !== undefined) {
      node.value = String(value);
    }
    return A.el('label', {}, [A.el('span', { text: t(labelKey) }), node]);
  }

  function gradeSelect() {
    var select = A.el('select', { name: 'grade' });
    [1, 2, 3, 4, 5].forEach(function (grade) {
      var option = A.el('option', { value: String(grade), text: t('items.grade.' + grade) });
      option.selected = grade === 3;
      select.appendChild(option);
    });
    return A.el('label', {}, [A.el('span', { text: t('items.g_grade') }), select]);
  }

  function targetSelect(form) {
    var select = A.el('select', { name: 'target' }, [
      A.el('option', { value: 'player', text: t('items.g_player') }),
      A.el('option', { value: 'room', text: t('items.g_room') })
    ]);
    select.addEventListener('change', function () {
      form.querySelector('[data-target-player]').hidden = select.value !== 'player';
      form.querySelector('[data-target-room]').hidden = select.value !== 'room';
    });
    return A.el('label', {}, [A.el('span', { text: t('items.g_target') }), select]);
  }

  function body(form) {
    var e = form.elements;
    var out = { quantity: parseInt(e.quantity.value || '1', 10), grade: parseInt(e.grade.value, 10),
      known: e.known.checked, reason: e.reason.value.trim() };
    if (e.ench.value.trim() !== '') {
      out.ench = parseInt(e.ench.value, 10);
    }
    if (e.pname.value.trim()) {
      out.pname = e.pname.value.trim();
    }
    if (e.target.value === 'player') {
      out.player = e.player.value.trim();
    } else {
      out.x = parseInt(e.x.value, 10);
      out.y = parseInt(e.y.value, 10);
    }
    return out;
  }

  function submit(form, detail) {
    var payload = body(form);
    if (!payload.reason) {
      A.message(t('error.REASON_REQUIRED'), true);
      return;
    }
    A.pending(true);
    A.api('POST', '/api/admin/items/' + encodeURIComponent(detail.template_id) + '/grant', payload)
      .then(function (result) {
        if (result.status === 200) {
          var who = result.body.username || ('(' + payload.x + ', ' + payload.y + ')');
          A.message(t('items.granted', { n: (result.body.object_ids || []).length, who: who }), false);
        } else {
          A.report(result);
        }
      });
  }

  function render(box, detail) {
    var form = A.el('form', { class: 'item-form', autocomplete: 'off' });
    var known = A.el('input', { type: 'checkbox', name: 'known' });
    known.checked = true;
    var room = A.el('div', { class: 'grid4', 'data-target-room': '' }, [
      input('x', 'items.g_x', { type: 'number', step: '1' }), input('y', 'items.g_y', { type: 'number', step: '1' })]);
    room.hidden = true;
    [
      A.el('p', { class: 'note', text: t('items.grant_note') }),
      targetSelect(form),
      A.el('div', { 'data-target-player': '' }, [input('player', 'items.g_player', {})]),
      room,
      A.el('div', { class: 'grid4' }, [
        input('quantity', 'items.g_quantity', { type: 'number', min: '1', step: '1' }, 1),
        gradeSelect(),
        input('ench', 'items.g_ench', { type: 'number', min: '-3', max: '3', step: '1' }),
        A.el('label', { class: 'inline' }, [known, A.el('span', { text: t('items.g_known') })])
      ]),
      input('pname', 'items.g_pname', { maxlength: '24' }),
      input('reason', 'items.f_reason', { maxlength: '500' }),
      A.el('div', { class: 'actions' }, [U.button(t('items.g_submit'), function () { submit(form, detail); }, 'primary')])
    ].forEach(function (node) { form.appendChild(node); });
    form.addEventListener('submit', function (event) { event.preventDefault(); });
    box.appendChild(form);
  }

  return { render: render };
}());
