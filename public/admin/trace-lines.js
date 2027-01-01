/*
 * 관리 화면 행적: 기록 한 줄을 글로 바꾼다. 묶는 일은 trace-rows.js, 화면은 trace.js.
 *
 * 만든 글은 화면에 textContent 로만 들어간다. 플레이어가 쓴 이름과 말이 섞여 있으므로 HTML 로 다루지 않는다.
 */

'use strict';

var TraceLines = (function () {
  var A = Admin;
  var t = A.text;
  var TALK = ['talk', 'dialogue_choice', 'dialogue_input', 'dialogue_end'];
  var WALK = ['move', 'move_to'];
  // 게임을 거치지 않고 DB 에만 남은 것
  var WEB = ['market', 'sanction', 'admin', 'security'];

  function ko() { return A.state.locale === 'ko'; }

  /* 이름은 [영어, 한국어] */
  function nm(pair) {
    if (!pair) { return ''; }
    return (ko() ? pair[1] || pair[0] : pair[0] || pair[1]) || '';
  }

  function ms(row) { return new Date(row.t).getTime(); }

  function hhmm(at) {
    var d = new Date(at);
    return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }

  function span(sec) {
    sec = Math.round(sec);
    if (sec < 60) { return t('trace.sec', { n: sec }); }
    var m = Math.round(sec / 60);
    return m < 60 ? t('trace.min', { n: m }) : t('trace.hour', { h: Math.floor(m / 60), m: m % 60 });
  }

  function placeName(p) {
    if (!p) { return t('trace.nowhere'); }
    if (p.den) { return t('trace.den_room', { name: nm(p.name) || t('trace.den'), n: p.n }); }
    return '(' + p.x + ', ' + p.y + ')' + (p.type ? ' ' + (t('room.type.' + p.type) || p.type) : '');
  }

  function placeKey(p) {
    return !p ? '' : p.den ? 'den:' + p.n : p.x + ',' + p.y;
  }

  function foes(list) {
    return (list || []).map(function (f) { return nm(f) + (f[2] > 1 ? ' ×' + f[2] : ''); }).join(', ');
  }

  function code(res) {
    var m = /\((\w+)\)/.exec(res);
    return m ? m[1] : res;
  }

  /* 물건·은화·능력치 줄 여럿을 한 문장으로 */
  function effectText(rows) {
    var by = rows[0].k === 'stat' ? 'absorb' : rows[0].by || '';
    var from = nm((rows.filter(function (r) { return r.from; })[0] || {}).from);
    // 같은 물건·능력치는 더해서 한 번만
    var stats = {};
    var bal;
    rows.forEach(function (r) {
      if (r.k === 'stat') { stats[r.stat] = [stats[r.stat] ? stats[r.stat][0] : r.was, r.now]; }
      if (r.k === 'silver' && r.bal !== undefined) { bal = r.bal; }
    });
    var parts = [lootText(rows.filter(function (r) { return r.k !== 'stat'; }))].filter(Boolean).concat(Object.keys(stats).map(function (k) {
      return t('trace.stat', { name: t('trace.stat.' + k) || k, a: stats[k][0], b: stats[k][1] });
    }));
    if (bal !== undefined) { parts[0] = (parts[0] || '') + t('trace.balance', { n: bal }); }
    var key = 'trace.by.' + by;
    var sign = rows[0].n > 0 ? '.in' : '.out';
    var lead = t(key + sign, { who: from }) || t(key, { who: from }) || t(sign === '.in' ? 'trace.gain' : 'trace.loss');
    if (from && lead.indexOf(from) === -1 && by !== 'kill') { lead += ' (' + from + ')'; }
    return { lead: lead, text: parts.join(' · ') };
  }

  /* 같은 물건은 더해서 한 번만 */
  function lootText(rows) {
    var sum = {};
    var order = [];
    rows.forEach(function (r) {
      var name = r.k === 'silver' ? t('trace.silver_name') : nm(r.name);
      if (!sum[name]) { sum[name] = 0; order.push(name); }
      sum[name] += r.n;
    });
    return order.map(function (n) { return n + (sum[n] > 0 ? ' +' : ' −') + Math.abs(sum[n]); }).join(', ');
  }

  /* 이름을 모르는 대상. id 앞부분(ref)으로 서로 구별한다 */
  function gone(ref) { return ref ? t('trace.gone_ref', { ref: ref }) : t('trace.gone'); }

  /* [영어, 한국어] 나 이름을 모르는 ['', '', id 앞부분] */
  function other(pair) { return pair ? nm(pair) || gone(String(pair[2] || '').slice(0, 6)) : ''; }

  /* 행동이 가리킨 것. 경매는 경매인이 아니라 그 물건이다. 들어 있던 그릇과 받는 쪽을 붙인다 */
  function aimed(r) {
    var what = other(r.lot) || (nm(r.target) ? nm(r.target) + (r.n > 1 ? ' ×' + r.n : '') : r.gone ? gone(r.ref) : '');
    if (what && r['in']) { what = t('trace.in_box', { what: what, who: other(r['in']) }); }
    return what && r.to ? t('trace.to_who', { what: what, who: other(r.to) }) : what;
  }

  function why(res, detail) {
    return detail && t('trace.detail.' + detail) || t('trace.why.' + code(res)) || t('trace.why_code', { code: code(res) });
  }

  function actLine(r) {
    var label = t('trace.verb.' + r.verb) || r.verb;
    var who = aimed(r);
    var line = { at: ms(r), cat: 'etc', lead: label, text: who };
    if (TALK.indexOf(r.verb) !== -1) {
      line.cat = 'talk';
      if (r.say) {
        line.said = '“' + nm(r.say) + '”';
      } else if (r.params && r.params.choice !== undefined) {
        line.said = t('trace.choice_no', { n: r.params.choice });
      }
      if (line.said) { line.text = (who ? who + ' — ' : '') + line.said; }
    }
    if (WALK.indexOf(r.verb) !== -1) { line.cat = 'move'; }
    if (r.verb === 'attack' || r.verb === 'flee') { line.cat = 'fight'; }
    if (['get', 'drop', 'give', 'absorb'].indexOf(r.verb) !== -1) { line.cat = 'item'; }
    if (r.res) {
      line.cat = 'fail';
      line.lead = (t('trace.fail.' + r.verb) || t('trace.fail', { verb: label })) + ':';
      line.text = [who, why(r.res, r.why)].filter(Boolean).join(', ');
    }
    return line;
  }

  /* 함정, 기술, 이름, 죽음 */
  function lifeLine(r) {
    var line = { at: ms(r), cat: 'etc' };
    if (r.k === 'trap') {
      return Object.assign(line, { cat: 'fight', lead: t('trace.trap'), text: t('trace.trap_text', { name: nm(r.name), n: r.n }) });
    }
    if (r.k === 'skill') {
      return Object.assign(line, { lead: t('trace.skill'), text: t('trace.stat', { name: nm(r.name) || r.id, a: r.was, b: r.now }) });
    }
    if (r.k === 'name') {
      return Object.assign(line, { lead: t('trace.name'), text: (nm(r.was) || '-') + ' → ' + (nm(r.now) || '-') });
    }
    return Object.assign(line, { cat: 'fight', tone: 'bad', lead: t('trace.death'), text: t(r.where ? 'trace.death_text' : 'trace.death_short', {
      why: t('trace.cause.' + r.why) || r.why, where: placeName(r.where), back: placeName(r.back) }) });
  }

  function dayTime(iso) {
    return new Date(iso).toLocaleString(ko() ? 'ko-KR' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });
  }

  function webLine(r) {
    var line = { at: ms(r), cat: 'web', sub: r.note || '' };
    var by = r.who ? t('trace.by_admin', { who: r.who }) : '';
    if (r.k === 'market') {
      line.also = 'item';
      line.lead = t('trace.market.' + r.what) || r.what;
      line.text = [nm(r.name) + (r.n > 1 ? ' ×' + r.n : ''), r.price !== undefined ? t('trace.market.price', { n: r.price }) : '',
        r.status ? t('trace.market.status.' + r.status) || r.status : ''].filter(Boolean).join(' · ');
    } else if (r.k === 'sanction') {
      line.lead = t('trace.sanction.' + r.what);
      line.text = [t('trace.sanction.' + r.kind) || r.kind, r.until ? t('trace.until', { at: dayTime(r.until) }) : '', by].filter(Boolean).join(' · ');
    } else if (r.k === 'admin') {
      line.lead = t('trace.admin');
      line.text = [t('trace.op.' + r.op) || r.op, r.res ? t('trace.refused', { code: r.res }) : '', by].filter(Boolean).join(' · ');
    } else {
      line.lead = t('trace.security');
      line.text = t('trace.security.' + r.what) || r.what;
    }
    return line;
  }

  function isWeb(r) { return WEB.indexOf(r.k) !== -1; }

  return { nm: nm, ms: ms, hhmm: hhmm, span: span, placeName: placeName, placeKey: placeKey, foes: foes, why: why, gone: gone, other: other, aimed: aimed, effectText: effectText,
    lootText: lootText, actLine: actLine, lifeLine: lifeLine, webLine: webLine, isWeb: isWeb, TALK: TALK, WALK: WALK };
}());
