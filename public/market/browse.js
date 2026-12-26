/*
 * 경매장 목록·검색·상세(경매장 R10.1, design 9장, tasks A3.1·A3.2).
 *
 * 목록은 GET /api/market/listings?q=&category=&mode=&sort=&page=, 상세는 GET /api/market/listings/{id}.
 * 판매자·입찰자 이름은 서버가 내보내지 않는다(R4.4). 남은 시간과 현재가는 30초마다 다시 읽고,
 * 입찰 등록이 마감 창(설정 snipe_window_min, 기본 5분) 안이면 상세 화면만 10초마다 읽는다(R10.2).
 * 고정가 구매는 확인 칸(가격, 실제 통화 환산값, 출금 불가 안내)을 거쳐 expected_price 와 함께 보낸다.
 */

'use strict';

(function (M) {
  var REFRESH_MS = 30000;
  var LAST_MS = 10000;
  var CATEGORIES = ['weapon', 'armor', 'consumable', 'material', 'readable', 'misc', 'skin'];
  var query = { q: '', category: '', mode: '', sort: 'ends', page: 1 };
  var detailId = null;

  function option(value, key) {
    var node = M.el('option', { value: value, text: M.text(key) });
    return node;
  }

  function buildSearch() {
    var form = document.querySelector('[data-search]');
    var category = form.querySelector('[name="category"]');
    var mode = form.querySelector('[name="mode"]');
    var sort = form.querySelector('[name="sort"]');
    M.fill(category, [option('', 'search.any')].concat(CATEGORIES.map(function (c) {
      return option(c, 'category.' + c);
    })));
    M.fill(mode, [option('', 'search.any'), option('fixed', 'mode.fixed'), option('auction', 'mode.auction')]);
    M.fill(sort, ['ends', 'new', 'price_asc', 'price_desc'].map(function (s) { return option(s, 'sort.' + s); }));
    form.querySelector('[name="q"]').value = query.q;
    category.value = query.category;
    mode.value = query.mode;
    sort.value = query.sort;
  }

  /* 목록 한 줄의 가격: 고정가는 가격, 입찰은 현재가(없으면 시작가)와 입찰 수 */
  function priceLine(row) {
    if (row.mode === 'fixed') {
      return [M.units(row.price)];
    }
    var current = row.bid_count > 0 ? row.current_bid : row.start_price;
    return [M.units(current), M.el('span', { 'class': 'dim', text: M.text('list.bids', { n: row.bid_count }) })];
  }

  function tags(row) {
    var out = [M.el('span', { 'class': 'tag', text: M.text('mode.' + row.mode) })];
    if (row.mine) {
      out.push(M.el('span', { 'class': 'tag', text: M.text('list.mine') }));
    }
    if (row.leading) {
      out.push(M.el('span', { 'class': 'tag good', text: M.text('list.leading') }));
    }
    return out;
  }

  function lotRow(row) {
    var qty = row.quantity > 1 ? ' ×' + row.quantity : '';
    return M.el('li', {}, [
      M.el('div', { 'class': 'lot-head' }, [
        M.el('a', { href: '#listing/' + row.id, text: M.itemName(row) + qty })
      ].concat(tags(row))),
      M.el('div', { 'class': 'lot-meta' }, priceLine(row).concat([
        row.category ? M.el('span', { 'class': 'dim', text: M.categoryText(row.category) }) : null,
        M.clock(row.ends_at)
      ]))
    ]);
  }

  function renderList(data) {
    M.state.listTest = !!data.test_units;
    M.show('browse');
    var pages = Math.max(1, Math.ceil(data.total / data.page_size));
    M.fill('[data-list]', data.listings.length
      ? M.el('ul', { 'class': 'lots' }, data.listings.map(lotRow))
      : M.el('p', { 'class': 'note', text: M.text('list.empty') }));
    var pager = M.fill('[data-pager]', []);
    pager.hidden = pages <= 1;
    pager.appendChild(M.el('button', {
      'class': 'button', type: 'button', disabled: data.page <= 1, text: M.text('list.prev'),
      onclick: function () { query.page -= 1; loadList(); }
    }));
    pager.appendChild(M.el('span', { 'class': 'dim', text: M.text('list.page', { page: data.page, pages: pages }) }));
    pager.appendChild(M.el('button', {
      'class': 'button', type: 'button', disabled: data.page >= pages, text: M.text('list.next'),
      onclick: function () { query.page += 1; loadList(); }
    }));
  }

  function loadList() {
    var params = new URLSearchParams();
    Object.keys(query).forEach(function (k) {
      if (query[k]) {
        params.set(k, query[k]);
      }
    });
    return M.api('GET', '/api/market/listings?' + params.toString()).then(function (result) {
      // 그 사이 다른 화면으로 갔으면 그리지 않는다
      if (M.state.closed || !/^#?(browse)?$/.test(window.location.hash)) {
        return;
      }
      if (result.status !== 200) {
        M.show('browse');
        M.showError(result);
        return;
      }
      renderList(result.body);
      M.later(loadList, REFRESH_MS);
    });
  }

  /* 상세 ----------------------------------------------------------------- */

  function fact(dl, key, value) {
    dl.appendChild(M.el('dt', { text: M.text(key) }));
    dl.appendChild(M.el('dd', {}, Array.isArray(value) ? value : [value]));
  }

  function renderFacts(row) {
    var dl = M.fill('[data-detail-facts]', []);
    fact(dl, 'detail.kind', (row.category ? M.categoryText(row.category) + ' · ' : '') + M.text('mode.' + row.mode));
    if (row.quantity > 1) {
      fact(dl, 'detail.quantity', String(row.quantity));
    }
    if (row.status !== 'open') {
      fact(dl, 'detail.status', M.text('status.' + row.status) || row.status);
    }
    fact(dl, 'detail.ends', [M.when(row.ends_at), ' · ', M.clock(row.ends_at)]);
    if (row.required_str) {
      fact(dl, 'detail.str', String(row.required_str));
    }
    var desc = M.state.locale === 'ko' ? (row.description_ko || row.description_en) : row.description_en;
    M.fill('[data-detail-desc]', desc ? document.createTextNode(desc) : null);
    var notes = [];
    if (row.kind === 'item' && row.can_wear !== undefined && row.required_str) {
      notes.push(M.el('p', { 'class': 'note', text: M.text(row.can_wear ? 'detail.wear_ok' : 'detail.wear_no') }));
    }
    var cfg = M.config();
    if (row.mode === 'auction' && cfg) {
      var params = { window: cfg.snipe_window_min, max: cfg.max_extension_min, first: M.when(row.original_ends_at) };
      notes.push(M.el('p', { 'class': row.ends_at !== row.original_ends_at ? 'notice' : 'note',
        text: M.text(row.ends_at !== row.original_ends_at ? 'detail.extended' : 'detail.snipe', params) }));
    }
    if (row.mine) {
      notes.push(M.el('p', { 'class': 'notice', text: M.text('detail.yours') }));
    }
    if (row.status !== 'open') {
      notes.push(M.el('p', { 'class': 'notice', text: M.text('detail.closed') }));
    }
    M.fill('[data-detail-notes]', notes);
  }

  /* 고정가: 가격 → [사기] → 확인 칸 → 구매(R3.2 expected_price). 살 수 없으면 가격만 */
  function buyBox(row, box, canAct) {
    var dl = M.el('dl', { 'class': 'facts' });
    fact(dl, 'detail.price', M.units(row.price));
    if (M.money(row.price)) {
      fact(dl, 'buy.money', M.money(row.price));
    }
    if (!canAct) {
      M.fill(box, dl);
      return;
    }
    var confirm = M.el('div', { 'class': 'box', hidden: true });
    var open = M.el('button', { 'class': 'button primary', type: 'button', text: M.text('buy.open') });
    open.addEventListener('click', function () {
      confirm.hidden = false;
      open.hidden = true;
    });
    var facts = M.el('dl', { 'class': 'facts' });
    if (M.state.packs && M.state.packs.seller) {
      fact(facts, 'buy.seller', M.state.packs.seller);
    }
    fact(facts, 'detail.price', M.units(row.price));
    if (M.money(row.price)) {
      fact(facts, 'buy.money', M.money(row.price));
    }
    if (M.state.mine) {
      fact(facts, 'detail.available', M.units(M.state.mine.wallet.available));
    }
    var buy = M.el('button', { 'class': 'button primary', type: 'button',
      text: M.text('buy.confirm', { price: M.unitsText(row.price) }) });
    buy.addEventListener('click', function () {
      buy.disabled = true;
      M.api('POST', '/api/market/listings/' + row.id + '/buy', { expected_price: row.price }).then(function (result) {
        buy.disabled = false;
        if (result.status !== 200) {
          M.showError(result);
          return loadDetail(row.id);
        }
        M.setMessage('buy.done');
        return M.loadMine().then(function () { M.go('mine'); });
      });
    });
    var cancel = M.el('button', { 'class': 'link', type: 'button', text: M.text('action.cancel') });
    cancel.addEventListener('click', function () {
      confirm.hidden = true;
      open.hidden = false;
    });
    M.fill(confirm, [
      M.el('h2', { text: M.text('buy.title') }), facts,
      M.el('ul', { 'class': 'steps' }, [
        M.el('li', { text: M.text('buy.whole') }),
        M.el('li', { text: M.text('no_cash') }),
        M.testUnits() ? M.el('li', { text: M.text('test.banner') }) : null
      ]),
      M.el('div', { 'class': 'actions-row' }, [buy, cancel])
    ]);
    M.fill(box, [dl, open, confirm]);
  }

  function nextDelay(row) {
    var cfg = M.config();
    var windowMs = ((cfg && cfg.snipe_window_min) || 5) * 60000;
    var remaining = M.parseTime(row.ends_at) - Date.now();
    return row.mode === 'auction' && remaining < windowMs ? LAST_MS : REFRESH_MS;
  }

  function renderDetail(row, first) {
    M.state.listTest = !!row.test_units;
    if (first) {
      M.show('detail');
    }
    document.querySelector('[data-detail-name]').textContent =
      M.itemName(row) + (row.quantity > 1 ? ' ×' + row.quantity : '');
    renderFacts(row);
    var box = document.querySelector('[data-detail-action]');
    var canAct = row.status === 'open' && !row.mine && M.canTrade();
    if (row.mode === 'auction') {
      window.MarketBid.render(row, box, first, canAct);
    } else if (row.mode === 'unit') {
      // 개당 가격 등록은 게임 안 경매장에서만 산다. 웹에는 가격도 사기 버튼도 두지 않는다
      M.fill(box, M.el('p', { 'class': 'notice', text: M.text('detail.in_game_only') }));
    } else if (first) {
      buyBox(row, box, canAct);
    }
    M.fill('[data-detail-cancel]', row.mine && row.status === 'open' && (row.mode === 'fixed' || row.bid_count === 0)
      ? window.MarketMine.cancelButton(row) : null);
    var delay = nextDelay(row);
    document.querySelector('[data-detail-refresh]').textContent =
      row.status === 'open' ? M.text('detail.refresh', { s: delay / 1000 }) : '';
    if (row.status === 'open') {
      M.later(function () { loadDetail(row.id, false); }, delay);
    }
  }

  function loadDetail(id, first) {
    first = first !== false;
    if (first) {
      detailId = id;
    }
    return M.api('GET', '/api/market/listings/' + encodeURIComponent(id)).then(function (result) {
      if (M.state.closed || detailId !== id || (!first && M.state.view !== 'detail')) {
        return;
      }
      if (result.status !== 200) {
        M.showError(result);
        M.go('browse');
        return;
      }
      renderDetail(result.body, first);
    });
  }

  M.state.handlers.browse = function () {
    buildSearch();
    M.show(M.state.view === 'browse' ? 'browse' : 'loading');
    loadList();
  };

  M.state.handlers.detail = function (id) {
    if (!id) {
      M.go('browse');
      return;
    }
    M.show('loading');
    loadDetail(id, true);
  };

  M.reloadDetail = function () {
    return detailId ? loadDetail(detailId, true) : Promise.resolve();
  };

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.querySelector('[data-search]');
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      query.q = form.querySelector('[name="q"]').value.trim();
      query.category = form.querySelector('[name="category"]').value;
      query.mode = form.querySelector('[name="mode"]').value;
      query.sort = form.querySelector('[name="sort"]').value;
      query.page = 1;
      M.setMessage(null);
      M.go('browse');
    });
  });
}(Market));
