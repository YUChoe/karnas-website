/*
 * 계정 페이지의 탈퇴(확인, 신청한 뒤의 화면, 취소). account.js 의 공용 함수(api, text, show, loadMe …)를 쓴다.
 *
 * GET /api/account/leave 로 지울 날과 신청할 수 있는지를 읽고, POST 로 신청하고 DELETE 로 취소한다. 지울 날과
 * 기다리는 날수는 서버의 값을 그대로 보인다. 날짜는 보는 사람의 시간대로 적는다.
 */

'use strict';

window.AccountLeave = (function () {
  var PATH = '/api/account/leave';
  // 신청할 수 없는 까닭(blocked) → 문구
  var BLOCKED = { admin: 'web.error.leave_admin', orders: 'web.error.leave_orders', unavailable: 'web.error.leave_busy' };
  // 신청이 거절된 오류 → 문구. 나머지(잠금, 세션 끝남)는 showError 가 맡는다
  var ERRORS = {
    AUTH_FAILED: 'web.error.leave_wrong', MFA_INVALID: 'web.error.leave_wrong', INVALID_PARAMS: 'web.error.leave_wrong',
    SERVICE_UNAVAILABLE: 'web.error.leave_busy', INTERNAL_ERROR: 'web.error.leave_busy', BUSY: 'web.error.leave_busy'
  };
  var state = null;

  function node(name) {
    return document.querySelector('[data-leave="' + name + '"]');
  }

  function day(value) {
    return new Date(value).toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric' });
  }

  function put(name, key, params) {
    node(name).textContent = key ? text(key, params) : '';
    node(name).hidden = !key;
  }

  function render() {
    if (!state) {
      return;
    }
    if (state.leaving_due_at) {
      put('due', state.late ? 'leaving.late' : 'leaving.when', { date: day(state.leaving_due_at) });
      return;
    }
    var blocked = state.blocked ? BLOCKED[state.blocked] || 'web.error.leave_busy' : null;
    put('blocked', blocked);
    put('when', blocked ? null : 'leave.when', { days: state.days, date: day(state.due_at) });
    put('market', !blocked && (state.listings || state.bids) ? 'leave.market' : null, state);
    node('ask').hidden = !!blocked;
    node('mfa').hidden = !state.mfa;
  }

  /* 화면을 열 때마다 새로 읽는다. 다른 창에서 신청하거나 취소했을 수 있다 */
  function open(view) {
    state = null;
    node('body').hidden = true;
    return api('GET', PATH).then(function (result) {
      if (result.status !== 200) {
        showError(result);
        return;
      }
      state = result.body;
      render();
      node('body').hidden = false;
      if (!!state.leaving_due_at !== (view === 'leaving')) {
        loadMe(state.leaving_due_at ? 'leaving' : 'home', true);
        return;
      }
      var first = view === 'leave' && !state.blocked ? document.querySelector('[data-form="leave"] input') : null;
      if (first) {
        first.focus();
      }
    });
  }

  function request(data, form) {
    var body = { password: data.password };
    if (state && state.mfa) {
      if (form.getAttribute('data-mode') === 'recovery') {
        body.recovery_code = data.recovery_code;
      } else {
        body.code = data.code;
      }
    }
    return api('POST', PATH, body).then(function (result) {
      if (result.status === 200) {
        return loadMe('home', true);
      }
      var code = result.body && result.body.error && result.body.error.code;
      if (code === 'NOT_APPLICABLE' || code === 'HAS_FINANCIAL_RECORDS') {
        return open('leave');
      }
      if (ERRORS[code] || result.status >= 500) {
        return setMessage(ERRORS[code] || 'web.error.leave_busy', {}, true);
      }
      return showError(result);
    });
  }

  function cancel(button) {
    button.disabled = true;
    setMessage(null);
    return api('DELETE', PATH).then(function (result) {
      button.disabled = false;
      var code = result.body && result.body.error && result.body.error.code;
      if (result.status === 200) {
        setMessage(result.body.returned_items ? 'leaving.cancelled_items' : 'leaving.cancelled');
      } else if (code !== 'WRONG_STATE') {
        // WRONG_STATE 는 다른 창에서 이미 취소한 것이다. 지금 상태를 다시 읽는다
        return showError(result);
      }
      return loadMe('home', true);
    });
  }

  return { open: open, render: render, request: request, cancel: cancel };
}());
