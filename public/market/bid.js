/*
 * 경매장 상세의 입찰 칸(경매장 R4, R10.1, design 9장, tasks A3.3).
 *
 * 현재가(입찰 전이면 시작가), 최소 입찰가, 입찰 수, 내가 최고 입찰자인지, "이 금액이 묶입니다" 안내를
 * 보인다. 최소 입찰가와 마감 연장은 서버가 정한다(min_bid, ends_at). 상세 화면이 30초·10초마다 다시
 * 읽으면 숫자만 바꾸고 입력 중인 금액은 그대로 둔다. 입찰은 POST /api/market/listings/{id}/bids {amount}.
 */

'use strict';

window.MarketBid = (function (M) {
  var parts = null;

  function priceFacts(row) {
    var dl = M.el('dl', { 'class': 'facts' });
    function add(key, value) {
      dl.appendChild(M.el('dt', { text: M.text(key) }));
      dl.appendChild(M.el('dd', {}, [value]));
    }
    if (row.bid_count > 0) {
      add('detail.current', M.units(row.current_bid));
    } else {
      add('detail.start', M.units(row.start_price));
    }
    add('detail.min_bid', M.units(row.min_bid));
    add('detail.bid_count', String(row.bid_count));
    if (M.state.mine) {
      add('detail.available', M.units(M.state.mine.wallet.available));
    }
    return dl;
  }

  function holdText(amount) {
    var value = parseInt(amount, 10);
    return M.text('bid.hold', { amount: M.unitsText(isNaN(value) ? '-' : value) });
  }

  function submit(row, input, button) {
    var amount = parseInt(input.value, 10);
    if (isNaN(amount)) {
      M.setMessage('web.error.invalid_params', {}, true);
      return;
    }
    button.disabled = true;
    M.api('POST', '/api/market/listings/' + row.id + '/bids', { amount: amount }).then(function (result) {
      button.disabled = false;
      if (result.status !== 200) {
        M.showError(result);
        return M.reloadDetail();
      }
      M.setMessage(result.body.extended ? 'bid.done_extended' : 'bid.done');
      return M.loadMine().then(M.reloadDetail);
    });
  }

  function build(row, box, canAct) {
    parts = { id: row.id, facts: M.el('div'), lead: M.el('p', { 'class': 'notice good', hidden: true }) };
    var children = [parts.facts, parts.lead];
    if (canAct) {
      // 최소 입찰가 판정은 서버가 한다(BID_TOO_LOW 와 min_bid 를 그대로 보인다, R10.4)
      var input = M.el('input', { name: 'amount', type: 'number', inputmode: 'numeric', step: 1, value: row.min_bid });
      var hold = M.el('p', { 'class': 'note', text: holdText(row.min_bid) });
      input.addEventListener('input', function () { hold.textContent = holdText(input.value); });
      var button = M.el('button', { 'class': 'button primary', type: 'submit', text: M.text('bid.submit') });
      var form = M.el('form', { 'class': 'bid-form' }, [
        M.el('label', {}, [M.el('span', { text: M.text('bid.amount') }), input]),
        hold,
        M.el('p', { 'class': 'note', text: M.text('bid.final') }),
        M.el('p', { 'class': 'note', text: M.text('no_cash') }),
        button
      ]);
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        submit(row, input, button);
      });
      parts.input = input;
      parts.hold = hold;
      children.push(form);
    }
    M.fill(box, children);
  }

  /* 상세를 처음 그릴 때는 칸을 만들고, 다시 읽을 때는 숫자만 바꾼다 */
  function render(row, box, first, canAct) {
    if (first || !parts || parts.id !== row.id) {
      build(row, box, canAct);
    }
    M.fill(parts.facts, priceFacts(row));
    parts.lead.hidden = !row.leading;
    parts.lead.textContent = M.text('detail.you_lead');
    var input = parts.input;
    if (input) {
      if (document.activeElement !== input && (parseInt(input.value, 10) || 0) < row.min_bid) {
        input.value = row.min_bid;
        parts.hold.textContent = holdText(row.min_bid);
      }
      input.closest('form').hidden = row.status !== 'open';
    }
  }

  return { render: render };
}(Market));
