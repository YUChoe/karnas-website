/*
 * 관리 화면 행적: 계정 상세의 "행적" 단추로 열리는 화면. 날짜, 요약, 거르기, 지도, 시간 순서 목록.
 *
 * GET  /api/admin/accounts/{id}/trace?tz=            날짜 목록(접속 횟수, 시간, 자세한 기록인지)
 * GET  /api/admin/accounts/{id}/trace/{날짜}?tz=     그 하루의 줄 500개. after 로 이어 받고 q 로 찾는다
 * POST /api/admin/accounts/{id}/trace/{날짜}/reveal  귓속말의 글. 까닭이 감사 기록에 남는다
 *
 * 요약과 24시간 막대는 서버가 하루 전체로 센 값이고, 지도와 목록은 받은 줄까지다.
 */

'use strict';

(function () {
  var A = Admin;
  var t = A.text;
  var L = TraceLines;
  var CATS = ['fight', 'item', 'talk', 'chat', 'etc', 'web', 'fail'];
  var HIDE = ['[data-form="search"]', '[data-account-list]', '[data-account-detail]', '[data-view="accounts"] > details', '[data-view="accounts"] > h1'];
  var view = blank(null, '');

  function blank(id, name) {
    return { id: id, name: name, days: [], map: [], from: null, date: null, busy: false };
  }

  /* 하루를 새로 열 때 비우는 것 */
  function clearDay(date) {
    Object.assign(view, { date: date, rows: [], next: null, summary: null, sessions: [], skipped: null, guess: false, whispers: null, reason: '',
      asking: null, cats: null, q: '', hits: null, session: 0, model: null });
  }

  function root() { return document.querySelector('[data-trace]'); }

  function others(hidden) {
    HIDE.forEach(function (s) { document.querySelector(s).style.display = hidden ? 'none' : ''; });
  }

  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }

  /* 그날의 시간대(분). 서버가 이 시간대의 하루로 자른다 */
  function zone(date) { return -new Date(date + 'T00:00:00').getTimezoneOffset(); }

  function url(date, query) {
    var path = '/api/admin/accounts/' + encodeURIComponent(view.id) + '/trace';
    return path + (date ? '/' + date : '') + '?tz=' + zone(date || today()) + (query || '');
  }

  /* 답이 오기 전에 다른 사람이나 다른 날을 열었으면 버린다 */
  function get(path, use) {
    var id = view.id;
    var date = view.date;
    return A.api('GET', path).then(function (got) {
      if (view.id !== id || view.date !== date) { return false; }
      if (got.status !== 200) { A.report(got); return false; }
      A.message('', false);
      use(got.body);
      return true;
    });
  }

  /* on: 처음 열 날짜(없으면 마지막 날), at: 그 시각의 줄로 간다, from: 돌아갈 사람 */
  function open(id, name, on, at, from) {
    view = blank(id, name);
    view.from = from || null;
    clearDay(null);
    return Promise.all([get(url(null), function (body) { view.days = body.days; }), A.api('GET', '/api/admin/world/map')]).then(function (got) {
      if (!got[0] || view.id !== id) { return; }
      view.map = (got[1].body && got[1].body.rooms) || [];
      others(true);
      root().hidden = false;
      var date = on || (view.days.length ? view.days[view.days.length - 1].date : null);
      if (!date) { render(); return; }
      return day(date).then(function () {
        window.scrollTo(0, 0);
        if (at) { return until(function (last) { return last >= at; }).then(function () { TraceList.seek(at); }); }
      });
    });
  }

  function close() {
    root().hidden = true;
    root().textContent = '';
    others(false);
    view = blank(null, '');
  }

  function day(date, guess) {
    clearDay(date);
    return get(url(date, guess ? '&guess=1' : ''), function (body) {
      Object.assign(view, { rows: body.rows, next: body.next, summary: body.summary, sessions: body.sessions, skipped: body.skipped, guess: !!guess });
      render();
    });
  }

  function times(n) { return t(n === 1 ? 'trace.sum.session' : 'trace.sum.sessions', { n: n }); }

  function more() {
    if (view.next === null || view.busy) { return Promise.resolve(false); }
    view.busy = true;
    return get(url(view.date, '&after=' + view.next + (view.guess ? '&guess=1' : '')), function (body) {
      view.rows = view.rows.concat(body.rows);
      view.next = body.next;
    }).then(function (ok) { view.busy = false; return ok; });
  }

  /* 받은 마지막 줄이 enough 를 채울 때까지 이어 받는다 */
  function until(enough) {
    var last = view.rows[view.rows.length - 1];
    if (view.next === null || !last || enough(L.ms(last), last.i)) { render(); return Promise.resolve(); }
    return more().then(function (ok) { return ok ? until(enough) : render(); });
  }

  /* 두 언어의 이름은 서버가, 화면의 글(까닭, 결과)과 연 귓속말은 여기서 찾는다. 받지 않은 줄에 맞는 것이 있으면 거기까지 받는다 */
  function find(q) {
    view.q = q;
    view.hits = null;
    if (!q) { render(); return Promise.resolve(); }
    return get(url(view.date, '&q=' + encodeURIComponent(q)), function (body) {
      view.hits = {};
      body.rows.forEach(function (r) { view.hits[r.i] = true; });
      view.lastHit = body.rows.length ? body.rows[body.rows.length - 1].i : 0;
    }).then(function (ok) { return ok ? until(function (_at, i) { return i >= view.lastHit; }) : render(); });
  }

  function reveal(reason) {
    var date = view.date;
    var id = view.id;
    return A.api('POST', '/api/admin/accounts/' + encodeURIComponent(id) + '/trace/' + date + '/reveal', { reason: reason, tz: zone(date) }).then(function (got) {
      if (view.id !== id || view.date !== date) { return; }
      if (got.status !== 200) { A.report(got); return; }
      view.whispers = {};
      got.body.rows.forEach(function (r) { view.whispers[r.i] = r.text; });
      view.reason = reason;
      view.asking = null;
      render();
    });
  }

  /* 화면 조각 -------------------------------------------------------------- */

  function button(label, handler, pressed) {
    var b = A.el('button', { class: 'button', type: 'button', text: label, onclick: handler });
    if (pressed !== undefined) { b.setAttribute('aria-pressed', pressed ? 'true' : 'false'); }
    return b;
  }

  function weekday(date) {
    return new Date(date + 'T00:00:00').toLocaleDateString(A.state.locale === 'ko' ? 'ko-KR' : 'en-GB', { month: 'short', day: 'numeric', weekday: 'short' });
  }

  function dates() {
    var list = view.days.map(function (d) {
      var b = button('', function () { day(d.date); }, d.date === view.date);
      b.setAttribute('data-date', d.date);
      b.appendChild(A.el('b', { text: weekday(d.date) }));
      b.appendChild(A.el('small', { text: d.sessions ? times(d.sessions) + ', ' + L.span(d.seconds) : t('trace.cat.web') }));
      if (!d.detail) { b.appendChild(A.el('small', { class: 'trace-old', text: t('trace.old_mark') })); }
      return b;
    });
    // 목록은 최근 30일이다. 그보다 앞선 날은 날짜를 골라 연다
    var other = A.el('input', { type: 'date', max: today(), value: view.date || '', 'aria-label': t('trace.pick_day') });
    other.addEventListener('change', function () { if (other.value) { day(other.value); } });
    return A.el('div', { class: 'trace-dates' }, [A.el('div', { class: 'trace-days', role: 'group', 'aria-label': t('trace.days') }, list),
      A.el('label', { class: 'trace-other note' }, [t('trace.pick_day'), other])]);
  }

  function fact(label, value, sub) {
    return A.el('div', { class: 'trace-fact' }, [A.el('span', { text: label }), A.el('b', { text: value })].concat(sub ? [A.el('small', { text: sub })] : []));
  }

  function summary(s) {
    var none = t('trace.unknown');
    var out = ['won', 'fled', 'lost'].filter(function (k) { return s[k]; }).map(function (k) { return t('trace.sum.' + k, { n: s[k] }); }).join(' · ');
    return A.el('div', { class: 'trace-facts' }, [
      fact(t('trace.sum.play'), L.span(s.seconds), times(view.sessions.length)),
      fact(t('trace.sum.rooms'), s.known || s.guess ? String(s.rooms) : none, s.guess ? t('trace.guessed') : ''),
      fact(t('trace.sum.fights'), s.known ? String(s.fights) : none, out),
      fact(t('trace.sum.deaths'), String(s.deaths)),
      fact(t('trace.sum.silver'), s.known ? '+' + s.plus + ' / −' + s.minus : none),
      fact(t('trace.sum.quests'), s.known ? String(s.quests) : none),
      fact(t('trace.sum.chats'), String(s.chats))
    ]);
  }

  /* 하루 24시간 위의 접속 구간. 누르면 그 접속만 */
  function clock() {
    var start = new Date(view.date + 'T00:00:00').getTime();
    var bar = A.el('div', { class: 'trace-clock' });
    view.sessions.forEach(function (s, i) {
      var from = new Date(s.from).getTime();
      var to = new Date(s.to).getTime();
      var b = A.el('button', { type: 'button', title: L.hhmm(from) + '–' + L.hhmm(to), 'aria-label': t('trace.session', { n: i + 1 }), onclick: function () { only(i + 1); } });
      var left = Math.min(100, (from - start) / 864000);
      // 짧거나 하루 끝에 붙은 접속도 테두리 안에 5px 로 보인다
      b.style.left = 'min(' + left.toFixed(2) + '%, calc(100% - 5px))';
      b.style.width = 'max(5px, ' + Math.min(100 - left, (to - from) / 864000).toFixed(2) + '%)';
      b.style.background = TraceMap.color(i + 1);
      bar.appendChild(b);
    });
    return A.el('div', {}, [bar, A.el('div', { class: 'trace-hours', 'aria-hidden': 'true' }, [0, 3, 6, 9, 12, 15, 18, 21, 24].map(function (h) {
      return A.el('span', { text: String(h) });
    }))]);
  }

  /* 접속 하나만. 아직 받지 않은 접속이면 끝까지 이어 받는다 */
  function only(no) {
    view.session = view.session === no ? 0 : no;
    var end = view.session ? new Date(view.sessions[no - 1].to).getTime() : 0;
    return until(function (last) { return last >= end; });
  }

  function has(line, cat) { return line.cat === cat || line.also === cat; }

  function shown(line) {
    if (view.cats && !has(line, view.cats)) { return false; }
    if (!view.q) { return true; }
    if (view.hits && (line.ids || []).some(function (i) { return view.hits[i]; })) { return true; }
    var whisper = line.hidden && view.whispers ? view.whispers[line.i] : '';
    return [line.lead, line.text, line.sub, line.aside, whisper].join(' ').toLowerCase().indexOf(view.q.toLowerCase()) !== -1;
  }

  function filters(sessions) {
    var counts = {};
    var all = 0;
    sessions.forEach(function (s) {
      s.groups.forEach(function (g) {
        g.lines.forEach(function (line) {
          all += 1;
          CATS.forEach(function (c) { if (has(line, c)) { counts[c] = (counts[c] || 0) + 1; } });
        });
      });
    });
    var row = A.el('div', { class: 'row trace-filter' }, [button(t('trace.all') + ' ' + all, function () { view.cats = null; render(); }, !view.cats)].concat(
      CATS.filter(function (c) { return counts[c] || view.cats === c; }).map(function (c) {
        return button(t('trace.cat.' + c) + ' ' + (counts[c] || 0), function () { view.cats = view.cats === c ? null : c; render(); }, view.cats === c);
      })));
    var input = A.el('input', { type: 'search', value: view.q, placeholder: t('trace.find'), 'aria-label': t('trace.find') });
    input.addEventListener('change', function () { find(input.value.trim()); });
    row.appendChild(input);
    return row;
  }

  /* 지도의 칸을 눌렀다. 그 방에 머문 차례를 모두 적고 첫 자리로 간다 */
  function pick(key, stop) {
    var box = root().querySelector('[data-stop]');
    box.textContent = '';
    box.hidden = false;
    var room = view.map.filter(function (r) { return r.x + ',' + r.y === key; })[0];
    box.appendChild(A.el('b', { text: L.placeName({ x: stop.x, y: stop.y, type: room ? room.room_type : stop.type }) }));
    box.appendChild(document.createTextNode(' · ' + (stop.nos.length ? t('trace.stayed', { n: L.span(stop.stay) }) + ' · ' + t('trace.order_head') : t('trace.only_passed'))));
    stop.nos.forEach(function (no) { box.appendChild(TraceList.link(String(no), function () { TraceList.goTo(no); })); });
    TraceList.select(key, null);
    A.each('.trace-group[data-at="' + key + '"]', function (n) { n.classList.add('selected'); }, root());
    if (stop.nos.length && window.matchMedia('(min-width: 60.01rem)').matches) {
      TraceList.scrollTo(root().querySelector('.trace-group[data-no="' + stop.nos[0] + '"]') || root());
    }
  }

  function sessionButtons() {
    return A.el('div', { class: 'row trace-sessions' }, [button(t('trace.all_day'), function () { view.session = 0; render(); }, !view.session)].concat(
      view.sessions.map(function (_s, i) {
        var b = button(t('trace.session', { n: i + 1 }), function () { only(i + 1); }, view.session === i + 1);
        b.insertBefore(A.el('i', { class: 'trace-dot' }), b.firstChild);
        b.firstChild.style.background = TraceMap.color(i + 1);
        return b;
      })));
  }

  function mapSide(width) {
    var drawn = view.summary.known || view.summary.guess;
    return A.el('div', { class: 'trace-left' }, [sessionButtons()].concat(drawn ? [
      TraceMap.draw(view.model, view.map, view.session, pick, width),
      A.el('p', { class: 'trace-stop', hidden: 'hidden', 'data-stop': '' }),
      A.el('p', { class: 'note', text: t('trace.map_note') })] : []));
  }

  function listSide(sessions) {
    var ui = { shown: shown, filtering: !!(view.cats || view.q), whispers: view.whispers, asking: view.asking, reveal: reveal,
      ask: function (i) { view.asking = i; render(); var input = root().querySelector('.trace-ask input'); if (input) { input.focus({ preventScroll: true }); } },
      openOther: function (id, name, at) { open(id, name, view.date, at, { id: view.id, name: view.name, date: view.date, at: at }); } };
    var nodes = sessions.map(function (s, i) { return TraceList.sessionNode(s, ui, view.next !== null && i === sessions.length - 1); }).filter(Boolean);
    if (!nodes.length) { nodes.push(A.el('p', { class: 'note', text: t('trace.no_match') })); }
    if (view.next !== null) {
      nodes.push(A.el('div', { class: 'trace-more' }, [button(t('trace.more'), function () { more().then(render); })]));
    }
    return A.el('div', { class: 'trace-right' }, [filters(sessions), A.el('div', { class: 'trace-list' }, nodes)]);
  }

  /* 화면의 끝에 적는 것: 뺀 줄과 읽지 못한 줄의 수 */
  function footnotes() {
    var m = view.model;
    var bad = view.skipped.unknown + view.skipped.broken;
    return [m.steps ? t('trace.steps', { n: m.steps }) : '', m.noise ? t('trace.noise', { n: m.noise }) : '',
      bad ? t('trace.skipped', { n: bad, unknown: view.skipped.unknown, broken: view.skipped.broken }) : ''].filter(Boolean).join(' ');
  }

  function render() {
    if (!view.id) { return; }
    var box = root();
    var old = box.querySelector('.trace-list');
    var kept = old ? old.scrollTop : 0;
    var page = window.scrollY;
    box.textContent = '';
    box.appendChild(A.el('div', { class: 'row' }, [button(t('trace.back'), close)].concat(view.from ? [button(t('trace.return', { name: view.from.name }), function () {
      open(view.from.id, view.from.name, view.from.date, view.from.at);
    })] : [], [A.el('h1', { text: t('trace.title', { name: view.name }) })])));
    box.appendChild(A.el('p', { class: 'note', text: t('trace.audited') }));
    if (!view.days.length) { box.appendChild(A.el('p', { class: 'note', text: t('trace.none') })); }
    box.appendChild(dates());
    if (!view.summary) { return; }
    if (!view.rows.length) { box.appendChild(A.el('p', { class: 'notice trace-notice', text: t('trace.empty_day', { date: weekday(view.date) }) })); return; }
    var s = view.summary;
    view.model = TraceRows.build(view.rows);
    if (!s.known && view.sessions.length) {
      box.appendChild(A.el('p', { class: 'notice trace-notice' }, [t(s.guess ? 'trace.guess_note' : 'trace.old_note') + ' ',
        button(t(s.guess ? 'trace.guess_off' : 'trace.guess_on'), function () { day(view.date, !s.guess); })]));
    }
    if (view.whispers) {
      box.appendChild(A.el('p', { class: 'notice trace-notice', text: t('trace.whisper_opened', { n: Object.keys(view.whispers).length, reason: view.reason }) }));
    }
    box.appendChild(summary(s));
    box.appendChild(clock());
    if (view.next !== null) {
      box.appendChild(A.el('p', { class: 'note', 'data-partial': '', text: t('trace.more_note', { at: L.hhmm(L.ms(view.rows[view.rows.length - 1])) }) }));
    }
    var sessions = view.model.sessions.filter(function (x) { return !view.session || x.no === view.session; });
    var wide = window.matchMedia('(min-width: 60.01rem)').matches;
    var known = s.known || s.guess;
    box.appendChild(A.el('div', { class: 'trace-main' + (known ? '' : ' one') }, [mapSide(wide ? (box.clientWidth - 20) / 2 : box.clientWidth), listSide(sessions)]));
    var note = footnotes();
    if (note) { box.appendChild(A.el('p', { class: 'note', text: note })); }
    TraceMap.settle(box);
    var picked = box.querySelector('.trace-days [aria-pressed="true"]');
    if (picked) { picked.parentNode.scrollLeft = picked.offsetLeft - picked.parentNode.offsetLeft - 60; }
    box.querySelector('.trace-list').scrollTop = kept;
    window.scrollTo(0, page);
  }

  window.AdminTrace = { open: open, close: close, day: day, view: function () { return view; }, redraw: function () { if (view.id) { others(true); render(); } } };
}());
