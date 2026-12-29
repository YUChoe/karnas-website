/*
 * 관리 화면 월드맵 방 상세: 방 안 9x9 칸 격자. 위에서 본 평면이고 북쪽(cy 8)이 위, 동쪽(cx 8)이 오른쪽이다.
 *
 * 저장된 레이아웃(rooms.layout)의 출구·막힌 칸·통로·들어오는 칸·장식물과, 저장된 칸(cell_x/cell_y,
 * last_cell_x/last_cell_y)이 있는 플레이어·몬스터·물건을 놓는다. 레이아웃이 NULL 이면 게임이 쓰는 기본 배치는
 * 이 화면에 오지 않으므로 그리지 않는다. 칸은 글자 모양과 색으로 함께 구분하고, 화살표 키로 옮겨 다닌다.
 */

'use strict';

AdminRoom.layout = (function () {
  var A = Admin;
  var t = A.text;
  var R = AdminRoom;
  var SIZE = 9;
  var ARROW = { north: '↑', east: '→', south: '↓', west: '←' };
  /* 한 칸에 여럿이면 앞의 것이 칸 글자가 된다 */
  var KINDS = [['player', '★'], ['npc', '◉'], ['monster', '▲'], ['exit', '↑'], ['passage', '◎'],
    ['prop_block', '■'], ['blocked', '✕'], ['prop', '□'], ['item', '•'], ['entry', '+']];
  var GLYPH = {};
  var RANK = {};
  KINDS.forEach(function (k, i) { GLYPH[k[0]] = k[1]; RANK[k[0]] = i; });

  function isCell(c) {
    return Array.isArray(c) && c.length === 2 && [0, 1].every(function (i) {
      return Number.isInteger(c[i]) && c[i] >= 0 && c[i] < SIZE;
    });
  }

  function occupants(d, doc, ctx) {
    var at = {};
    function add(cell, kind, label, glyph) {
      if (!isCell(cell)) {
        return;
      }
      var key = cell[0] + ',' + cell[1];
      (at[key] = at[key] || []).push({ kind: kind, label: label, glyph: glyph || GLYPH[kind] });
    }
    if (doc) {
      var blockedDirs = R.list(d.row.blocked_exits);
      var step = { north: [0, 1], east: [1, 0], south: [0, -1], west: [-1, 0] };
      Object.keys(doc.exits || {}).forEach(function (dir) {
        var s = step[dir];
        // 게임은 막혔거나 이웃이 없는 방향의 출구 칸을 막힌 칸으로 쓴다
        var shut = blockedDirs.indexOf(dir) !== -1 || !s || !ctx.roomAt(d.room.x + s[0], d.room.y + s[1]);
        add(doc.exits[dir], shut ? 'blocked' : 'exit', t('room.legend.exit') + ' · ' + R.dirName(dir) +
          (shut ? ' (' + t('room.exit.blocked') + ')' : ''), shut ? null : (ARROW[dir] || '?'));
      });
      (Array.isArray(doc.blocked) ? doc.blocked : []).forEach(function (c) { add(c, 'blocked', t('room.legend.blocked')); });
      add(doc.passage, 'passage', t('room.legend.passage'));
      add(doc.entry, 'entry', t('room.legend.entry'));
      (Array.isArray(doc.props) ? doc.props : []).forEach(function (p) {
        if (p && typeof p === 'object') {
          add(p.cell, p.blocks ? 'prop_block' : 'prop', R.propName(p.sprite));
        }
      });
    }
    (d.players.rows || []).forEach(function (p) {
      add(R.cellOf(p.last_cell_x, p.last_cell_y), 'player', p.display_name || p.username || p.id);
    });
    (d.monsters.rows || []).filter(function (m) { return Boolean(m.is_alive); }).forEach(function (m) {
      add(R.cellOf(m.cell_x, m.cell_y), R.isNpc(m) ? 'npc' : 'monster', R.pick(m, 'name'));
    });
    (d.objects.rows || []).forEach(function (o) {
      add(R.cellOf(o.cell_x, o.cell_y), 'item', R.pick(o, 'name'));
    });
    return at;
  }

  function grid(at, doc, view) {
    var hint = t('room.layout.hint');
    var info = A.el('p', { class: 'cell-info', 'aria-live': 'polite', text: hint });
    var walled = Boolean(doc && doc.walls && doc.walls.style && doc.walls.style !== 'none');
    var box = A.el('div', { class: 'room-grid' + (walled ? ' walled' : ''), role: 'group', 'aria-label': t('room.layout') });
    var start = view.cell || (doc && isCell(doc.entry) ? doc.entry.join(',') : '4,4');
    for (var cy = SIZE - 1; cy >= 0; cy -= 1) {
      for (var cx = 0; cx < SIZE; cx += 1) {
        var key = cx + ',' + cy;
        var here = (at[key] || []).slice().sort(function (a, b) { return RANK[a.kind] - RANK[b.kind]; });
        var label = t('room.cell', { x: cx, y: cy }) + ': ' +
          (here.length ? here.map(function (h) { return h.label; }).join(', ') : t('room.cell.empty'));
        var cell = A.el('button', { type: 'button', class: 'rc' + (here.length ? ' k-' + here[0].kind : ''),
          title: label, 'aria-label': label, 'data-cell': key, 'data-label': label,
          tabindex: key === start ? '0' : '-1', text: here.length ? here[0].glyph : '' });
        if (here.length > 1) {
          cell.appendChild(A.el('span', { class: 'rc-n', 'aria-hidden': 'true', text: String(here.length) }));
        }
        box.appendChild(cell);
      }
    }

    function chosen() {
      return view.cell ? box.querySelector('[data-cell="' + view.cell + '"]') : null;
    }
    function choose(cell) {
      A.each('.rc', function (node) {
        node.setAttribute('tabindex', node === cell ? '0' : '-1');
        node.classList.toggle('on', node === cell);
      }, box);
      view.cell = cell.getAttribute('data-cell');
      info.textContent = cell.getAttribute('data-label');
    }
    box.addEventListener('focusin', function (event) {
      if (event.target.classList.contains('rc')) {
        choose(event.target);
      }
    });
    box.addEventListener('mouseover', function (event) {
      var cell = event.target.closest('.rc');
      if (cell) {
        info.textContent = cell.getAttribute('data-label');
      }
    });
    box.addEventListener('mouseleave', function () {
      var cell = chosen();
      info.textContent = cell ? cell.getAttribute('data-label') : hint;
    });
    box.addEventListener('keydown', function (event) {
      var move = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[event.key];
      var cell = event.target.closest('.rc');
      if (!move || !cell) {
        return;
      }
      event.preventDefault();
      var xy = cell.getAttribute('data-cell').split(',').map(Number);
      var nx = Math.min(SIZE - 1, Math.max(0, xy[0] + move[0]));
      var ny = Math.min(SIZE - 1, Math.max(0, xy[1] + move[1]));
      box.querySelector('[data-cell="' + nx + ',' + ny + '"]').focus();
    });
    var before = chosen();
    if (before) {
      choose(before);
    }
    return [box, info];
  }

  function legend() {
    return A.el('ul', { class: 'legend' }, KINDS.map(function (k) {
      var glyph = k[0] === 'exit' ? '↑→↓←' : k[1];
      return A.el('li', {}, [A.el('span', { class: 'rc-key k-' + k[0], 'aria-hidden': 'true', text: glyph }),
        ' ' + t('room.legend.' + k[0])]);
    }));
  }

  function propsLine(doc) {
    var props = (doc && Array.isArray(doc.props) ? doc.props : []).filter(function (p) { return p && p.sprite; });
    if (!props.length) {
      return null;
    }
    var names = R.group(props, function (p) { return R.propName(p.sprite); }).map(function (g) {
      return g.key + (g.rows.length > 1 ? ' ' + t('room.count', { n: g.rows.length }) : '');
    });
    return R.note(t('room.layout.props') + ': ' + names.join(', '));
  }

  function part(d, view) {
    var raw = d.row.layout;
    var doc = raw === null || raw === undefined || raw === '' ? null : R.parse(raw);
    var bad = doc === undefined || (doc !== null && (typeof doc !== 'object' || Array.isArray(doc)));
    var usable = bad ? null : doc;
    var at = occupants(d, usable, view.ctx);
    var kids = [];
    if (bad) {
      kids.push(R.note(t('room.layout.bad')));
    } else if (!doc) {
      kids.push(R.note(t('room.layout.none')));
    }
    if (usable || Object.keys(at).length) {
      if (!usable) {
        kids.push(R.note(t('room.layout.only_cells')));
      }
      var walls = usable && usable.walls && usable.walls.style;
      kids = kids.concat(A.el('div', { class: 'layout-wrap' }, grid(at, usable, view)),
        walls ? R.note(t('room.layout.walls', { style: R.named('room.wall.', walls) })) : [],
        propsLine(usable) || [], legend());
    }
    if (bad) {
      kids.push(R.raw('raw-layout', raw));
    }
    return R.part('layout', t('room.layout'), kids);
  }

  return { part: part };
}());
