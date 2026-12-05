/*
 * 경매장 팔기(경매장 R2, R10.1, design 9장, tasks A3.2).
 *
 * GET /api/market/me 의 inventory(등록 가능 여부 reject 포함)와 skins(잠금 tradable_at, 남은 재판매
 * trades_left)에서 고르고, 방식(고정가·입찰), 가격 또는 시작가와 기간, 수량(스택 일부, O17)을 넣어
 * POST /api/market/listings 로 보낸다. 수수료 안내는 서버 설정(config.fees)으로 쓰고, 받을 금액
 * 계산은 서버의 sale_fee 와 같은 식(만분율 내림, 최소 sale_min, 가격을 넘지 않음)이다. 판정은 서버가 한다.
 */

'use strict';

(function (M) {
  function rejectText(code, row) {
    if (!code) {
      return null;
    }
    if (code === 'TRADE_LOCKED' && row.tradable_at) {
      return M.text('sell.skin_locked', { date: M.when(row.tradable_at) });
    }
    return M.text('reject.' + code.toLowerCase()) || code;
  }

  function saleFee(price, cfg) {
    return Math.min(price, Math.max(Math.floor(price * cfg.fees.sale_bp / 10000), cfg.fees.sale_min));
  }

  function choice(label, reject, extra, onChoose) {
    var button = M.el('button', { 'class': 'button', type: 'button', disabled: !!reject, text: M.text('sell.choose') });
    button.addEventListener('click', onChoose);
    return M.el('li', {}, [
      M.el('div', { 'class': 'lot-head' }, [M.el('strong', { text: label })].concat(extra)),
      M.el('div', { 'class': 'lot-meta' }, [
        reject ? M.el('span', { 'class': 'dim', text: reject }) : null, button
      ])
    ]);
  }

  function itemList(mine) {
    if (!mine.inventory.length) {
      return M.el('p', { 'class': 'note', text: M.text('sell.none') });
    }
    return M.el('ul', { 'class': 'lots' }, mine.inventory.map(function (row) {
      var label = M.itemName(row) + (row.quantity > 1 ? ' ×' + row.quantity : '');
      var extra = row.category ? [M.el('span', { 'class': 'dim', text: M.categoryText(row.category) })] : [];
      return choice(label, rejectText(row.reject, row), extra, function () { openForm({ item: row }); });
    }));
  }

  function skinList(mine) {
    if (!mine.skins.length) {
      return M.el('p', { 'class': 'note', text: M.text('sell.none') });
    }
    return M.el('ul', { 'class': 'lots' }, mine.skins.map(function (row) {
      var label = row.name[M.state.locale] || row.name.en || row.id;
      var extra = [M.el('span', { 'class': 'dim', text: M.text('sell.skin_left', { n: row.trades_left }) })];
      if (row.reject === 'TRADE_LOCKED') {
        extra.push(M.el('span', { 'class': 'tag', text: M.text('sell.skin_locked', { date: M.when(row.tradable_at) }) }));
      }
      var li = choice(label, row.reject === 'TRADE_LOCKED' ? null : rejectText(row.reject, row), extra, function () {
        openForm({ skin: row });
      });
      // 잠금 중인 스킨은 버튼만 끈다(잠금 끝 시각은 위 표시에 있다)
      li.querySelector('button').disabled = !!row.reject;
      return li;
    }));
  }

  function feeNotes(cfg, price) {
    var notes = [
      M.el('li', { text: M.text('sell.fee_listing', { fee: M.unitsText(cfg.fees.listing) }) }),
      M.el('li', { text: M.text('sell.fee_sale', { pct: cfg.fees.sale_bp / 100, min: cfg.fees.sale_min }) })
    ];
    if (price >= cfg.min_price) {
      notes.push(M.el('li', { text: M.text('sell.net', {
        price: M.unitsText(price), net: M.unitsText(price - saleFee(price, cfg)) }) }));
    }
    notes.push(M.el('li', { text: M.text('sell.cancel_rule') }));
    return notes;
  }

  function openForm(pick) {
    var cfg = M.config();
    var row = pick.item || pick.skin;
    var name = pick.item ? M.itemName(row) : (row.name[M.state.locale] || row.name.en);
    var form = M.fill('[data-sell-form]', []);
    form.hidden = false;
    var fields = [M.el('h2', { text: M.text('sell.form_title', { name: name }) })];
    var qty = null;
    if (pick.item && row.quantity > 1) {
      qty = M.el('input', { name: 'quantity', type: 'number', min: 1, max: row.quantity, step: 1, value: row.quantity });
      fields.push(M.el('label', {}, [M.el('span', { text: M.text('sell.quantity', { n: row.quantity }) }), qty]));
    }
    var modes = M.el('fieldset', { 'class': 'modes' }, [M.el('legend', { text: M.text('sell.mode') })].concat(
      ['fixed', 'auction'].map(function (mode) {
        return M.el('label', { 'class': 'radio' }, [
          M.el('input', { type: 'radio', name: 'mode', value: mode, checked: mode === 'fixed' }),
          M.el('span', { text: M.text('sell.mode.' + mode) })
        ]);
      })));
    var priceLabel = M.el('span', { text: M.text('sell.price') });
    var price = M.el('input', { name: 'price', type: 'number', step: 1, required: true });
    var duration = M.el('select', { name: 'duration_h' }, cfg.durations_h.map(function (h) {
      return M.el('option', { value: h, text: M.text('sell.hours', { n: h }) });
    }));
    var durationLabel = M.el('label', { hidden: true }, [M.el('span', { text: M.text('sell.duration') }), duration]);
    var fixedNote = M.el('p', { 'class': 'note', text: M.text('sell.fixed_length', { n: cfg.fixed_hours }) });
    var notes = M.el('ul', { 'class': 'steps' });
    var submit = M.el('button', { 'class': 'button primary', type: 'submit', text: M.text('sell.submit') });
    var cancel = M.el('button', { 'class': 'link', type: 'button', text: M.text('action.cancel') });
    cancel.addEventListener('click', function () { form.hidden = true; });

    function mode() {
      return form.querySelector('input[name="mode"]:checked').value;
    }
    function update() {
      var auction = mode() === 'auction';
      priceLabel.textContent = M.text(auction ? 'sell.start' : 'sell.price');
      durationLabel.hidden = !auction;
      fixedNote.hidden = auction;
      M.fill(notes, feeNotes(cfg, parseInt(price.value, 10) || 0));
    }
    fields.push(modes, M.el('label', {}, [priceLabel, price]),
      M.el('p', { 'class': 'note', text: M.text('sell.min_price', { n: cfg.min_price }) }),
      durationLabel, fixedNote, notes, M.el('div', { 'class': 'actions-row' }, [submit, cancel]));
    fields.forEach(function (node) { form.appendChild(node); });
    form.onchange = update;
    form.oninput = update;
    form.onsubmit = function (event) {
      event.preventDefault();
      var body = { mode: mode() };
      body[body.mode === 'fixed' ? 'price' : 'start_price'] = parseInt(price.value, 10);
      if (body.mode === 'auction') {
        body.duration_h = parseInt(duration.value, 10);
      }
      if (pick.item) {
        body.object_id = row.object_id;
        if (qty) {
          body.quantity = parseInt(qty.value, 10);
        }
      } else {
        body.copy_id = row.copy_id;
      }
      submit.disabled = true;
      M.api('POST', '/api/market/listings', body).then(function (result) {
        submit.disabled = false;
        if (result.status !== 201) {
          M.showError(result);
          return null;
        }
        M.setMessage('sell.done');
        return M.loadMine().then(function () { M.go('listing/' + result.body.listing.id); });
      });
    };
    update();
    price.focus();
  }

  function render(mine) {
    M.show('sell');
    var cannot = document.querySelector('[data-sell-cannot]');
    cannot.hidden = !mine.eligibility;
    cannot.textContent = mine.eligibility
      ? M.text('sell.cannot', { reason: M.text('reason.' + mine.eligibility) || mine.eligibility }) : '';
    document.querySelector('[data-sell-form]').hidden = true;
    M.fill('[data-sell-items]', itemList(mine));
    M.fill('[data-sell-skins]', skinList(mine));
  }

  M.state.handlers.sell = function () {
    M.show('loading');
    M.loadMine().then(function (mine) {
      if (mine) {
        render(mine);
      }
    });
  };
}(Market));
