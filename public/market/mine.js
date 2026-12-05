/*
 * 경매장 내 거래(경매장 R5, R10.1, design 9장, tasks A3.4): 지갑 요약, 수령함, 내 등록·취소, 내 입찰.
 *
 * 모두 GET /api/market/me 한 번으로 그린다. 지갑 요약은 /account/ 의 지갑 칸(/api/wallet)과 같은
 * ledger.balance 값이다(가용·판매 대금 보류·입찰 묶음·다음 보류 해제 시각). 수령은
 * POST /api/market/claims/{object_id}(무게가 넘치면 OVERWEIGHT), 취소는 DELETE /api/market/listings/{id}
 * (입찰이 들어온 등록은 HAS_BIDS). 30초마다 다시 읽는다.
 */

'use strict';

window.MarketMine = (function (M) {
  var REFRESH_MS = 30000;

  function fact(dl, key, value) {
    dl.appendChild(M.el('dt', { text: M.text(key) }));
    dl.appendChild(M.el('dd', {}, Array.isArray(value) ? value : [value]));
  }

  function renderWallet(w) {
    var dl = M.fill('[data-mine-wallet]', []);
    var money = M.money(w.available);
    fact(dl, 'mine.available', money ? [M.units(w.available), ' (' + money + ')'] : M.units(w.available));
    fact(dl, 'mine.pending', M.units(w.pending));
    if (w.pending_release_at && w.pending_release_at.length) {
      fact(dl, 'mine.release', M.when(w.pending_release_at[0]));
    }
    fact(dl, 'mine.reserved', M.units(w.reserved));
    if (w.negative > 0) {
      fact(dl, 'mine.debt', M.units(w.negative));
    }
  }

  function empty() {
    return M.el('p', { 'class': 'note', text: M.text('mine.none') });
  }

  function claimRow(row) {
    var button = M.el('button', { 'class': 'button', type: 'button', text: M.text('mine.claim') });
    button.addEventListener('click', function () {
      button.disabled = true;
      M.api('POST', '/api/market/claims/' + encodeURIComponent(row.object_id)).then(function (result) {
        if (result.status !== 200) {
          button.disabled = false;
          M.showError(result);
          return null;
        }
        M.setMessage('mine.claimed', { name: M.itemName(result.body) });
        return load();
      });
    });
    return M.el('li', {}, [
      M.el('div', { 'class': 'lot-head' }, [
        M.el('strong', { text: M.itemName(row) + (row.quantity > 1 ? ' ×' + row.quantity : '') })
      ]),
      M.el('div', { 'class': 'lot-meta' }, [
        M.el('span', { 'class': 'dim', text: M.text('mine.weight', { w: row.weight }) }), button
      ])
    ]);
  }

  /* 내 등록·상세에서 쓰는 취소 버튼(고정가는 팔리기 전, 입찰은 첫 입찰 전, Q-A6) */
  function cancelButton(row) {
    var button = M.el('button', { 'class': 'button', type: 'button', text: M.text('cancel.button') });
    button.addEventListener('click', function () {
      if (!window.confirm(M.text('cancel.confirm'))) {
        return;
      }
      button.disabled = true;
      M.api('DELETE', '/api/market/listings/' + row.id).then(function (result) {
        button.disabled = false;
        if (result.status !== 200) {
          M.showError(result);
          return null;
        }
        M.setMessage('cancel.done');
        return M.loadMine().then(function () { M.go('mine'); });
      });
    });
    return button;
  }

  function listingRow(row) {
    var price = row.mode === 'fixed' ? row.price : (row.bid_count > 0 ? row.current_bid : row.start_price);
    var meta = [
      M.el('span', { 'class': 'tag', text: M.text('mode.' + row.mode) }),
      M.el('span', { 'class': 'tag', text: M.text('status.' + row.status) || row.status }),
      M.units(price)
    ];
    if (row.mode === 'auction') {
      meta.push(M.el('span', { 'class': 'dim', text: M.text('list.bids', { n: row.bid_count }) }));
    }
    if (row.status === 'open') {
      meta.push(M.clock(row.ends_at));
      if (row.mode === 'fixed' || row.bid_count === 0) {
        meta.push(cancelButton(row));
      }
    }
    return M.el('li', {}, [
      M.el('div', { 'class': 'lot-head' }, [
        M.el('a', { href: '#listing/' + row.id, text: M.itemName(row) + (row.quantity > 1 ? ' ×' + row.quantity : '') })
      ]),
      M.el('div', { 'class': 'lot-meta' }, meta)
    ]);
  }

  function bidRow(row) {
    var good = row.state === 'leading' || row.state === 'won';
    return M.el('li', {}, [
      M.el('div', { 'class': 'lot-head' }, [
        M.el('a', { href: '#listing/' + row.listing_id, text: M.itemName(row) }),
        M.el('span', { 'class': good ? 'tag good' : 'tag', text: M.text('bidstate.' + row.state) || row.state })
      ]),
      M.el('div', { 'class': 'lot-meta' }, [
        M.el('span', {}, [M.text('mine.my_bid') + ' ', M.units(row.amount)]),
        row.state === 'leading' || row.state === 'outbid' ? M.clock(row.ends_at) : null
      ])
    ]);
  }

  function list(rows, render) {
    return rows.length ? M.el('ul', { 'class': 'lots' }, rows.map(render)) : empty();
  }

  function render(mine) {
    M.show('mine');
    renderWallet(mine.wallet);
    M.fill('[data-mine-claims]', list(mine.claims, claimRow));
    M.fill('[data-mine-listings]', list(mine.listings, listingRow));
    M.fill('[data-mine-bids]', list(mine.bids, bidRow));
  }

  function load() {
    return M.loadMine().then(function (mine) {
      if (!mine || !/^#mine/.test(window.location.hash)) {
        return;
      }
      render(mine);
      M.later(load, REFRESH_MS);
    });
  }

  M.state.handlers.mine = function () {
    M.show(M.state.view === 'mine' ? 'mine' : 'loading');
    load();
  };

  return { cancelButton: cancelButton };
}(Market));
