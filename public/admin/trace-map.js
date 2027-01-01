/*
 * 관리 화면 행적: 월드 지도 위의 길. 지나간 방 둘레만 잘라 그린다. 방 칸은 월드맵(map.js)과 같은 모양이다.
 *
 * 칸의 숫자는 머문 차례(목록의 번호와 같다), 바탕의 짙기는 머문 시간, 선의 굵기는 지난 횟수, 선의 색은 접속이다.
 * 끊긴 선은 걷지 않고 옮겨진 곳(부활, 굴에서 나옴, 관리자가 옮김)이다.
 */

'use strict';

var TraceMap = (function () {
  var A = Admin;
  var t = A.text;
  var R = TraceLines;
  var MAX = 34;
  var MIN = 22;
  var NS = 'http://www.w3.org/2000/svg';
  var COLORS = ['#c8a45c', '#5fb0b7', '#b48bd0', '#8fbf6a', '#d98a6a', '#7f9be0', '#c9c4b8'];

  function color(no) { return COLORS[(no - 1) % COLORS.length]; }

  function svg(tag, attrs) {
    var node = document.createElementNS(NS, tag);
    Object.keys(attrs).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    return node;
  }

  function visits(model, only) {
    var stops = {};
    var edges = {};
    var dens = [];
    var first = null;
    model.sessions.forEach(function (s) {
      if (only && s.no !== only) { return; }
      var prev = null;
      var den = null;
      s.groups.forEach(function (g) {
        var p = g.place;
        if (!p) { return; }
        if (p.den) {
          if (!den) { den = { name: p.name, rooms: [], from: g.from, session: s.no, no: g.no }; dens.push(den); }
          den.rooms.push(p.n);
          den.to = g.to;
          return;
        }
        den = null;
        var key = R.placeKey(p);
        first = first || key;
        var stop = stops[key] = stops[key] || { x: p.x, y: p.y, stay: 0, nos: [], session: s.no };
        stop.stay += g.stay;
        if (g.no) { stop.nos.push(g.no); }
        if (prev && R.placeKey(prev) !== key) {
          var jump = Math.abs(prev.x - p.x) + Math.abs(prev.y - p.y) > 1 || ['respawn', 'admin'].indexOf(g.by) !== -1;
          var pair = [R.placeKey(prev), key].sort().join('|') + '|' + s.no;
          var e = edges[pair] = edges[pair] || { a: prev, b: p, n: 0, jump: jump, session: s.no };
          e.n += 1;
        }
        prev = p;
      });
    });
    return { stops: stops, edges: Object.keys(edges).map(function (k) { return edges[k]; }), dens: dens, first: first };
  }

  /* only: 접속 번호 하나만(없으면 모두). pick(key, stop): 칸을 눌렀을 때. width: 그릴 수 있는 폭 */
  function draw(model, worldRooms, only, pick, width) {
    var v = visits(model, only);
    var keys = Object.keys(v.stops);
    if (!keys.length) { return A.el('p', { class: 'note', text: t('trace.map_none') }); }
    var xs = keys.map(function (k) { return v.stops[k].x; });
    var ys = keys.map(function (k) { return v.stops[k].y; });
    var b = { x0: Math.min.apply(null, xs) - 1, x1: Math.max.apply(null, xs) + 1, y0: Math.min.apply(null, ys) - 1, y1: Math.max.apply(null, ys) + 1 };
    var w = b.x1 - b.x0 + 1;
    var h = b.y1 - b.y0 + 1;
    var SIZE = Math.max(MIN, Math.min(MAX, Math.floor((width - 22) / w) - 2));
    var known = {};
    worldRooms.forEach(function (r) { known[r.x + ',' + r.y] = r; });
    var most = Math.max.apply(null, keys.map(function (k) { return v.stops[k].stay; })) || 1;
    var grid = A.el('div', { class: 'trace-grid' });
    grid.style.setProperty('--cell', SIZE + 'px');
    grid.style.gridTemplateColumns = 'repeat(' + w + ', ' + SIZE + 'px)';
    for (var y = b.y1; y >= b.y0; y -= 1) {
      for (var x = b.x0; x <= b.x1; x += 1) {
        cell(x + ',' + y);
      }
    }
    function cell(key) {
      var stop = v.stops[key];
      var room = known[key];
      if (!stop) {
        grid.appendChild(A.el('span', { class: 'trace-cell' + (room ? ' known' : '') }));
        return;
      }
      var nos = stop.nos;
      var label = nos.length > 2 ? nos[0] + '+' + (nos.length - 1) : nos.join('·');
      var node = A.el('button', { type: 'button', class: 'trace-cell been', 'data-place': key,
        title: R.placeName(room ? { x: stop.x, y: stop.y, type: room.room_type } : stop) + '\n' + t('trace.stayed', { n: R.span(stop.stay) }) +
          (nos.length ? '\n' + t('trace.order', { n: nos.join(', ') }) : ''),
        onclick: function () { pick(key, stop); } }, label ? [A.el('b', { text: label })] : []);
      node.style.setProperty('--stay', (12 + 50 * Math.sqrt(stop.stay / most)).toFixed(0) + '%');
      grid.appendChild(node);
    }
    var pitch = SIZE + 2;
    function mid(p) { return [(p.x - b.x0) * pitch + SIZE / 2, (b.y1 - p.y) * pitch + SIZE / 2]; }
    var over = svg('svg', { class: 'trace-lines', width: w * pitch, height: h * pitch, 'aria-hidden': 'true' });
    v.edges.sort(function (m, n) { return n.jump - m.jump; }).forEach(function (e) {
      var p = mid(e.a);
      var q = mid(e.b);
      var shift = ((e.session - 1) % 5 - 2) * 4;
      over.appendChild(svg('line', { x1: p[0] + shift, y1: p[1] + shift, x2: q[0] + shift, y2: q[1] + shift, stroke: color(e.session),
        'stroke-width': e.jump ? 1.5 : Math.min(2 + (e.n - 1) * 0.7, 5), 'stroke-dasharray': e.jump ? '3 5' : 'none', 'stroke-opacity': e.jump ? 0.7 : 0.75,
        'stroke-linecap': 'round' }));
    });
    var wrap = A.el('div', { class: 'trace-map-wrap', tabindex: '0', 'data-first': v.first || '' }, [A.el('div', { class: 'trace-map' }, [over, grid])]);
    var dens = v.dens.map(function (d) {
      var line = A.el('p', { class: 'trace-den' }, [A.el('i', { class: 'trace-dot' }),
        A.el('b', { text: R.nm(d.name) || t('trace.den') }), ' ' + t('trace.den_path', { path: d.rooms.join(' → '), n: R.span((d.to - d.from) / 1000) })]);
      line.firstChild.style.background = color(d.session);
      return line;
    });
    return A.el('div', {}, [wrap, A.el('p', { class: 'note', hidden: 'hidden', 'data-slide': '', text: t('trace.map_slide') })].concat(dens));
  }

  /* 화면에 붙인 뒤 부른다. 지도가 넓어 다 보이지 않으면 처음에 있던 방이 가운데 오게 밀고, 밀 수 있다고 적는다 */
  function settle(root) {
    var wrap = root.querySelector('.trace-map-wrap');
    var node = wrap && root.querySelector('[data-place="' + wrap.getAttribute('data-first') + '"]');
    if (!node) { return; }
    var box = wrap.getBoundingClientRect();
    var at = node.getBoundingClientRect();
    wrap.scrollLeft += at.left - box.left - (box.width - at.width) / 2;
    wrap.scrollTop += at.top - box.top - (box.height - at.height) / 2;
    root.querySelector('[data-slide]').hidden = wrap.scrollWidth <= wrap.clientWidth + 1;
  }

  function highlight(root, key) {
    A.each('.trace-cell.selected', function (n) { n.classList.remove('selected'); }, root);
    var node = key && root.querySelector('[data-place="' + key + '"]');
    if (node) {
      node.classList.add('selected');
      node.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }

  return { draw: draw, settle: settle, highlight: highlight, color: color };
}());
