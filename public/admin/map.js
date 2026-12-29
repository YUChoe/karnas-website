/*
 * 관리 화면: 월드 맵(좌표 격자, 북쪽이 위, 15초 자동 갱신)과 실시간 액션 14종,
 * npc_registry 보기. 둘 다 게임 서버가 명령 표로 실행한다. 게임 서버가 꺼져 있으면
 * 504 GAME_UNAVAILABLE 과 확인 안내를 보인다.
 *
 * 액션 입력란은 Godot 패널의 admin_actions.gd 표와 같다. x, y 는 정수로 보낸다.
 */

'use strict';

(function () {
  var A = Admin;
  var t = A.text;
  var AUTO_MS = 15000;
  var SPAN = 60;
  var timer = null;
  var rooms = [];
  var selectedId = null;
  var detailSeq = 0;

  var ORDER = ['goto', 'kick', 'spawn_monster', 'spawn_item', 'terminate', 'create_room', 'update_room',
    'create_exit', 'validate_world', 'list_monster_templates', 'list_item_templates', 'scheduler',
    'change_display_name', 'room_info', 'npc_registry'];
  var PARAMS = {
    goto: ['target_player', 'x', 'y'],
    kick: ['target_player', 'reason'],
    spawn_monster: ['template_id', 'x', 'y', 'cell'],
    spawn_item: ['template_id', 'x', 'y', 'cell'],
    terminate: ['target_id', 'reason'],
    create_room: ['x', 'y', 'room_type', 'description_en', 'description_ko'],
    update_room: ['id', 'room_type', 'description_en', 'description_ko'],
    create_exit: ['from_id', 'direction', 'to_id'],
    validate_world: [],
    list_monster_templates: [],
    list_item_templates: [],
    scheduler: ['operation', 'event_name'],
    change_display_name: ['target_player', 'display_name'],
    room_info: ['x', 'y'],
    npc_registry: []
  };
  var INTEGER = ['x', 'y'];

  /* 맵 ------------------------------------------------------------------ */

  /* 제단: 서버가 저장된 레이아웃의 제단 사물(altar, altar_stone)로 정한다. 방에는 이름 열이 없어 제단 이름을 쓴다 */
  function altarName(room) {
    return room.altar ? (t('map.altar.' + room.altar) || room.altar) : '';
  }

  function marker(room) {
    var parts = room.altar ? ['◆'] : [];
    if (room.player_count) { parts.push('P' + room.player_count); }
    if (room.creature_count) { parts.push('M' + room.creature_count); }
    if (room.item_count) { parts.push('I' + room.item_count); }
    return parts.join(' ');
  }

  function tooltip(room) {
    var blocked = (room.blocked_exits || []).join(', ') || '-';
    return (room.altar ? altarName(room) + '\n' : '') +
      '(' + room.x + ', ' + room.y + ') ' + room.room_type + '\n' + t('map.blocked') + ': ' + blocked +
      '\n' + t('map.counts', { p: room.player_count, m: room.creature_count, i: room.item_count });
  }

  /* 상세를 보고 있는 방을 격자 칸과 먼 방 목록 줄에 표시한다. 다시 그린 뒤에도 부른다 */
  function mark() {
    A.each('[data-view="map"] [data-room]', function (node) {
      var on = selectedId !== null && node.getAttribute('data-room') === String(selectedId);
      node.classList.toggle('selected', on);
      if (on) {
        node.setAttribute('aria-current', 'true');
      } else {
        node.removeAttribute('aria-current');
      }
    });
  }

  function closeDetail() {
    detailSeq += 1;
    selectedId = null;
    A.fill('[data-map-detail]');
    mark();
  }

  function closeButton() {
    return A.el('button', { class: 'button', type: 'button', text: t('map.close'), onclick: closeDetail });
  }

  function detail(room) {
    // 늦게 온 앞 요청의 응답이 뒤에 고른 방을 덮지 않게 한다
    detailSeq += 1;
    var seq = detailSeq;
    A.api('GET', '/api/admin/world/rooms/' + encodeURIComponent(room.id)).then(function (result) {
      if (seq !== detailSeq) {
        return;
      }
      if (result.status !== 200) {
        A.report(result);
        return;
      }
      var row = result.body.row;
      var link = A.el('button', { class: 'button', type: 'button', text: t('map.room_info'), onclick: function () {
        runAction('room_info', { x: room.x, y: room.y });
      } });
      A.fill('[data-map-detail]', A.el('div', { class: 'box' }, [
        A.el('h2', { text: '(' + room.x + ', ' + room.y + ') ' + row.room_type + (room.altar ? ' · ' + altarName(room) : '') }),
        A.el('p', { text: row.description_en || '' }),
        A.el('p', { text: row.description_ko || '' }),
        A.table([{ id: row.id, blocked_exits: row.blocked_exits, tags: row.tags, factions: room.factions }]),
        A.el('div', { class: 'row' }, [link, closeButton()])
      ]));
      selectedId = room.id;
      mark();
    });
  }

  /* 중앙값 둘레 ±SPAN 칸만 격자로 그린다. 시험용 방(-9990 등)처럼 멀리 떨어진 방은 목록으로 */
  function window_(list) {
    function median(values) {
      var sorted = values.slice().sort(function (a, b) { return a - b; });
      return sorted[Math.floor(sorted.length / 2)];
    }
    var mx = median(list.map(function (r) { return r.x; }));
    var my = median(list.map(function (r) { return r.y; }));
    var inside = list.filter(function (r) { return Math.abs(r.x - mx) <= SPAN && Math.abs(r.y - my) <= SPAN; });
    var b = { min_x: Infinity, max_x: -Infinity, min_y: Infinity, max_y: -Infinity };
    inside.forEach(function (r) {
      b.min_x = Math.min(b.min_x, r.x); b.max_x = Math.max(b.max_x, r.x);
      b.min_y = Math.min(b.min_y, r.y); b.max_y = Math.max(b.max_y, r.y);
    });
    var far = list.filter(function (r) { return inside.indexOf(r) === -1; });
    return { bounds: b, far: far };
  }

  function render(data) {
    rooms = data.rooms || [];
    var view = rooms.length ? window_(rooms) : { bounds: {}, far: [] };
    var b = view.bounds;
    var byCoord = {};
    rooms.forEach(function (room) {
      byCoord[room.x + ',' + room.y] = room;
    });
    var grid = A.fill('[data-map]');
    if (!rooms.length) {
      grid.appendChild(A.el('p', { class: 'note', text: t('empty') }));
      return;
    }
    var width = b.max_x - b.min_x + 1;
    grid.style.gridTemplateColumns = 'repeat(' + width + ', 2.2rem)';
    for (var y = b.max_y; y >= b.min_y; y -= 1) {
      for (var x = b.min_x; x <= b.max_x; x += 1) {
        var room = byCoord[x + ',' + y];
        if (!room) {
          grid.appendChild(A.el('span', { class: 'cell empty', title: '(' + x + ', ' + y + ')' }));
          continue;
        }
        var cls = 'cell room' + (room.player_count ? ' has-player' : '') + (room.creature_count ? ' has-monster' : '') +
          (room.altar ? ' has-altar' : '');
        grid.appendChild(A.el('button', {
          type: 'button', class: cls, title: tooltip(room), text: marker(room), 'data-room': room.id,
          onclick: (function (r) { return function () { detail(r); }; }(room))
        }));
      }
    }
    var farTable = view.far.length ?
      A.table(view.far, ['x', 'y', 'room_type', 'player_count', 'creature_count', 'item_count', 'id'], detail) : null;
    if (farTable) {
      A.each('tbody tr', function (tr) {
        tr.setAttribute('data-room', view.far[tr.rowIndex - 1].id);
      }, farTable);
    }
    A.fill('[data-map-far]', farTable ? A.el('div', {}, [
      A.el('h3', { text: t('map.far', { n: view.far.length }) }),
      farTable
    ]) : null);
    mark();
  }

  function loadMap() {
    return A.api('GET', '/api/admin/world/map').then(function (result) {
      if (result.status === 200) {
        render(result.body);
        A.message('', false);
      } else {
        A.report(result);
      }
    });
  }

  function schedule() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    if (document.querySelector('[data-map-auto]').checked) {
      timer = setInterval(function () {
        if (A.state.tab === 'map' && !document.hidden) {
          loadMap();
        }
      }, AUTO_MS);
    }
  }

  /* 액션 ---------------------------------------------------------------- */

  function renderParams() {
    var action = document.querySelector('[data-actions]').value;
    var box = A.fill('[data-action-params]');
    PARAMS[action].forEach(function (name) {
      var hint = name === 'cell' ? '[cx, cy]' : (name === 'direction' ? 'north / south / east / west' :
        (name === 'operation' ? 'list / info / enable / disable' : ''));
      box.appendChild(A.el('label', {}, [A.el('span', { text: name }),
        A.el('input', { name: name, placeholder: hint })]));
    });
  }

  function runAction(action, params) {
    A.pending(true);
    var out = document.querySelector('[data-action-result]');
    return A.api('POST', '/api/admin/world/actions/' + action, { params: params }).then(function (result) {
      A.report(result, 'actions.ok');
      out.textContent = JSON.stringify(result.status === 200 ? result.body.data : result.body, null, 2);
      out.hidden = false;
      if (A.state.tab !== 'actions' && result.status === 200) {
        A.fill('[data-map-detail]', A.el('div', {}, [A.el('pre', { class: 'result', text: out.textContent }),
          A.el('div', { class: 'row' }, [closeButton()])]));
      }
    });
  }

  function submitAction(form) {
    var action = form.elements.action.value;
    var params = {};
    var bad = null;
    PARAMS[action].forEach(function (name) {
      var raw = form.elements[name].value.trim();
      if (!raw) {
        return;
      }
      if (INTEGER.indexOf(name) !== -1) {
        if (!/^-?\d+$/.test(raw)) {
          bad = name;
        }
        params[name] = parseInt(raw, 10);
      } else if (name === 'cell') {
        try {
          params[name] = JSON.parse(raw);
        } catch (error) {
          bad = name;
        }
      } else {
        params[name] = raw;
      }
    });
    if (bad) {
      A.message(t('actions.bad_param', { name: bad }), true);
      return;
    }
    runAction(action, params);
  }

  var select = document.querySelector('[data-actions]');
  ORDER.forEach(function (name) {
    select.appendChild(A.el('option', { value: name, text: name }));
  });
  select.addEventListener('change', renderParams);
  renderParams();
  document.querySelector('[data-form="action"]').addEventListener('submit', function (event) {
    event.preventDefault();
    submitAction(event.target);
  });
  document.querySelector('[data-map-refresh]').addEventListener('click', loadMap);
  document.querySelector('[data-map-auto]').addEventListener('change', schedule);
  A.onTab('map', function () {
    A.pending(true);
    loadMap();
    schedule();
  });
}());
