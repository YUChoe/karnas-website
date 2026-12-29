/*
 * 관리 화면 월드맵 방 상세: 실시간 방 정보. 게임 명령 room_info(실시간 액션)를 누를 때만 보낸다.
 *
 * 응답 data 는 room(id, x, y, room_type, blocked_exits, tags), monsters(id, name{en,ko}, is_alive),
 * objects(id, name{en,ko}) 다. 바뀌는 것(살아 있는 몬스터·NPC, 물건)을 먼저 놓고, 저장된 값과는 다른 점만 적는다.
 * 플레이어·전투·대화·레이아웃 같은 지금 값이 있는 새 응답은 room-live-now.js 가 그린다.
 * 받은 시각을 함께 보이고 [다시 받기]로 다시 묻는다. 지도 자동 갱신은 이 칸을 다시 그리지 않는다.
 */

'use strict';

AdminRoom.live = (function () {
  var A = Admin;
  var t = A.text;
  var R = AdminRoom;
  var got = {};
  var seq = 0;

  function names(items, nameOf) {
    return R.group(items, nameOf).map(function (g) {
      return g.key + (g.rows.length > 1 ? ' ' + t('room.count', { n: g.rows.length }) : '');
    }).join(', ');
  }

  function counted(items, nameOf) {
    return R.group(items, nameOf).map(function (g) { return R.line(g.key, g.rows.length, []); });
  }

  function liveName(item) {
    return R.pickDict(item.name);
  }

  function storedName(row) {
    return R.pick(row, 'name');
  }

  function dirs(value) {
    var list = R.list(value).slice().sort();
    return list.length ? list.map(R.dirName).join(', ') : t('room.none');
  }

  /* 같은 것을 되풀이하지 않게 저장된 값과 다른 점만 모은다 */
  function differences(d, data) {
    var out = [];
    var room = data.room || {};
    var row = d.row;
    function ids(items) { return items.map(function (i) { return i.id; }); }
    function compare(live, stored) {
      var liveIds = ids(live);
      var storedIds = ids(stored);
      var onlyLive = live.filter(function (i) { return storedIds.indexOf(i.id) === -1; });
      var onlySaved = stored.filter(function (i) { return liveIds.indexOf(i.id) === -1; });
      if (onlyLive.length) {
        out.push(t('live.only_live', { names: names(onlyLive, liveName) }));
      }
      if (onlySaved.length) {
        out.push(t('live.only_saved', { names: names(onlySaved, storedName) }));
      }
    }
    if (room.room_type !== undefined && room.room_type !== row.room_type) {
      out.push(t('live.field', { field: t('map.far.type'), value: R.typeName(room.room_type) }));
    }
    if (room.blocked_exits !== undefined && dirs(room.blocked_exits) !== dirs(row.blocked_exits)) {
      out.push(t('live.field', { field: t('map.blocked'), value: dirs(room.blocked_exits) }));
    }
    var liveTags = R.list(room.tags).slice().sort().join(',');
    if (room.tags !== undefined && liveTags !== R.list(row.tags).slice().sort().join(',')) {
      out.push(t('live.field', { field: t('room.tags'),
        value: R.list(room.tags).map(function (tag) { return R.named('room.tag.', tag); }).join(', ') || t('room.none') }));
    }
    if (!d.monsters.error) {
      compare(alive(data.monsters), (d.monsters.rows || []).filter(function (m) { return Boolean(m.is_alive); }));
    }
    if (!d.objects.error) {
      compare(Array.isArray(data.objects) ? data.objects : [], d.objects.rows || []);
    }
    return out;
  }

  function alive(monsters) {
    return (Array.isArray(monsters) ? monsters : []).filter(function (m) { return m.is_alive !== false; });
  }

  function body(d, result) {
    if (result.status !== 200) {
      var code = (result.body && result.body.error && result.body.error.code) || 'UNKNOWN';
      return [R.note(t('room.failed', { error: t('error.' + code) || code }))];
    }
    var data = result.body.data || {};
    var out = [];
    if (data.room && data.room.id && data.room.id !== d.room.id) {
      out.push(R.note(t('live.other_room', { id: data.room.id })));
    }
    if (R.liveNow.isRich(data)) {
      out = out.concat(R.liveNow.render(d, data));
    } else {
      out = out.concat(oldBody(d, data));
    }
    var diff = differences(d, data);
    out.push(A.el('h4', { text: t('live.diff') }));
    out.push(diff.length ? A.el('ul', { class: 'room-list' }, diff.map(function (text) { return A.el('li', { text: text }); }))
      : R.note(t('live.same')));
    out.push(R.raw('raw-live', data));
    return out;
  }

  /* 실시간 값이 없는 옛 서버의 응답 */
  function oldBody(d, data) {
    var out = [];
    var living = alive(data.monsters);
    var fallen = (Array.isArray(data.monsters) ? data.monsters : []).filter(function (m) { return m.is_alive === false; });
    var objects = Array.isArray(data.objects) ? data.objects : [];
    out = out.concat(living.length ? R.block(t('live.alive') + ' (' + living.length + ')', counted(living, liveName))
      : [R.note(t('live.no_creatures'))]);
    out = out.concat(R.block(t('live.dead'), counted(fallen, liveName)));
    // 물건은 잘 바뀌지 않는다. 저장된 물건과 같으면 수만 적고 목록은 되풀이하지 않는다
    var storedIds = (d.objects.rows || []).map(function (o) { return o.id; }).sort().join(',');
    var sameObjects = !d.objects.error && objects.length &&
      objects.map(function (o) { return o.id; }).sort().join(',') === storedIds;
    if (sameObjects) {
      out.push(R.note(t('live.objects_same', { n: objects.length })));
    } else {
      out = out.concat(objects.length ? R.block(t('live.objects') + ' (' + objects.length + ')', counted(objects, liveName))
        : [R.note(t('live.no_objects'))]);
    }
    out.push(R.note(t('live.not_sent')));
    return out;
  }

  function part(d, ctx) {
    var mine = got[d.room.id];
    var button = A.el('button', { class: 'button', type: 'button', 'data-live-load': '',
      text: mine ? t('live.reload') : t('live.load'), onclick: function () { ask(d, ctx, button); } });
    var kids = [A.el('div', { class: 'live-head' }, [A.el('h3', { text: t('map.room_info') }), button])];
    if (!mine) {
      kids.push(R.note(t('live.hint')));
    } else {
      var time = mine.at.toLocaleTimeString(A.state.locale === 'ko' ? 'ko-KR' : 'en-GB');
      kids.push(A.el('p', { class: 'live-at', text: t('live.at', { time: time }) }));
      kids = kids.concat(body(d, mine.result));
    }
    return A.el('section', { class: 'room-part live', 'data-part': 'live' }, kids);
  }

  /* 이 칸만 바꿔 그린다. 늦게 온 앞 응답은 버리고, 그새 다른 방을 열었으면 그리지 않는다 */
  function ask(d, ctx, button) {
    seq += 1;
    var mine = seq;
    // 누른 버튼은 꺼지면서 초점을 잃으므로 먼저 기억한다
    var hadFocus = document.activeElement === button;
    button.disabled = true;
    button.textContent = t('pending.game');
    ctx.ask(d.room).then(function (result) {
      if (mine !== seq) {
        return;
      }
      got[d.room.id] = { at: new Date(), result: result };
      var cur = R.view.data;
      var box = document.querySelector('[data-map-detail] [data-room-detail]');
      if (!box || !cur || cur.room.id !== d.room.id || box.getAttribute('data-room-detail') !== d.room.id) {
        return;
      }
      var node = box.querySelector('[data-part="live"]');
      R.remember(node);
      var fresh = part(cur, R.view.ctx);
      R.restore(fresh);
      node.parentNode.replaceChild(fresh, node);
      if (hadFocus) {
        fresh.querySelector('[data-live-load]').focus();
      }
    });
  }

  return { part: part };
}());
