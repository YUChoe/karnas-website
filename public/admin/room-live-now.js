/*
 * 관리 화면 월드맵 방 상세: 실시간 방 정보의 지금 값(서버 room_info 응답의 players, combats, dialogues,
 * fallen_monsters, layout, counts, truncated 와 monsters·objects 의 더한 필드). 이 값이 없는 옛 응답은
 * room-live.js 가 예전처럼 그린다.
 *
 * 이름은 화면 언어로 고르고, 이름 없는 플레이어({key: player.nameless, params: {n}})는 문구로 바꾼다.
 * id·코드 값은 [원본 보기]에만 남는다. 서버 글자는 textContent 로만 넣는다.
 */

'use strict';

AdminRoom.liveNow = (function () {
  var A = Admin;
  var t = A.text;
  var R = AdminRoom;
  var cells = {};

  /* 새 응답인지. 옛 서버는 room, monsters(id, name, is_alive), objects(id, name) 만 보낸다 */
  function isRich(data) {
    return Array.isArray(data.players) || Array.isArray(data.combats) || (data.counts && typeof data.counts === 'object');
  }

  function list(value) {
    return Array.isArray(value) ? value : [];
  }

  function nameOf(value) {
    if (value && typeof value === 'object' && typeof value.key === 'string') {
      if (value.key === 'player.nameless') {
        var n = value.params && value.params.n;
        return n === null || n === undefined ? t('live.nameless') : t('live.nameless_n', { n: n });
      }
      return value.key;
    }
    return R.pickDict(value) || t('live.no_name');
  }

  function cellText(cell) {
    return Array.isArray(cell) ? R.coord(cell[0], cell[1]) : t('live.no_cell');
  }

  /* 체력 막대와 숫자. 막대는 꾸밈이고 숫자를 글자로 함께 둔다 */
  function hp(cur, max) {
    if (typeof cur !== 'number') {
      return null;
    }
    var ratio = typeof max === 'number' && max > 0 ? Math.max(0, Math.min(1, cur / max)) : 0;
    var fill = A.el('span', { class: 'hp-fill' + (ratio <= 0.3 ? ' low' : '') });
    fill.style.width = Math.round(ratio * 100) + '%';
    return A.el('span', { class: 'hp' }, [A.el('span', { class: 'hp-bar', 'aria-hidden': 'true' }, [fill]),
      A.el('span', { class: 'hp-num', text: t('live.hp', { hp: cur, max: typeof max === 'number' ? max : '?' }) })]);
  }

  function fact(text, cls) {
    return text ? A.el('span', { class: 'fact' + (cls ? ' ' + cls : ''), text: text }) : null;
  }

  function item(name, kids, cls) {
    return A.el('li', cls ? { class: cls } : {}, [A.el('span', { class: 'nm', text: name })].concat(kids.filter(Boolean)));
  }

  function heading(key, shown, total, cut) {
    var n = typeof total === 'number' ? total : shown;
    var kids = [A.el('h4', { text: t(key) + ' (' + n + ')' })];
    if (cut) {
      kids.push(R.note(t('live.truncated', { shown: shown, total: n })));
    }
    return kids;
  }

  function section(key, rows, total, cut, emptyKey, draw) {
    if (!rows.length && !total) {
      return emptyKey ? [R.note(t(emptyKey))] : [];
    }
    return heading(key, rows.length, total, cut).concat(draw(rows));
  }

  function wait(seconds) {
    if (typeof seconds !== 'number') {
      return '';
    }
    if (seconds <= 0) {
      return t('live.soon');
    }
    var h = Math.floor(seconds / 3600);
    var m = Math.floor((seconds % 3600) / 60);
    var s = Math.floor(seconds % 60);
    var parts = [];
    if (h) { parts.push(t('live.hours', { n: h })); }
    if (m) { parts.push(t('live.minutes', { n: m })); }
    if (s && !h) { parts.push(t('live.seconds', { n: s })); }
    return t('live.after', { time: parts.join(' ') });
  }

  /* 플레이어 ------------------------------------------------------------- */

  function activity(p) {
    if (p.activity === 'dialogue') {
      return p.dialogue_with ? t('live.act.dialogue_with', { name: nameOf(p.dialogue_with.name) }) : t('live.act.dialogue');
    }
    return R.named('live.act.', p.activity);
  }

  function players(data) {
    return section('live.players', list(data.players), data.counts && data.counts.players,
      data.truncated && data.truncated.players, 'live.no_players', function (rows) {
        return [A.el('ul', { class: 'room-list' }, rows.map(function (p) {
          return item(nameOf(p.display_name), [hp(p.hp, p.max_hp), fact(cellText(p.cell)),
            fact(activity(p), 'act act-' + (p.activity || 'none'))]);
        }))];
      });
  }

  /* 전투와 대화 ---------------------------------------------------------- */

  function combats(data, monsters) {
    var rows = list(data.combats);
    if (!rows.length) {
      return [R.note(t('live.no_combats'))];
    }
    return [A.el('h4', { text: t('live.combats') + ' (' + rows.length + ')' })].concat(rows.map(function (c) {
      var people = list(c.participants);
      var turn = people.filter(function (p) { return p.id === c.current_turn; })[0];
      var head = [t('live.round', { n: c.round })];
      if (turn) {
        head.push(t('live.turn', { name: nameOf(turn.name) }));
      }
      var sides = R.group(people, function (p) { return p.side || ''; });
      return A.el('div', { class: 'fight' }, [A.el('p', { class: 'fight-head', text: head.join(' · ') })].concat(sides.map(function (g) {
        return A.el('div', { class: 'side' }, [A.el('p', { class: 'side-name', text: R.named('live.side.', g.key) || t('live.side.none') }),
          A.el('ul', { class: 'room-list' }, g.rows.map(function (p) {
            var down = p.is_alive === false;
            return item(nameOf(p.name), [hp(p.hp, p.max_hp), p.id === c.current_turn ? fact(t('live.now_turn'), 'turn') : null,
              down ? fact(t('live.down'), 'down-tag') : null], down ? 'down' : '');
          }))]);
      })));
    }));
  }

  function dialogues(data) {
    var rows = list(data.dialogues);
    if (!rows.length) {
      return [R.note(t('live.no_dialogues'))];
    }
    return [A.el('h4', { text: t('live.dialogues') + ' (' + rows.length + ')' }),
      A.el('ul', { class: 'room-list' }, rows.map(function (d) {
        return A.el('li', { text: t('live.talks', {
          player: d.player ? nameOf(d.player.display_name) : t('live.no_name'),
          npc: d.npc ? nameOf(d.npc.name) : t('live.no_name') }) });
      }))];
  }

  /* 몬스터·NPC ----------------------------------------------------------- */

  function packText(m, rows) {
    if (!m.pack_id) {
      return '';
    }
    if (m.pack_leader_id && m.pack_leader_id === m.id) {
      return t('live.leader');
    }
    var size = rows.filter(function (r) { return r.pack_id === m.pack_id; }).length;
    return t('live.pack', { n: size });
  }

  function creatureFacts(m, rows) {
    return [hp(m.hp, m.max_hp), fact(cellText(m.cell)), fact(packText(m, rows)),
      m.in_combat ? fact('⚔ ' + t('live.in_combat'), 'act act-combat') : null];
  }

  /* 같은 이름은 묶는다. 체력·상태가 모두 같으면 한 줄, 다르면 [하나씩 보기]로 펼친다 */
  function creatures(rows, all, key) {
    return [A.el('ul', { class: 'room-list' }, R.group(rows, function (m) { return nameOf(m.name); }).map(function (g) {
      var first = g.rows[0];
      if (g.rows.length === 1) {
        return item(g.key, creatureFacts(first, all));
      }
      var sign = function (m) { return [m.hp, m.max_hp, Boolean(m.in_combat), packText(m, all)].join('|'); };
      var same = g.rows.every(function (m) { return sign(m) === sign(first); });
      var count = A.el('span', { class: 'count', text: t('room.count', { n: g.rows.length }) });
      if (same) {
        return item(g.key, [count, hp(first.hp, first.max_hp),
          fact(g.rows.map(function (m) { return cellText(m.cell); }).join(', ')), fact(packText(first, all)),
          first.in_combat ? fact('⚔ ' + t('live.in_combat'), 'act act-combat') : null]);
      }
      var fighting = g.rows.filter(function (m) { return m.in_combat; }).length;
      var open = A.el('details', { class: 'each', 'data-key': key + '|' + g.key }, [
        A.el('summary', { text: t('live.each') }),
        A.el('ul', { class: 'room-list' }, g.rows.map(function (m, i) {
          return item('#' + (i + 1), creatureFacts(m, all));
        }))]);
      return item(g.key, [count, fighting ? fact('⚔ ' + t('live.in_combat_n', { n: fighting }), 'act act-combat') : null, open]);
    }))];
  }

  function fallen(data) {
    return section('live.fallen', list(data.fallen_monsters), data.counts && data.counts.fallen_monsters,
      data.truncated && data.truncated.fallen_monsters, null, function (rows) {
        return [A.el('ul', { class: 'room-list' }, R.group(rows, function (m) {
          return nameOf(m.name) + '\u0000' + (typeof m.respawn_in === 'number' ? m.respawn_in : '');
        }).map(function (g) {
          var first = g.rows[0];
          return item(nameOf(first.name), [g.rows.length > 1 ? A.el('span', { class: 'count', text: t('room.count', { n: g.rows.length }) }) : null,
            fact(wait(first.respawn_in))]);
        }))];
      });
  }

  /* 물건 ---------------------------------------------------------------- */

  function objects(data) {
    var rows = list(data.objects);
    var oc = data.object_counts || {};
    var total = typeof oc.total === 'number' ? oc.total : (data.counts && data.counts.objects);
    if (!rows.length && !total) {
      return [R.note(t('live.no_objects'))];
    }
    var out = heading('live.objects', rows.length, total, data.truncated && data.truncated.objects);
    ['floor', 'fixed', 'container'].forEach(function (kind) {
      var mine = rows.filter(function (o) { return o.kind === kind; });
      var n = typeof oc[kind] === 'number' ? oc[kind] : mine.length;
      if (!n) {
        return;
      }
      out.push(A.el('p', { class: 'sub', text: t('room.' + (kind === 'container' ? 'containers' : kind)) + ' (' + n + ')' }));
      out.push(objectList(mine));
    });
    var other = rows.filter(function (o) { return ['floor', 'fixed', 'container'].indexOf(o.kind) === -1; });
    if (other.length) {
      out.push(A.el('p', { class: 'sub', text: t('live.other_kind') + ' (' + other.length + ')' }));
      out.push(objectList(other));
    }
    return out;
  }

  function objectList(rows) {
    return A.el('ul', { class: 'room-list' }, R.group(rows, function (o) { return nameOf(o.name); }).map(function (g) {
      var n = g.rows.reduce(function (sum, o) { return sum + (typeof o.quantity === 'number' && o.quantity > 1 ? o.quantity : 1); }, 0);
      var trap = g.rows[0].trap;
      return item(g.key, [n > 1 ? A.el('span', { class: 'count', text: t('room.count', { n: n }) }) : null,
        fact(g.rows.map(function (o) { return cellText(o.cell); }).join(', ')),
        trap && typeof trap === 'object' ? fact(t(trap.armed ? 'live.trap_armed' : 'live.trap_sprung')) : null]);
    }));
  }

  /* 방 모양 ------------------------------------------------------------- */

  function layout(d, data) {
    var lay = data.layout;
    if (lay === undefined) {
      return [];
    }
    if (!lay || !lay.document || typeof lay.document !== 'object') {
      return [R.note(t('live.layout_none'))];
    }
    var doc = lay.document;
    var at = R.layout.board();
    // 게임이 주는 문서는 열린 출구만 담고 막힌 출구 칸은 blocked 에 넣어 둔다
    R.layout.marks(at, doc, function () { return false; });
    list(data.players).forEach(function (p) { at.add(p.cell, 'player', nameOf(p.display_name)); });
    list(data.monsters).forEach(function (m) { at.add(m.cell, m.is_npc ? 'npc' : 'monster', nameOf(m.name)); });
    list(data.objects).forEach(function (o) { at.add(o.cell, 'item', nameOf(o.name)); });
    var key = d.room.id;
    cells[key] = cells[key] || { cell: null };
    var source = R.named('live.source.', lay.source) + (lay.live === false ? ' · ' + t('live.layout_computed') : '');
    return [A.el('h4', { text: t('live.layout') }), R.note(source)].concat(R.layout.drawing(at, doc, cells[key], t('live.layout')));
  }

  /* 그리기 -------------------------------------------------------------- */

  function render(d, data) {
    var monsters = list(data.monsters).filter(function (m) { return m.is_alive !== false; });
    var npcs = monsters.filter(function (m) { return m.is_npc; });
    var beasts = monsters.filter(function (m) { return !m.is_npc; });
    var total = data.counts && data.counts.monsters;
    var cut = data.truncated && data.truncated.monsters;
    var out = players(data).concat(combats(data, monsters), dialogues(data));
    if (!monsters.length && !total) {
      out.push(R.note(t('live.no_creatures')));
    } else {
      if (cut) {
        out.push(R.note(t('live.truncated_monsters', { shown: monsters.length, total: total })));
      }
      if (npcs.length) {
        out = out.concat(A.el('h4', { text: t('room.npcs') + ' (' + npcs.length + ')' }), creatures(npcs, monsters, 'npc'));
      }
      if (beasts.length) {
        out = out.concat(A.el('h4', { text: t('room.monsters') + ' (' + beasts.length + ')' }), creatures(beasts, monsters, 'mon'));
      }
    }
    return out.concat(fallen(data), objects(data), layout(d, data));
  }

  return { isRich: isRich, render: render, nameOf: nameOf };
}());
