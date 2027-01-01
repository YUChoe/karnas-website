/*
 * 관리 화면 행적: 기록 줄을 접속 → 방 → 한 줄 글로 묶는다. 한 줄의 글은 trace-lines.js, 화면은 trace.js, 지도는 trace-map.js.
 *
 * 묶는 법: 같은 까닭으로 함께 생긴 줄(물건+은화, 정수+능력치)은 한 줄로, 싸움의 시작과 끝은 한 줄로, 바로 이어 되풀이된
 * 같은 글은 ×N 으로 접는다. 한 일이 없이 지나간 방은 "지나감" 한 줄로 잇는다.
 */

'use strict';

var TraceRows = (function () {
  var L = TraceLines;
  var t = Admin.text;
  var nm = L.nm;
  var ms = L.ms;
  var span = L.span;
  var foes = L.foes;
  var placeName = L.placeName;
  var placeKey = L.placeKey;
  var TALK = L.TALK;
  var WALK = L.WALK;
  var PASS_SEC = 45;
  // 결과가 따로 적히는 행동. 결과 줄이 있으면 행동 줄은 뺀다
  var EFFECT = ['get', 'drop', 'give', 'absorb', 'put', 'take_from', 'use', 'use_item', 'offer', 'attack', 'rest', 'stand', 'flee',
    'enter', 'dungeon_leave', 'end_turn', 'talk'];

  /* 한 줄 → 화면의 줄. 줄마다 담은 기록의 차례(ids)를 남긴다. 상태(st)는 싸움 짝과 이어진 결과 묶음 */
  function add(st, group, r) {
    var before = group.lines.length;
    place(st, group, r);
    if (r.i === undefined) { return; }
    // 새 줄이 생겼으면 그 줄에, 아니면 합쳐진 줄(싸움, 대화, 되풀이)에 남긴다
    var target = group.lines.length > before ? group.lines[group.lines.length - 1] : st.last;
    if (target) { (target.ids = target.ids || []).push(r.i); }
  }

  function place(st, group, r) {
    var last = group.lines[group.lines.length - 1];
    var at = ms(r);
    var line = null;
    st.last = null;
    if (r.k === 'fight') {
      line = { at: at, cat: 'fight', lead: t('trace.fight'), text: foes(r.foes), foes: foes(r.foes), first: r.first, hp0: r.hp, tone: '' };
      st.fight = line;
    } else if (r.k === 'fight_end') {
      line = st.fight || { at: at, cat: 'fight', lead: t('trace.fight') };
      var bits = [foes(r.foes) || line.foes || '', t('trace.fight.' + r.result)];
      if (r.sec) { bits.push(span(r.sec)); }
      if (r.hp && line.hp0) { bits.push(t('trace.hp', { a: line.hp0[0], b: r.hp[0] })); }
      line.text = bits.filter(Boolean).join(' · ') + (line.first === 'foe' ? ' ' + t('trace.fight.foe_first') : '');
      line.tone = r.result === 'won' ? '' : 'bad';
      line.result = r.result;
      line.until0 = at;
      if (st.fight) { st.last = line; st.fight = null; return; }
      st.fight = null;
    } else if (r.k === 'item' || r.k === 'silver' || r.k === 'stat') {
      var by = r.k === 'stat' ? 'absorb' : r.by;
      if (last && last.effects && last.by === by && at - last.end < 1500) {
        last.effects.push(r);
        last.end = at;
        st.last = last;
        Object.assign(last, L.effectText(last.effects));
        return;
      }
      // 싸워서 얻은 것은 그 싸움 줄 끝에 붙인다
      var won = by === 'kill' && group.lines.filter(function (x) { return x.first && at - x.until0 < 1500 || x === st.fight; }).slice(-1)[0];
      if (won) {
        won.also = 'item';
        st.last = won;
        won.loot = (won.loot || []).concat(r);
        won.aside = '→ ' + L.lootText(won.loot);
        return;
      }
      line = Object.assign({ at: at, end: at, cat: 'item', by: by, effects: [r] }, L.effectText([r]));
    } else if (r.k === 'quest') {
      if (r.what === 'step' && last && last.quest === r.id && at - last.at < 1500) {
        last.sub = nm(r.line);
        st.last = last;
        return;
      }
      line = { at: at, cat: 'talk', lead: t('trace.quest.' + r.what) || r.what, text: nm(r.name), sub: nm(r.line), quest: r.id, tone: r.what === 'done' ? 'good' : '' };
    } else if (r.k === 'chat') {
      line = { at: at, cat: 'chat', lead: t('trace.chat.' + r.ch) || r.ch, text: r.text || '', hidden: !!r.hidden, i: r.i, ch: r.ch,
        heard: (r.to || (r.gone ? [['', '', r.ref]] : [])).map(function (p) { return nm(p) ? p : [L.other(p), L.other(p)]; }), more: r.more || 0, old: !!r.old };
      if (r.res) {
        line.also = 'fail';
        line.lead = (t('trace.fail.' + (r.ch === 'whisper' ? 'whisper' : 'chat'))) + ':';
        line.text = [L.why(r.res), line.text].filter(Boolean).join(' — ');
      }
    } else if (r.k === 'death' || r.k === 'trap' || r.k === 'skill' || r.k === 'name') {
      line = L.lifeLine(r);
    } else if (L.isWeb(r)) {
      line = L.webLine(r);
    } else if (r.k === 'rest') {
      if (r.on) {
        st.rest = line = { at: at, cat: 'etc', lead: t('trace.rest'), text: r.hp ? t('trace.hp_now', { a: r.hp[0] }) : '' };
      } else if (st.rest) {
        st.rest.text = [r.sec ? span(r.sec) : span((at - st.rest.at) / 1000), r.hp ? st.rest.text + ' → ' + r.hp[0] : '',
          t('trace.rest.' + r.why) || r.why].filter(Boolean).join(' · ');
        st.last = st.rest;
        st.rest = null;
        return;
      } else { return; }
    } else if (r.k === 'act') {
      // 둘러보기는 화면이 방에 들 때마다 보내고, 차례가 아닐 때의 공격은 눌러 두면 되풀이된다
      if (/^request_/.test(r.verb) || r.verb === 'look' && !r.res) { st.noise += 1; return; }
      if (r.old && WALK.indexOf(r.verb) !== -1 && !r.res) { st.steps += 1; group.steps = (group.steps || 0) + 1; return; }
      if (!r.res && (r.verb === 'rest' || r.verb === 'stand')) { return; }      // 휴식 줄이 따로 있다
      if (!r.res && !r.old && EFFECT.indexOf(r.verb) !== -1 && r.verb !== 'talk') { return; }
      if (r.verb === 'attack' && r.res && (r.combat || /NOT_YOUR_TURN/.test(r.res))) { st.noise += 1; return; }
      if (r.say && /\{\w+\}/.test(nm(r.say))) { return; }          // 상점 차림표. 산 것은 물건 줄에 있다
      // 같은 상대와 이어진 대화는 한 줄로 모은다
      if (!r.res && TALK.indexOf(r.verb) !== -1) {
        var who = L.aimed(r);
        var talk = group.talk;
        if (r.verb !== 'talk' && talk && !who) { who = talk.who; }
        if (talk && talk.who === who && at - talk.seen < 180000) {
          talk.seen = at;
          st.last = talk.line;
          var said = L.actLine(r).said;
          if (said && talk.said.indexOf(said) === -1) { talk.said.push(said); }
          talk.line.text = (who || '') + (talk.said.length ? ' — ' + talk.said.join(' → ') : '');
          return;
        }
        if (r.verb === 'dialogue_end') { return; }
      }
      line = L.actLine(r);
      line.verb = r.verb;
      if (!r.res && line.cat === 'talk') { group.talk = { who: L.aimed(r), said: line.said ? [line.said] : [], seen: at, line: line }; }
    } else {
      line = { at: at, cat: 'etc', lead: '', text: r.text || r.k };
    }
    var same = group.lines.filter(function (x) { return x.at > at - 60000; }).slice(-1)[0];
    if (same && !line.effects && same.cat === line.cat && same.lead === line.lead && same.text === line.text && line.cat !== 'chat' && line.cat !== 'web') {
      same.n = (same.n || 1) + 1;
      st.last = same;
      same.until = at;
      return;
    }
    group.lines.push(line);
  }

  /*
   * 하루치 줄 → { sessions, noise, steps }. 접속마다 groups: { place, by, from, to, lines, no }.
   * 접속의 번호는 서버가 준 접속 구간의 차례와 같다. 접속하지 않은 동안의 일(경매장, 제재)은 번호 없는 묶음(outside)이다.
   */
  function build(rows) {
    var st = { fight: null, rest: null, noise: 0, steps: 0 };
    var out = { sessions: [], total: rows.length };
    var ses = null;
    var group = null;
    var count = 0;
    function open(r, extra) {
      if (!extra.outside) { count += 1; }
      ses = Object.assign({ from: ms(r), to: ms(r), groups: [], no: extra.outside ? 0 : count }, extra);
      out.sessions.push(ses);
      group = { place: null, from: ms(r), to: ms(r), lines: [] };
      ses.groups.push(group);
    }
    rows.forEach(function (r) {
      if (r.k === 'carry') {
        open(r, { carry: r.since });
        group.place = r.to || null;
        return;
      }
      if (r.k === 'login') { open(r, {}); return; }
      if (L.isWeb(r)) {
        if (!ses || ses.ended) { open(r, { outside: true, ended: true }); }
        add(st, group, r);
        if (ses.outside) { ses.to = group.to = ms(r); }
        return;
      }
      if (!ses || ses.outside) {
        // 접속이 끝난 뒤의 줄(끊긴 채 죽음)은 앞의 접속에 이어 붙인다
        ses = out.sessions.filter(function (s) { return !s.outside; }).pop();
        if (ses) { group = ses.groups[ses.groups.length - 1]; } else { open(r, { headless: true }); }
      }
      if (!ses.ended) { ses.to = group.to = ms(r); }
      if (r.k === 'logout') { ses.why = r.why; ses.ended = true; return; }
      if (r.k === 'room') {
        if (group.place === null && !group.lines.length) {
          group.place = r.to;
          group.by = r.by;
          group.from = ms(r);
          return;
        }
        group = { place: r.to, by: r.by, from: ms(r), to: ms(r), lines: [] };
        ses.groups.push(group);
        return;
      }
      if (r.k === 'room_undo') {
        if (ses.groups.length > 1) { ses.groups.pop(); group = ses.groups[ses.groups.length - 1]; } else { group.place = null; }
        return;
      }
      if (r.old && r.at && (r.k === 'rest' || r.k === 'death')) { group.seen = { x: r.at[0], y: r.at[1] }; }
      add(st, group, r);
      var added = group.lines[group.lines.length - 1];
      if (added && r.old && r.at && !group.place && r.k === 'rest' && r.on) { added.text = placeName({ x: r.at[0], y: r.at[1] }) + ' · ' + added.text; }
    });
    var no = 0;
    out.sessions.forEach(function (s) {
      s.groups.forEach(function (g) {
        g.stay = (g.to - g.from) / 1000;
        g.pass = !!g.place && !g.lines.length && g.stay < PASS_SEC && ['walk', 'follow'].indexOf(g.by) !== -1;
        if (g.place && !g.pass) { no += 1; g.no = no; }
      });
    });
    out.noise = st.noise;
    out.steps = st.steps;
    return out;
  }

  return { build: build };
}());
