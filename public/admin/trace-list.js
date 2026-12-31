/*
 * 관리 화면 행적: 시간 순서 목록. trace-rows.js 가 묶은 접속·방·줄을 그린다.
 *
 * 플레이어가 쓴 말과 이름은 모두 글자(textContent)로만 넣는다. ui 는 trace.js 가 주는 상태와 부를 함수다:
 * { shown(line), filtering, whispers, asking, ask(i), reveal(reason), openOther(id, name, at) }
 */

'use strict';

var TraceList = (function () {
  var A = Admin;
  var t = A.text;
  var L = TraceLines;
  var REASON_MAX = 500;

  function root() { return document.querySelector('[data-trace]'); }

  function link(label, handler, title) {
    return A.el('button', { type: 'button', class: 'trace-place', text: label, title: title || label, onclick: handler });
  }

  function select(key, group) {
    TraceMap.highlight(root(), key);
    A.each('.trace-group.selected', function (n) { n.classList.remove('selected'); }, root());
    if (group) { group.classList.add('selected'); }
  }

  /* 목록을 그 묶음까지 굴린다. 좁은 화면에서는 목록이 따로 굴러가지 않으므로 화면을 굴린다 */
  function scrollTo(node) {
    var list = root().querySelector('.trace-list');
    if (list.scrollHeight > list.clientHeight + 1) {
      list.scrollTop += node.getBoundingClientRect().top - list.getBoundingClientRect().top - 40;
    } else {
      node.scrollIntoView({ block: 'center' });
    }
  }

  function goTo(no) {
    var node = root().querySelector('.trace-group[data-no="' + no + '"]');
    if (!node) { return; }
    select(node.getAttribute('data-at'), node);
    scrollTo(node);
  }

  function placeNode(p, by) {
    if (!p) { return A.el('span', { class: 'note', text: t('trace.nowhere') }); }
    var came = by && by !== 'walk' && by !== 'login' ? t('trace.came.' + by) : '';
    return link(L.placeName(p) + (came ? ' · ' + came : ''), function (e) { select(L.placeKey(p), e.target.closest('.trace-group')); });
  }

  /* 귓속말을 여는 칸. 까닭이 비면 보내지 않는다 */
  function askForm(ui) {
    var input = A.el('input', { type: 'text', name: 'reason', maxlength: String(REASON_MAX), required: 'required', placeholder: t('trace.whisper_reason'),
      'aria-label': t('trace.whisper_reason') });
    return A.el('form', { class: 'trace-ask', onsubmit: function (e) {
      e.preventDefault();
      if (input.value.trim()) { ui.reveal(input.value.trim()); }
    } }, [A.el('span', { class: 'note', text: t('trace.whisper_note') }), input, A.el('div', { class: 'row' }, [
      A.el('button', { type: 'submit', class: 'button primary', text: t('trace.whisper_submit') }),
      A.el('button', { type: 'button', class: 'button', text: t('trace.whisper_cancel'), onclick: function () { ui.ask(null); } })])]);
  }

  /* 들은 사람. 누르면 그 사람의 같은 시각 행적으로 간다 */
  function heardNode(line, ui) {
    var box = A.el('span', { class: 'trace-heard' });
    if (!line.heard.length) {
      if (line.ch === 'room' && !line.old) { box.textContent = ' ' + t('trace.heard_none'); }
      return box;
    }
    box.appendChild(document.createTextNode(line.ch === 'whisper' ? ' → ' : ' (' + t('trace.heard') + ': '));
    line.heard.forEach(function (who, i) {
      if (i) { box.appendChild(document.createTextNode(', ')); }
      box.appendChild(who[2] ? link(L.nm(who), function () { ui.openOther(who[2], L.nm(who), line.at); }, t('trace.open_other', { who: L.nm(who) }))
        : document.createTextNode(L.nm(who)));
    });
    var more = line.more ? ', ' + t('trace.heard_more', { n: line.more }) : '';
    box.appendChild(document.createTextNode(more + (line.ch === 'whisper' ? '' : ')')));
    return box;
  }

  function chatParts(line, ui, body) {
    if (!line.hidden) {
      body.appendChild(heardNode(line, ui));
      return;
    }
    body.appendChild(heardNode(line, ui));
    if (ui.whispers) {
      body.appendChild(document.createTextNode(' ' + (ui.whispers[line.i] === undefined ? t('trace.whisper_gone') : ui.whispers[line.i])));
      return;
    }
    body.appendChild(A.el('span', { class: 'note', text: ' ' + t('trace.whisper_hidden') + ' ' }));
    if (ui.asking === line.i) {
      body.appendChild(askForm(ui));
    } else {
      body.appendChild(link(t('trace.whisper_open'), function () { ui.ask(line.i); }));
    }
  }

  function lineNode(line, ui) {
    var time = L.hhmm(line.at) + (line.until && line.until - line.at > 60000 ? '–' + L.hhmm(line.until) : '');
    var body = A.el('div', {}, [A.el('b', { text: line.lead }), ' ' + line.text]);
    if (line.n) { body.appendChild(A.el('span', { class: 'trace-times', text: '×' + line.n })); }
    if (line.cat === 'chat') { chatParts(line, ui, body); }
    if (line.aside) { body.appendChild(A.el('span', { class: 'note', text: ' ' + line.aside })); }
    if (line.sub) { body.appendChild(A.el('div', { class: 'note trace-sub', text: line.sub })); }
    return A.el('li', { class: 'cat-' + line.cat + (line.tone ? ' ' + line.tone : ''), 'data-time': String(line.at) }, [A.el('time', { text: time }), body]);
  }

  function groupNode(g, lines, ui) {
    var node = A.el('div', { class: 'trace-group', 'data-at': L.placeKey(g.place), 'data-no': String(g.no || '') });
    if (!g.outside) {
      node.appendChild(A.el('div', { class: 'trace-head' }, [A.el('span', { class: 'trace-no', text: g.no ? String(g.no) : '·' }), placeNode(g.place, g.by),
        A.el('span', { class: 'note', text: L.hhmm(g.from) + (g.place ? ' · ' + t('trace.stayed', { n: L.span(g.stay) }) : '') })]));
    }
    if (lines.length) { node.appendChild(A.el('ul', {}, lines.map(function (line) { return lineNode(line, ui); }))); }
    return node;
  }

  function passNode(run) {
    var box = A.el('div', { class: 'trace-pass' }, [A.el('time', { text: L.hhmm(run[0].from) }), A.el('span', { class: 'note', text: t('trace.passed') + ' ' })]);
    run.forEach(function (g, i) {
      if (i) { box.appendChild(document.createTextNode(' → ')); }
      box.appendChild(link(g.place.den ? L.placeName(g.place) : '(' + g.place.x + ', ' + g.place.y + ')', function () { TraceMap.highlight(root(), L.placeKey(g.place)); }));
    });
    return box;
  }

  function ending(s, open) {
    var words = s.why ? t('trace.end.' + s.why) || t('trace.end_other', { why: s.why }) : t('trace.end_none');
    return open ? null : A.el('p', { class: 'trace-end' }, [A.el('time', { text: L.hhmm(s.to) }), words]);
  }

  /* 접속 하나. 거르거나 찾는 중에 맞는 줄이 없으면 null. unfinished 면 아직 받지 않은 줄이 더 있다 */
  function sessionNode(s, ui, unfinished) {
    var title = s.outside ? t('trace.outside') : t('trace.session', { n: s.no }) + ' · ' + L.hhmm(s.from) + '–' + L.hhmm(s.to) + ' · ' + L.span((s.to - s.from) / 1000);
    var note = [s.carry ? t('trace.carry', { at: L.hhmm(new Date(s.carry).getTime()) }) : '', s.headless ? t('trace.headless') : ''].filter(Boolean).join(' · ');
    var box = A.el('details', { class: 'trace-session' + (s.outside ? ' outside' : ''), open: 'open' }, [
      A.el('summary', {}, [A.el('b', { text: title }), A.el('span', { class: 'note', text: ' ' + note })])]);
    if (s.no) { box.style.borderLeftColor = TraceMap.color(s.no); }
    var run = [];
    var any = false;
    function flush() { if (run.length) { box.appendChild(passNode(run)); run = []; } }
    s.groups.forEach(function (g) {
      var lines = g.lines.filter(ui.shown);
      if (ui.filtering && !lines.length) { return; }
      any = true;
      if (g.pass) { run.push(g); return; }
      flush();
      if (s.outside) { g.outside = true; }
      if (g.place || lines.length) { box.appendChild(groupNode(g, lines, ui)); }
    });
    flush();
    if (ui.filtering && !any) { return null; }
    var end = s.outside ? null : ending(s, unfinished);
    if (end) { box.appendChild(end); }
    return box;
  }

  /* 그 시각의 줄로 굴린다 */
  function seek(at) {
    var found = null;
    A.each('.trace-group li', function (n) { if (Number(n.getAttribute('data-time')) <= at) { found = n; } }, root());
    if (found) {
      scrollTo(found);
      select(found.closest('.trace-group').getAttribute('data-at'), found.closest('.trace-group'));
    }
  }

  return { sessionNode: sessionNode, link: link, goTo: goTo, seek: seek, select: select, scrollTo: scrollTo };
}());
