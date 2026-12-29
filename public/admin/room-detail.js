/*
 * 관리 화면 월드맵: 방 상세. 지도의 방 행(map 응답)과 저장된 값(월드 리소스)을 사람이 읽는 모양으로 그린다.
 *
 * 방을 누르면 rooms/{id} 상세 하나와, 지도 행의 수가 0 이 아닐 때만 그 방의 몬스터·물건·플레이어 목록을
 * 좌표·방 id 필터로 받는다. 통로(room_connections)는 늘 받고, 세력 이름표는 처음 한 번만 받는다.
 * 실시간 방 정보는 room-live.js, 방 모양 격자는 room-layout.js 가 그린다. 서버 글자는 textContent 로만 넣는다.
 */

'use strict';

var AdminRoom = (function () {
  var A = Admin;
  var t = A.text;
  var DIRS = [['north', 0, 1], ['east', 1, 0], ['south', 0, -1], ['west', -1, 0]];
  var factionNames = null;
  var view = { id: null, data: null, ctx: null, open: {}, cell: null };

  /* 값 풀기 ------------------------------------------------------------- */

  /* DB 의 JSON 문자열 열(blocked_exits, tags, layout, stats, properties)은 문자열로 온다. 읽지 못하면 undefined */
  function parse(value) {
    if (typeof value !== 'string') {
      return value;
    }
    try {
      return JSON.parse(value);
    } catch (error) {
      return undefined;
    }
  }

  function list(value) {
    var parsed = parse(value);
    return Array.isArray(parsed) ? parsed : [];
  }

  function object(value) {
    var parsed = parse(value);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  }

  function otherLocale() {
    return A.state.locale === 'ko' ? 'en' : 'ko';
  }

  /* 행의 name_en·name_ko 처럼 언어별 열: 지금 화면 언어, 없으면 다른 언어 */
  function pick(row, base) {
    return row[base + '_' + A.state.locale] || row[base + '_' + otherLocale()] || '';
  }

  /* 게임이 주는 언어별 dict({en, ko}) */
  function pickDict(dict) {
    if (!dict || typeof dict !== 'object') {
      return dict ? String(dict) : '';
    }
    var first = Object.keys(dict).map(function (k) { return dict[k]; }).filter(Boolean)[0];
    return dict[A.state.locale] || dict[otherLocale()] || first || '';
  }

  /* 코드의 이름. 문구 표에 없으면 받은 값 그대로 */
  function named(prefix, code) {
    if (code === null || code === undefined || code === '') {
      return '';
    }
    return t(prefix + code) || String(code);
  }

  function typeName(code) {
    return named('room.type.', code);
  }

  function dirName(code) {
    return named('room.dir.', code);
  }

  function propName(sprite) {
    var raw = String(sprite || '');
    var key = raw.replace(/^prop\//, '').replace(/_[nsew]$/, '');
    if (raw.indexOf('prop/') !== 0 || !Object.prototype.hasOwnProperty.call(window.ADMIN_PROP_KO || {}, key)) {
      return raw;
    }
    if (A.state.locale === 'ko') {
      return window.ADMIN_PROP_KO[key];
    }
    var words = key.replace(/_/g, ' ');
    return words.charAt(0).toUpperCase() + words.slice(1);
  }

  function coord(x, y) {
    return '(' + x + ', ' + y + ')';
  }

  function cellOf(x, y) {
    return x === null || x === undefined || y === null || y === undefined ? null : [Number(x), Number(y)];
  }

  function cellText(cell) {
    return cell ? coord(cell[0], cell[1]) : t('room.cell.auto');
  }

  function errorOf(result) {
    var code = (result.body && result.body.error && result.body.error.code) || 'UNKNOWN';
    return t('error.' + code) || code;
  }

  /* 조각 ---------------------------------------------------------------- */

  function part(key, title, children) {
    return A.el('section', { class: 'room-part', 'data-part': key }, [A.el('h3', { text: title })].concat(children));
  }

  function note(text) {
    return A.el('p', { class: 'note', text: text });
  }

  function chips(names) {
    if (!names.length) {
      return A.el('span', { class: 'note', text: t('room.none') });
    }
    return A.el('span', { class: 'chips' }, names.map(function (name) {
      return A.el('span', { class: 'chip', text: name });
    }));
  }

  function raw(key, value) {
    return A.el('details', { class: 'raw', 'data-key': key }, [
      A.el('summary', { text: t('room.raw') }),
      A.el('pre', { class: 'result', text: JSON.stringify(value, null, 2) })
    ]);
  }

  function copyId(id) {
    function done(ok) {
      A.message(ok ? t('room.copied') : t('room.copy_failed', { id: id }), !ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(id).then(function () { done(true); }, function () { done(false); });
    } else {
      done(false);
    }
  }

  function idButton(id) {
    return A.el('button', { type: 'button', class: 'room-id', title: t('room.id_copy'), 'aria-label': t('room.id_copy') + ' ' + id,
      text: id, onclick: function () { copyId(id); } });
  }

  function titlePart(d) {
    var parts = [coord(d.room.x, d.room.y), typeName(d.row.room_type || d.room.room_type)];
    if (d.room.altar) {
      parts.push('◆ ' + (t('map.altar.' + d.room.altar) || d.room.altar));
    }
    return A.el('div', { class: 'room-head' }, [
      A.el('h2', { tabindex: '-1', text: parts.join(' · ') }),
      idButton(d.row.id || d.room.id)
    ]);
  }

  function textPart(d) {
    var main = d.row['description_' + A.state.locale];
    var other = d.row['description_' + otherLocale()];
    if (!main && !other) {
      return note(t('room.no_text'));
    }
    return A.el('div', { class: 'room-text' }, [
      A.el('p', { class: 'lead', lang: main ? A.state.locale : otherLocale(), text: main || other }),
      main && other ? A.el('p', { class: 'other', lang: otherLocale(), text: other }) : null
    ].filter(Boolean));
  }

  function exitsPart(d, ctx) {
    var blocked = list(d.row.blocked_exits);
    var known = DIRS.map(function (dir) { return dir[0]; });
    var rose = A.el('div', { class: 'compass' }, [A.el('div', { class: 'exit-center', text: coord(d.room.x, d.room.y) })]);
    DIRS.forEach(function (dir) {
      var nx = d.room.x + dir[1];
      var ny = d.room.y + dir[2];
      var next = ctx.roomAt(nx, ny);
      var status = blocked.indexOf(dir[0]) !== -1 ? 'blocked' : (next ? 'open' : 'none');
      var mark = { open: '✓', blocked: '✕', none: '–' }[status];
      var kids = [A.el('span', { class: 'dir-name', text: dirName(dir[0]) }),
        A.el('span', { class: 'dir-state', text: mark + ' ' + t('room.exit.' + status) })];
      if (next) {
        kids.push(A.el('button', { type: 'button', class: 'link', text: coord(nx, ny),
          'aria-label': dirName(dir[0]) + ': ' + t('room.exit.go', { x: nx, y: ny }),
          onclick: function () { ctx.open(next, true); } }));
      }
      rose.appendChild(A.el('div', { class: 'exit exit-' + dir[0] + ' ' + status }, kids));
    });
    var odd = blocked.filter(function (b) { return known.indexOf(b) === -1; });
    return part('exits', t('room.exits'), [rose,
      odd.length ? note(t('map.blocked') + ': ' + odd.join(', ')) : null,
      A.el('h4', { text: t('room.passages') }), passages(d, ctx)].filter(Boolean));
  }

  function passages(d, ctx) {
    if (d.passages.error) {
      return note(t('room.failed', { error: d.passages.error }));
    }
    if (!d.passages.rows.length) {
      return note(t('room.passages.none'));
    }
    return A.el('ul', { class: 'room-list' }, d.passages.rows.map(function (p) {
      var target = ctx.roomAt(p.to_x, p.to_y);
      if (!target) {
        return A.el('li', { text: coord(p.to_x, p.to_y) + ' · ' + t('room.passage.missing') });
      }
      return A.el('li', {}, [A.el('button', { type: 'button', class: 'link', text: coord(p.to_x, p.to_y),
        'aria-label': t('room.exit.go', { x: p.to_x, y: p.to_y }), onclick: function () { ctx.open(target, true); } }),
      ' ' + typeName(target.room_type)]);
    }));
  }

  function tagsPart(d) {
    var tags = list(d.row.tags).map(function (tag) { return named('room.tag.', tag); });
    var factions = d.room.factions || {};
    var names = Object.keys(factions).map(function (id) {
      var row = factionNames && factionNames[id];
      var name = row ? pick(row, 'name') : named('room.faction.', id);
      return name + ' ' + factions[id];
    });
    return part('tags', t('room.tags'), [chips(tags), A.el('h4', { text: t('room.factions') }), chips(names)]);
  }

  /* 사람과 몬스터 -------------------------------------------------------- */

  function group(rows, keyOf) {
    var groups = [];
    var byKey = {};
    rows.forEach(function (row) {
      var key = keyOf(row);
      if (!byKey[key]) {
        byKey[key] = { key: key, rows: [] };
        groups.push(byKey[key]);
      }
      byKey[key].rows.push(row);
    });
    return groups;
  }

  function line(name, count, facts) {
    var kids = [A.el('span', { class: 'nm', text: name })];
    if (count > 1) {
      kids.push(A.el('span', { class: 'count', text: t('room.count', { n: count }) }));
    }
    facts.filter(Boolean).forEach(function (fact) {
      kids.push(A.el('span', { class: 'fact', text: fact }));
    });
    return A.el('li', {}, kids);
  }

  function block(title, items) {
    return items.length ? [A.el('h4', { text: title }), A.el('ul', { class: 'room-list' }, items)] : [];
  }

  function hpText(values) {
    var known = values.filter(function (v) { return v !== undefined && v !== null; });
    return known.length ? t('room.hp', { hp: known.join(', ') }) : '';
  }

  /* 서버가 is_npc(이름 있는 NPC 이거나 대사 스크립트가 있음)를 주면 그 값, 없으면 행으로 짐작한다 */
  function isNpc(row) {
    if (row.is_npc !== undefined && row.is_npc !== null) {
      return Boolean(row.is_npc);
    }
    return Boolean(row.npc_key) || Boolean(object(row.properties).exchange_config);
  }

  function creatureLines(rows) {
    return group(rows, function (r) { return [pick(r, 'name'), r.monster_type, r.behavior].join('|'); }).map(function (g) {
      var first = g.rows[0];
      return line(pick(first, 'name'), g.rows.length, [
        hpText(g.rows.map(function (r) { return object(r.stats).current_hp; })),
        named('room.does.', first.behavior),
        named('room.kind.', first.monster_type),
        g.rows.map(function (r) { return cellText(cellOf(r.cell_x, r.cell_y)); }).join(', ')
      ]);
    });
  }

  function peoplePart(d) {
    var kids = [];
    [d.players, d.monsters].forEach(function (source) {
      if (source.error) {
        kids.push(note(t('room.failed', { error: source.error })));
      }
    });
    var players = (d.players.rows || []).map(function (p) {
      return line(p.display_name || p.username || p.id, 1,
        [hpText([object(p.stat_current).hp]), cellText(cellOf(p.last_cell_x, p.last_cell_y))]);
    });
    var monsters = d.monsters.rows || [];
    var alive = monsters.filter(function (m) { return Boolean(m.is_alive); });
    var dead = monsters.filter(function (m) { return !m.is_alive; });
    kids = kids.concat(block(t('room.players'), players),
      block(t('room.npcs'), creatureLines(alive.filter(isNpc))),
      block(t('room.monsters'), creatureLines(alive.filter(function (m) { return !isNpc(m); }))),
      block(t('room.dead'), group(dead, function (r) { return pick(r, 'name'); }).map(function (g) {
        return line(g.key, g.rows.length, []);
      })));
    if (!players.length && !monsters.length && !d.players.error && !d.monsters.error) {
      kids.push(note(t('room.nobody')));
    }
    return part('people', t('room.people'), kids);
  }

  /* 물건 ---------------------------------------------------------------- */

  function quantity(row) {
    var q = object(row.properties).quantity;
    return typeof q === 'number' && q >= 1 ? Math.floor(q) : 1;
  }

  function objectKind(row) {
    var props = object(row.properties);
    if (props.is_container) {
      return 'containers';
    }
    return props.fixed === true ? 'fixed' : 'floor';
  }

  function thingsPart(d) {
    if (d.objects.error) {
      return part('things', t('room.things'), [note(t('room.failed', { error: d.objects.error }))]);
    }
    var rows = d.objects.rows || [];
    var kids = [];
    ['floor', 'fixed', 'containers'].forEach(function (kind) {
      var mine = rows.filter(function (r) { return objectKind(r) === kind; });
      kids = kids.concat(block(t('room.' + kind), group(mine, function (r) { return pick(r, 'name'); }).map(function (g) {
        return line(g.key, g.rows.reduce(function (n, r) { return n + quantity(r); }, 0), []);
      })));
    });
    return part('things', t('room.things'), kids.length ? kids : [note(t('room.no_things'))]);
  }

  /* 받기와 그리기 -------------------------------------------------------- */

  function rows(resource, filter, needed) {
    if (!needed) {
      return Promise.resolve({ rows: [] });
    }
    var query = '?page_size=200' + (filter ? '&filter=' + encodeURIComponent(JSON.stringify(filter)) : '');
    return A.api('GET', '/api/admin/world/' + resource + query).then(function (result) {
      return result.status === 200 ? { rows: result.body.rows || [] } : { rows: [], error: errorOf(result) };
    });
  }

  function loadFactions(room) {
    if (factionNames || !Object.keys(room.factions || {}).length) {
      return Promise.resolve();
    }
    return rows('factions', null, true).then(function (got) {
      if (!got.error) {
        factionNames = {};
        got.rows.forEach(function (row) { factionNames[row.id] = row; });
      }
    });
  }

  /* 상세 하나와 필요한 목록. 상세가 실패하면 알리고 null */
  function load(room) {
    return A.api('GET', '/api/admin/world/rooms/' + encodeURIComponent(room.id)).then(function (result) {
      if (result.status !== 200) {
        A.report(result);
        return null;
      }
      return Promise.all([
        rows('monsters', { x: room.x, y: room.y }, room.creature_count > 0),
        rows('objects', { location_id: room.id }, room.item_count > 0),
        rows('players', { last_room_x: room.x, last_room_y: room.y }, room.player_count > 0),
        rows('room_connections', { from_x: room.x, from_y: room.y }, true),
        loadFactions(room)
      ]).then(function (got) {
        return { room: room, row: result.body.row, monsters: got[0], objects: got[1], players: got[2], passages: got[3] };
      });
    });
  }

  /* 펼친 접기와 고른 칸은 같은 방을 다시 그릴 때 이어진다 */
  function remember(root) {
    A.each('details[data-key]', function (node) {
      view.open[node.getAttribute('data-key')] = node.open;
    }, root);
  }

  function restore(root) {
    A.each('details[data-key]', function (node) {
      node.open = Boolean(view.open[node.getAttribute('data-key')]);
    }, root);
  }

  function draw() {
    var d = view.data;
    var ctx = view.ctx;
    var box = A.el('div', { class: 'box room-detail', 'data-room-detail': d.room.id }, [
      titlePart(d),
      textPart(d),
      AdminRoom.live.part(d, ctx),
      A.el('p', { class: 'stored-label', text: t('room.stored') }),
      A.el('div', { class: 'room-cols' }, [exitsPart(d, ctx), tagsPart(d)]),
      AdminRoom.layout.part(d, view),
      A.el('div', { class: 'room-cols' }, [peoplePart(d), thingsPart(d)]),
      raw('raw-stored', { map: d.room, row: d.row, monsters: d.monsters.rows, objects: d.objects.rows,
        players: d.players.rows, room_connections: d.passages.rows }),
      A.el('div', { class: 'row' }, [ctx.closeButton()])
    ]);
    restore(box);
    return box;
  }

  /* 그린다. 같은 방이면 펼친 것·고른 칸·스크롤을 잇고, 다른 방이면 처음부터 */
  function show(d, ctx, focusTitle) {
    var target = document.querySelector('[data-map-detail]');
    var scroll = window.scrollY;
    if (view.id === d.room.id) {
      remember(target);
    } else {
      view.open = {};
      view.cell = null;
    }
    view.id = d.room.id;
    view.data = d;
    view.ctx = ctx;
    A.fill('[data-map-detail]', draw());
    if (focusTitle) {
      target.querySelector('h2').focus();
    } else {
      window.scrollTo(window.scrollX, scroll);
    }
  }

  /* 언어를 바꾸거나 탭을 다시 열면 받은 값으로 다시 그린다(새 요청 없음) */
  function redraw() {
    if (view.data && document.querySelector('[data-map-detail] [data-room-detail]')) {
      show(view.data, view.ctx, false);
    }
  }

  function forget() {
    view.id = null;
    view.data = null;
  }

  return {
    load: load, show: show, redraw: redraw, forget: forget,
    parse: parse, list: list, object: object, pick: pick, pickDict: pickDict, named: named,
    typeName: typeName, dirName: dirName, propName: propName, coord: coord, cellOf: cellOf,
    isNpc: isNpc, group: group, line: line, block: block, part: part, note: note, raw: raw,
    remember: remember, restore: restore, view: view
  };
}());
