/*
 * 관리 화면 아이템 탭: 전투 표·비교·겉모습 미리보기(content-editor 단계 2, R4.2·R5).
 *
 * 서버 검사 응답(POST /api/admin/items/validate)의 combat·look 을 양식 아래 넓은 칸에 그린다.
 * 계산은 모두 서버가 게임 공식으로 한다. 이 파일은 예시 캐릭터(STR·DEX·CON·숙련 단계) 값을 검사 요청에
 * 실어 보내고, 겉모습 값을 누르면 "그 밖의 최상위 필드" JSON 의 look 에 적는다.
 */

'use strict';

var ItemsPreview = (function () {
  var A = Admin;
  var t = A.text;
  var override = {};
  var recheck = null;
  var editExtra = null;

  function pct(value) {
    return Math.round(value * 100) + '%';
  }

  function signed(value) {
    return value > 0 ? '+' + value : String(value);
  }

  function gradeText(grade) {
    return t('items.grade.' + grade) || String(grade);
  }

  function examples(group) {
    var names = group.examples.join(', ');
    return group.count > group.examples.length ? names + ' …' : names;
  }

  /* 열 머리글은 짧게 두고 아래 범례에 몬스터 예시를 적는다 */
  function legend(heads, groups) {
    return A.el('p', { class: 'note', text: heads.map(function (head, i) {
      return head + ': ' + examples(groups[i]);
    }).join(' · ') });
  }

  /* 모든 행에서 비어 있는 열은 뺀다 */
  function compact(rows) {
    if (!rows.length) {
      return rows;
    }
    var keep = Object.keys(rows[0]).filter(function (key) {
      return key === '' || rows.some(function (row) { return row[key] !== '' && row[key] !== null; });
    });
    return rows.map(function (row) {
      var out = {};
      keep.forEach(function (key) { out[key] = row[key]; });
      return out;
    });
  }

  /* 예시 캐릭터 ----------------------------------------------------------- */

  function numberInput(name, value) {
    var input = A.el('input', { type: 'number', min: '1', max: '30', step: '1', name: name });
    input.value = String(value);
    input.addEventListener('change', function () {
      var parsed = parseInt(input.value, 10);
      if (!isNaN(parsed)) {
        override[name] = parsed;
        recheck();
      }
    });
    return A.el('label', {}, [A.el('span', { text: t('items.pv_' + name) }), input]);
  }

  function tierSelect(value) {
    var select = A.el('select', { name: 'tier' });
    [0, 1, 2, 3].forEach(function (tier) {
      var option = A.el('option', { value: String(tier), text: t('items.tier.' + tier) });
      option.selected = tier === value;
      select.appendChild(option);
    });
    select.addEventListener('change', function () {
      override.tier = parseInt(select.value, 10);
      recheck();
    });
    return A.el('label', {}, [A.el('span', { text: t('items.pv_tier') }), select]);
  }

  function characterRow(who) {
    return A.el('div', { class: 'grid4 pv-character' }, [numberInput('str', who.str), numberInput('dex', who.dex),
      numberInput('con', who.con), tierSelect(who.tier)]);
  }

  /* 전투 표 -------------------------------------------------------------- */

  function weaponTable(table) {
    var heads = table.targets.map(function (group) {
      return t('items.pv_target', { ac: group.ac, red: group.reduction });
    });
    var rows = table.rows.map(function (row) {
      var out = {};
      out[t('items.pv_grade')] = gradeText(row.grade);
      out[t('items.pv_ench')] = signed(row.ench);
      out[t('items.pv_hit_bonus')] = signed(row.hit_bonus);
      out[t('items.pv_dice')] = row.dice;
      row.cells.forEach(function (cell, i) {
        out[heads[i]] = pct(cell.hit) + ' · ' + cell.damage.toFixed(2);
      });
      return out;
    });
    var nodes = [A.el('p', { class: 'note', text: t('items.pv_weapon_note') })];
    if (table.graded_dice_missing) {
      nodes.push(A.el('p', { class: 'note warn', text: t('items.pv_dice_missing') }));
    }
    nodes.push(A.table(rows));
    nodes.push(legend(heads, table.targets));
    return nodes;
  }

  function armorTable(table) {
    var heads = table.attackers.map(function (group) {
      return t('items.pv_attacker', { hit: signed(group.to_hit) });
    });
    function line(grade, ench, def, ac, cells) {
      var out = {};
      out[t('items.pv_grade')] = grade;
      out[t('items.pv_ench')] = ench;
      out.DEF = def;
      out.AC = ac;
      cells.forEach(function (cell, i) { out[heads[i]] = pct(cell); });
      return out;
    }
    var rows = [line(t('items.pv_bare'), '', '', table.bare_ac, table.bare_cells)];
    table.rows.forEach(function (row) {
      rows.push(line(gradeText(row.grade), signed(row.ench), row.def, row.ac, row.cells));
    });
    return [A.el('p', { class: 'note', text: t('items.pv_armor_note', { slot: table.slot || '-' }) }), A.table(rows),
      legend(heads, table.attackers)];
  }

  function bonusTable(table) {
    var rows = Object.keys(table.bonus || {}).map(function (key) { return { key: key, value: table.bonus[key] }; });
    return [A.el('p', { class: 'note', text: t('items.pv_bonus_note') }), A.table(rows, ['key', 'value'])];
  }

  function compareTable(combat) {
    var target = combat.compare_target;
    var damageHead = target ? t('items.pv_cmp_damage', { ac: target.ac, red: target.reduction }) : '-';
    var rows = (combat.compare || []).map(function (row) {
      var out = { '': row.current ? '▶' : '' };
      out.id = row.template_id + (row.hidden ? ' (' + t('items.hidden') + ')' : '');
      out[t('items.pv_name')] = row.name_ko;
      out[t('items.f_slot')] = row.slot || '';
      out[t('items.pv_dice')] = row.dice || '';
      out[damageHead] = row.damage === null ? '' : row.damage.toFixed(2);
      out[t('items.pv_weapon_hit')] = row.dice ? signed(row.hit_bonus) : '';
      out.DEF = row.def === null ? '' : row.def;
      out.STR = row.str_required || '';
      out[t('items.f_weight')] = row.weight;
      out[t('items.pv_other_bonus')] = Object.keys(row.bonus).map(function (k) { return k + ' ' + row.bonus[k]; }).join(', ');
      return out;
    });
    var damaged = (combat.compare || []).some(function (row) { return row.damage !== null; });
    var note = t('items.pv_compare_note') + (target && damaged ? ' ' + damageHead + ': ' + examples(target) : '');
    return [A.el('h4', { text: t('items.pv_compare') }), A.el('p', { class: 'note', text: note }), A.table(compact(rows))];
  }

  function combatSection(combat) {
    var nodes = [A.el('h3', { text: t('items.pv_combat') })];
    if (!combat || combat.error) {
      nodes.push(A.el('p', { class: 'note warn', text: (combat && combat.error) || '-' }));
      return A.el('section', { class: 'box pv-section' }, nodes);
    }
    nodes.push(characterRow(combat.character));
    var table = combat.table;
    var body = table.kind === 'weapon' ? weaponTable(table) : table.kind === 'armor' ? armorTable(table) : bonusTable(table);
    nodes = nodes.concat(body);
    if ((combat.compare || []).length) {
      nodes = nodes.concat(compareTable(combat));
    }
    return A.el('section', { class: 'box pv-section' }, nodes);
  }

  /* 겉모습 --------------------------------------------------------------- */

  function valueChip(key, value, current, bare) {
    var label = value.id + (value.id === bare ? ' (' + t('items.pv_bare_value') + ')' : '');
    var chip = A.el('button', { type: 'button', class: 'chip' + (value.id === current ? ' on' : ''),
      title: value.used_by.length ? t('items.pv_used_by') + ': ' + value.used_by.join(', ') : label }, []);
    if (value.rgb) {
      chip.appendChild(A.el('span', { class: 'swatch', style: 'background:' + value.rgb }));
    }
    chip.appendChild(document.createTextNode(label));
    if (value.used_by.length) {
      chip.appendChild(A.el('small', { text: ' · ' + value.used_by.length }));
    }
    chip.addEventListener('click', function () { editExtra(key, value.id === current ? null : value.id); });
    return chip;
  }

  function lookSection(look) {
    var nodes = [A.el('h3', { text: t('items.pv_look') })];
    if (!look || look.error) {
      nodes.push(A.el('p', { class: 'note warn', text: (look && look.error) || '-' }));
      return A.el('section', { class: 'box pv-section' }, nodes);
    }
    (look.errors || []).forEach(function (error) { nodes.push(A.el('p', { class: 'note warn', text: error })); });
    if (!look.shown) {
      nodes.push(A.el('p', { class: 'note', text: t('items.pv_look_hidden', { slot: look.slot || '-' }) }));
      return A.el('section', { class: 'box pv-section' }, nodes);
    }
    var gear = Object.keys(look.gear_look || {}).map(function (slot) { return slot + ' → ' + look.gear_look[slot]; });
    nodes.push(A.el('p', { class: 'note', text: t('items.pv_gear', { gear: gear.join(', ') || t('items.pv_gear_none'),
      material: look.material }) }));
    var worn = Object.keys(look.worn || {}).map(function (key) {
      return { key: key, value: look.worn[key], changed: look.changed.indexOf(key) !== -1 ? '●' : '' };
    });
    nodes.push(A.el('h4', { text: t('items.pv_worn') }));
    nodes.push(A.table(worn, ['key', 'value', 'changed']));
    if (look.keys.length) {
      nodes.push(A.el('h4', { text: t('items.pv_look_values') }));
      nodes.push(A.el('p', { class: 'note', text: t('items.pv_look_note') }));
    }
    look.keys.forEach(function (entry) {
      nodes.push(A.el('div', { class: 'pv-look-key' }, [A.el('strong', { text: entry.key }),
        A.el('div', { class: 'chips' }, entry.values.map(function (value) {
          return valueChip(entry.key, value, entry.current, entry.bare);
        }))]));
    });
    return A.el('section', { class: 'box pv-section' }, nodes);
  }

  /* 바깥 ----------------------------------------------------------------- */

  function render(body) {
    var target = document.querySelector('[data-items-extra]');
    if (!target) {
      return;
    }
    A.fill('[data-items-extra]', A.el('div', { class: 'pv-grid' }, [combatSection(body.combat), lookSection(body.look)]));
  }

  /* 새 정의를 열 때. onRecheck: 다시 검사, onLook(key, value|null): look 값 적기 */
  function reset(onRecheck, onLook) {
    override = {};
    recheck = onRecheck;
    editExtra = onLook;
  }

  return { render: render, reset: reset, character: function () { return Object.assign({}, override); } };
}());
