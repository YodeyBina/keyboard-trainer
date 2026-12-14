/**
 * מאמן קיצורי המקלדת - הלוגיקה.
 * כל זיהוי המקשים מבוסס על event.code (מיקום פיזי), ולכן אינו תלוי בשפת ההקלדה.
 */
(function () {
  'use strict';

  const { SHORTCUTS, PACKS, keyLabel } = window;

  /* ===== קבועים ===== */

  const STORAGE_KEY = 'kbd-trainer:v1';
  const AUTO_NEXT_DELAY = 1400;
  const MOD_ORDER = ['MetaLeft', 'ControlLeft', 'ShiftLeft', 'AltLeft'];
  const MODIFIERS = new Set(MOD_ORDER);

  /* מקלדת על המסך: [code, רוחב, תווית, אות עברית] */
  const letter = (ch, he) => ['Key' + ch, 1, ch, he];
  const BOARD = [
    [['Escape', 1.25], ...Array.from({ length: 12 }, (_, i) => ['F' + (i + 1), 1]), ['PrintScreen', 1.25], ['Delete', 1.25]],
    [['Backquote', 1, '`', ';'], ...'1234567890'.split('').map((d) => ['Digit' + d, 1]), ['Minus', 1], ['Equal', 1], ['Backspace', 2, '⌫'], ['Home', 1]],
    [['Tab', 1.5], letter('Q', '/'), letter('W', "'"), letter('E', 'ק'), letter('R', 'ר'), letter('T', 'א'), letter('Y', 'ט'),
      letter('U', 'ו'), letter('I', 'ן'), letter('O', 'ם'), letter('P', 'פ'), ['BracketLeft', 1], ['BracketRight', 1], ['Backslash', 1.5], ['PageUp', 1]],
    [['CapsLock', 1.75, 'Caps'], letter('A', 'ש'), letter('S', 'ד'), letter('D', 'ג'), letter('F', 'כ'), letter('G', 'ע'), letter('H', 'י'),
      letter('J', 'ח'), letter('K', 'ל'), letter('L', 'ך'), ['Semicolon', 1, ';', 'ף'], ['Quote', 1, "'", ','], ['Enter', 2.25], ['PageDown', 1]],
    [['ShiftLeft', 2.25], letter('Z', 'ז'), letter('X', 'ס'), letter('C', 'ב'), letter('V', 'ה'), letter('B', 'נ'), letter('N', 'מ'),
      letter('M', 'צ'), ['Comma', 1, ',', 'ת'], ['Period', 1, '.', 'ץ'], ['Slash', 1, '/', '.'], ['ShiftRight', 1.75], ['ArrowUp', 1], ['End', 1]],
    [['ControlLeft', 1.25], ['MetaLeft', 1.25], ['AltLeft', 1.25], ['Space', 6.5], ['AltRight', 1.25], ['ControlRight', 1.5],
      ['ArrowLeft', 1], ['ArrowDown', 1], ['ArrowRight', 1]]
  ];

  /* ===== עזרים ===== */

  const $ = (id) => document.getElementById(id);

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /** ControlRight -> ControlLeft וכן הלאה */
  const normalize = (code) => code.replace(/^(Control|Shift|Alt|Meta|OS)(Left|Right)$/, (_, m) => (m === 'OS' ? 'Meta' : m) + 'Left');

  /** סדר אחיד לתצוגה: מודיפיקטורים קודם */
  function sortCodes(codes) {
    const rank = (c) => (MODIFIERS.has(c) ? MOD_ORDER.indexOf(c) : MOD_ORDER.length);
    return [...new Set(codes)].sort((a, b) => rank(a) - rank(b));
  }

  const sameCombo = (a, b) => {
    const x = new Set(a);
    const y = new Set(b);
    return x.size === y.size && [...x].every((c) => y.has(c));
  };

  function renderCombo(container, codes, withPlus = true) {
    container.replaceChildren();
    codes.forEach((code, i) => {
      if (i && withPlus) container.append(el('span', 'plus', '+'));
      container.append(el('kbd', MODIFIERS.has(code) ? 'is-mod' : '', keyLabel(code)));
    });
  }

  /* ===== שמירה מקומית ===== */

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch {
      return {};
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        done: [...state.done],
        pack: state.pack,
        autoNext: ui.autoNext.checked,
        hideKeys: ui.hideKeys.checked
      }));
    } catch {
      /* גלישה פרטית או אחסון חסום: ממשיכים בלי לשמור */
    }
  }

  /* ===== מצב ===== */

  const ui = {};
  ['packs', 'search', 'progressText', 'progressTrack', 'progressFill', 'resetBtn', 'practiceView', 'sheetView', 'sheetBody',
    'emptyState', 'clearSearchBtn', 'taskGroup', 'taskCount', 'taskName', 'taskDesc', 'taskCombo', 'notice', 'held', 'feedback',
    'prevBtn', 'nextBtn', 'shuffleBtn', 'hideKeys', 'autoNext', 'clearBtn', 'checkBtn', 'board', 'boardScroll', 'queue', 'printBtn']
    .forEach((id) => { ui[id] = $(id); });

  const stored = load();
  const knownIds = new Set(SHORTCUTS.map((s) => s.id));

  const state = {
    mode: 'practice',
    pack: PACKS.some((p) => p.id === stored.pack) ? stored.pack : 'all',
    query: '',
    list: [],             // הקיצורים לאחר סינון, בסדר התרגול
    currentId: null,
    shuffled: false,
    order: SHORTCUTS.map((s) => s.id),
    done: new Set((Array.isArray(stored.done) ? stored.done : []).filter((id) => knownIds.has(id))),
    solved: false,
    revealed: false,      // במצב אתגר: המקשים נחשפים אחרי טעות או הצלחה
    physical: new Map(),  // code מקורי -> code מנורמל, מקשים שמוחזקים כרגע
    sticky: new Set(),    // מקשים שנבחרו במקלדת שעל המסך
    chord: null,          // צירוף של מודיפיקטורים בלבד שנבנה כרגע
    flash: null,          // { codes, cls } צביעה זמנית במקלדת
    timer: 0,
    flashTimer: 0
  };

  const current = () => state.list.find((s) => s.id === state.currentId) || null;

  /* ===== סינון ===== */

  function matchesQuery(s) {
    const q = state.query.trim().toLowerCase();
    if (!q) return true;
    const combo = s.labels.join('+').toLowerCase();
    if (q.includes('+')) return combo.includes(q.replace(/\s/g, ''));
    return [s.name, s.description, s.group, combo].join(' ').toLowerCase().includes(q);
  }

  const inPack = (s) => state.pack === 'all' || s.category === state.pack;

  function applyFilter() {
    const byId = new Map(SHORTCUTS.map((s) => [s.id, s]));
    state.list = state.order.map((id) => byId.get(id)).filter((s) => inPack(s) && matchesQuery(s));
    const keep = state.list.some((s) => s.id === state.currentId);
    if (!keep) {
      const next = state.list.find((s) => !state.done.has(s.id)) || state.list[0];
      state.currentId = next ? next.id : null;
      resetAttempt();
    }
    render();
  }

  /* ===== ציור המסך ===== */

  function render() {
    const empty = state.list.length === 0;
    ui.emptyState.hidden = !empty;
    ui.practiceView.hidden = empty || state.mode !== 'practice';
    ui.sheetView.hidden = empty || state.mode !== 'sheet';
    renderProgress();
    if (empty) return;
    if (state.mode === 'practice') {
      renderTask();
      renderQueue();
      renderKeys();
    } else {
      renderSheet();
    }
  }

  function renderProgress() {
    const pool = SHORTCUTS.filter(inPack);
    const count = pool.filter((s) => state.done.has(s.id)).length;
    ui.progressText.textContent = `${count} מתוך ${pool.length} תורגלו`;
    ui.progressFill.style.width = `${pool.length ? (count / pool.length) * 100 : 0}%`;
    ui.progressTrack.setAttribute('aria-valuemax', pool.length);
    ui.progressTrack.setAttribute('aria-valuenow', count);
  }

  function renderTask() {
    const s = current();
    if (!s) return;
    ui.taskGroup.textContent = s.group;
    ui.taskCount.textContent = `${state.list.indexOf(s) + 1} מתוך ${state.list.length}`;
    ui.taskName.textContent = s.name;
    ui.taskDesc.textContent = s.description;

    const hidden = ui.hideKeys.checked && !state.revealed;
    if (hidden) {
      ui.taskCombo.replaceChildren(...s.codes.map(() => el('kbd', 'secret', '?')));
      ui.taskCombo.setAttribute('aria-label', 'המקשים מוסתרים');
    } else {
      renderCombo(ui.taskCombo, s.codes);
      ui.taskCombo.removeAttribute('aria-label');
    }

    ui.notice.hidden = !s.osBlocked;
    if (s.osBlocked) {
      const title = el('strong', '', 'את הקיצור הזה תופסים Windows או הדפדפן. ');
      const body = document.createTextNode(
        (s.warning ? s.warning + ' ' : '') + 'תרגלו אותו בלחיצה על המקשים במקלדת שעל המסך.');
      ui.notice.replaceChildren(title, body);
    }

    ui.nextBtn.textContent = state.solved ? 'לקיצור הבא' : 'דילוג';
  }

  function renderQueue() {
    const items = state.list.map((s) => {
      const li = el('li');
      const btn = el('button', state.done.has(s.id) ? 'done' : '');
      btn.type = 'button';
      btn.dataset.id = s.id;
      if (s.id === state.currentId) btn.setAttribute('aria-current', 'true');
      const mark = el('span', 'mark');
      mark.setAttribute('aria-hidden', 'true');
      btn.append(mark, el('span', '', s.name));
      if (state.done.has(s.id)) btn.append(el('span', 'sr-only', 'תורגל'));
      li.append(btn);
      return li;
    });
    const scroll = ui.queue.scrollTop;
    ui.queue.replaceChildren(...items);
    ui.queue.scrollTop = scroll;

    /* גוללים רק את הרשימה עצמה, לא את הדף */
    const active = ui.queue.querySelector('[aria-current="true"]');
    if (active) {
      const box = ui.queue.getBoundingClientRect();
      const row = active.getBoundingClientRect();
      if (row.top < box.top) ui.queue.scrollTop -= box.top - row.top;
      else if (row.bottom > box.bottom) ui.queue.scrollTop += row.bottom - box.bottom;
    }
  }

  function renderSheet() {
    const groups = new Map();
    SHORTCUTS.filter((s) => inPack(s) && matchesQuery(s)).forEach((s) => {
      if (!groups.has(s.group)) groups.set(s.group, []);
      groups.get(s.group).push(s);
    });

    ui.sheetBody.replaceChildren(...[...groups].map(([name, items]) => {
      const box = el('section', 'sheet-group');
      const ul = el('ul');
      items.forEach((s) => {
        const li = el('li');
        const row = el('button', 'row' + (state.done.has(s.id) ? ' done' : ''));
        row.type = 'button';
        row.dataset.id = s.id;

        const mark = el('span', 'mark');
        mark.setAttribute('aria-hidden', 'true');

        const text = el('span');
        const title = el('strong', '', s.name);
        if (s.osBlocked) title.append(el('span', 'tag', 'רק במקלדת שעל המסך'));
        text.append(title, el('small', '', s.description));

        const combo = el('span', 'combo');
        combo.dir = 'ltr';
        renderCombo(combo, s.codes);

        row.append(mark, text, combo);
        li.append(row);
        ul.append(li);
      });
      box.append(el('h3', '', name), ul);
      return box;
    }));
  }

  /** מצב המקשים: לחוצים, רמז, תוצאה */
  function renderKeys() {
    const s = current();
    const held = new Set([...state.physical.values(), ...state.sticky]);
    const showHint = s && !(ui.hideKeys.checked && !state.revealed);

    ui.board.querySelectorAll('.key').forEach((key) => {
      const code = normalize(key.dataset.code);
      const flash = state.flash && state.flash.codes.includes(code);
      key.classList.toggle('down', held.has(code) && !flash);
      key.classList.toggle('good', Boolean(flash) && state.flash.cls === 'good');
      key.classList.toggle('wrong', Boolean(flash) && state.flash.cls === 'wrong');
      /* הרמז מסומן רק על הצד השמאלי, כדי לא להציף את המקלדת */
      key.classList.toggle('hint', Boolean(showHint) && !held.has(code) && !flash && s.codes.includes(key.dataset.code));
      if (MODIFIERS.has(code)) key.setAttribute('aria-pressed', String(state.sticky.has(code)));
    });

    if (held.size) renderCombo(ui.held, sortCodes([...held]));
    else ui.held.replaceChildren(el('span', 'none', 'אין'));
  }

  function setFeedback(type, text, codes) {
    ui.feedback.className = 'feedback';
    ui.feedback.replaceChildren(el('span', '', text));
    if (codes) {
      const combo = el('span', 'combo');
      combo.dir = 'ltr';
      renderCombo(combo, codes);
      ui.feedback.append(combo);
    }
    if (type) {
      void ui.feedback.offsetWidth; // מאפשר להפעיל שוב את אנימציית הטעות
      ui.feedback.classList.add(type);
    }
  }

  function flash(codes, cls) {
    clearTimeout(state.flashTimer);
    state.flash = { codes, cls };
    renderKeys();
    state.flashTimer = setTimeout(() => {
      state.flash = null;
      renderKeys();
    }, cls === 'good' ? AUTO_NEXT_DELAY : 700);
  }

  /* ===== מהלך התרגול ===== */

  function resetAttempt() {
    clearTimeout(state.timer);
    clearTimeout(state.flashTimer);
    state.solved = false;
    state.revealed = false;
    state.sticky.clear();
    state.chord = null;
    state.flash = null;
    setFeedback('', 'לחצו את הצירוף במקלדת, או בחרו אותו במקלדת שעל המסך.');
  }

  function goTo(id) {
    state.currentId = id;
    resetAttempt();
    render();
  }

  function step(delta) {
    const i = state.list.findIndex((s) => s.id === state.currentId);
    const n = state.list.length;
    if (n) goTo(state.list[(i + delta + n) % n].id);
  }

  function evaluate(codes) {
    const s = current();
    if (!s || state.solved) return;
    const pressed = sortCodes(codes);
    state.sticky.clear();

    if (sameCombo(pressed, s.codes)) {
      state.solved = true;
      state.revealed = true;
      const isNew = !state.done.has(s.id);
      state.done.add(s.id);
      save();
      /* עוצרים לחגוג רק ברגע שבו הרשימה הושלמה */
      const allDone = isNew && state.list.every((x) => state.done.has(x.id));
      setFeedback('ok', allDone ? 'נכון, וסיימתם את כל הקיצורים ברשימה הזו!' : 'נכון!', s.codes);
      flash(s.codes, 'good');
      renderTask();
      renderQueue();
      renderProgress();
      if (ui.autoNext.checked && !allDone) state.timer = setTimeout(() => step(1), AUTO_NEXT_DELAY);
      return;
    }

    state.revealed = true;
    const missing = s.codes.filter((c) => !pressed.includes(c));
    const extra = pressed.filter((c) => !s.codes.includes(c));
    let text = 'לא בדיוק. לחצתם:';
    if (!extra.length && missing.length) text = 'חסר מקש. לחצתם:';
    else if (!missing.length && extra.length) text = 'יש מקש מיותר. לחצתם:';
    setFeedback('bad', text, pressed);
    renderTask();
    flash(pressed, 'wrong');
  }

  /* ===== מקלדת פיזית ===== */

  const isTyping = (target) => target instanceof HTMLInputElement && target.type !== 'checkbox';

  /** המודיפיקטורים הפעילים לפי האירוע. מתקן מקשים שאירוע ה-keyup שלהם אבד. */
  function syncModifiers(e) {
    const flags = { ControlLeft: e.ctrlKey, ShiftLeft: e.shiftKey, AltLeft: e.altKey, MetaLeft: e.metaKey };
    const self = normalize(e.code);
    Object.entries(flags).forEach(([mod, on]) => {
      if (mod === self) return;
      const keys = [...state.physical].filter(([, n]) => n === mod).map(([raw]) => raw);
      if (on && !keys.length) state.physical.set(mod, mod);
      if (!on) keys.forEach((raw) => state.physical.delete(raw));
    });
  }

  function onKeyDown(e) {
    if (state.mode !== 'practice' || ui.practiceView.hidden || isTyping(e.target) || !e.code) return;

    const s = current();
    if (!s) return;

    const code = normalize(e.code);
    const isMod = MODIFIERS.has(code);

    /* AltGr נשלח כ-Ctrl+AltRight: מתעלמים מה-Ctrl המדומה */
    const altGr = e.key === 'AltGraph';
    if (altGr) state.physical.delete('ControlLeft');
    else syncModifiers(e);
    state.physical.set(e.code, code);

    const mods = sortCodes([...state.physical.values()].filter((c) => MODIFIERS.has(c)));

    if (isMod) {
      if (mods.includes('MetaLeft') || mods.includes('AltLeft')) e.preventDefault();
      if (!e.repeat) state.chord = { codes: mods, used: false };
      renderKeys();
      return;
    }

    if (state.chord) state.chord.used = true;

    const combo = sortCodes([...mods, code]);
    const hasCommandMod = mods.some((m) => m !== 'ShiftLeft');
    const isTarget = sameCombo(combo, s.codes);

    /* Enter אחרי הצלחה: לקיצור הבא */
    if (state.solved && code === 'Enter' && !mods.length) {
      e.preventDefault();
      step(1);
      return;
    }

    /* Escape לבדו מנקה את הבחירה */
    if (code === 'Escape' && !mods.length && !isTarget) {
      resetAttempt();
      render();
      return;
    }

    /* מקשי ניווט רגילים נשארים לשימוש בדף (נגישות) */
    const navigation = !hasCommandMod && ['Tab', 'Enter', 'Space', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown'].includes(code);
    if (navigation && !isTarget) {
      renderKeys();
      return;
    }

    /* עוצרים את פעולת הדפדפן (שמירה, חיפוש, הדפסה וכו') */
    if (hasCommandMod || isTarget || /^F\d+$/.test(code)) e.preventDefault();

    if (!e.repeat) evaluate(combo);
    renderKeys();
  }

  function onKeyUp(e) {
    if (!e.code) return;
    const code = normalize(e.code);

    /* ב-Windows אירוע PrintScreen מגיע רק בשחרור */
    if (code === 'PrintScreen' && !isTyping(e.target) && state.mode === 'practice') {
      evaluate([...[...state.physical.values()].filter((c) => MODIFIERS.has(c)), code]);
    }

    /* צירוף של מודיפיקטורים בלבד (כמו Alt+Shift) נבדק בשחרור */
    if (MODIFIERS.has(code) && state.chord && !state.chord.used && state.mode === 'practice' && !isTyping(e.target)) {
      const s = current();
      const { codes } = state.chord;
      state.chord = null;
      if (s && (codes.length > 1 || sameCombo(codes, s.codes))) evaluate(codes);
    }

    if (MODIFIERS.has(code)) e.preventDefault(); // מונע מ-Alt לפתוח את תפריט הדפדפן
    state.physical.delete(e.code);
    state.physical.delete(code);
    if (state.mode === 'practice') renderKeys();
  }

  /** כשהחלון מאבד מיקוד (Alt+Tab, מקש Win) אירועי השחרור לא מגיעים */
  function onBlur() {
    const grabbed = state.physical.size > 0;
    state.physical.clear();
    state.chord = null;
    if (state.mode !== 'practice') return;
    renderKeys();
    if (grabbed && !state.solved && current()?.osBlocked) {
      setFeedback('', 'המערכת תפסה את הצירוף. תרגלו אותו במקלדת שעל המסך.');
    }
  }

  /* ===== מקלדת על המסך ===== */

  function buildBoard() {
    ui.board.replaceChildren(...BOARD.map((row) => {
      const line = el('div', 'board-row');
      row.forEach(([raw, width, label, he]) => {
        const code = normalize(raw);
        const key = el('button', 'key' + (MODIFIERS.has(code) ? ' is-mod' : '') + (he ? ' dual' : ''));
        key.type = 'button';
        key.dataset.code = raw;
        key.style.setProperty('--w', width);
        const text = label || (raw === 'Space' ? 'רווח' : keyLabel(code));
        key.append(el('span', 'en', text));
        if (he) key.append(el('span', 'he', he));
        key.setAttribute('aria-label', text);
        line.append(key);
      });
      return line;
    }));
  }

  function onBoardClick(e) {
    const key = e.target.closest('.key');
    if (!key || !current()) return;
    if (state.solved) {
      setFeedback('ok', 'כבר עניתם נכון. אפשר לעבור לקיצור הבא.');
      return;
    }

    const code = normalize(key.dataset.code);
    state.flash = null;

    if (MODIFIERS.has(code)) {
      if (state.sticky.has(code)) state.sticky.delete(code);
      else state.sticky.add(code);
      /* צירוף ללא מקש רגיל נבדק ברגע שהוא מושלם */
      if (sameCombo([...state.sticky], current().codes)) evaluate([...state.sticky]);
      else setFeedback('', 'עכשיו בחרו את המקש הבא. לצירוף של Alt, Ctrl, Shift או Win בלבד, סיימו ב"בדיקה".');
      renderKeys();
      return;
    }

    evaluate([...state.sticky, ...[...state.physical.values()].filter((c) => MODIFIERS.has(c)), code]);
  }

  /* ===== אירועים ===== */

  function setMode(mode) {
    state.mode = mode;
    state.physical.clear();
    document.querySelectorAll('.modes button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    resetAttempt();
    render();
  }

  function buildPacks() {
    ui.packs.replaceChildren(...PACKS.map((p) => {
      const btn = el('button', '', p.name);
      btn.type = 'button';
      btn.dataset.pack = p.id;
      btn.setAttribute('aria-pressed', String(p.id === state.pack));
      return btn;
    }));
  }

  function toggleShuffle() {
    state.shuffled = !state.shuffled;
    state.order = SHORTCUTS.map((s) => s.id);
    if (state.shuffled) {
      for (let i = state.order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [state.order[i], state.order[j]] = [state.order[j], state.order[i]];
      }
      state.currentId = null;
    }
    ui.shuffleBtn.setAttribute('aria-pressed', String(state.shuffled));
    applyFilter();
  }

  /* איפוס בשתי לחיצות, כדי שלא יימחק בטעות */
  let resetArmed = 0;
  function onReset() {
    if (!resetArmed) {
      ui.resetBtn.textContent = 'לחצו שוב לאיפוס';
      resetArmed = setTimeout(disarmReset, 3000);
      return;
    }
    disarmReset();
    state.done.clear();
    save();
    resetAttempt();
    render();
  }
  function disarmReset() {
    clearTimeout(resetArmed);
    resetArmed = 0;
    ui.resetBtn.textContent = 'איפוס';
  }

  function bind() {
    document.querySelector('.modes').addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (btn) setMode(btn.dataset.mode);
    });

    ui.packs.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      state.pack = btn.dataset.pack;
      ui.packs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      save();
      applyFilter();
    });

    ui.search.addEventListener('input', () => {
      state.query = ui.search.value;
      applyFilter();
    });

    ui.clearSearchBtn.addEventListener('click', () => {
      ui.search.value = state.query = '';
      applyFilter();
      ui.search.focus();
    });

    ui.queue.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (btn) goTo(btn.dataset.id);
    });

    ui.sheetBody.addEventListener('click', (e) => {
      const row = e.target.closest('.row');
      if (!row) return;
      state.currentId = row.dataset.id;
      setMode('practice');
      window.scrollTo({ top: 0 });
    });

    ui.prevBtn.addEventListener('click', () => step(-1));
    ui.nextBtn.addEventListener('click', () => step(1));
    ui.shuffleBtn.addEventListener('click', toggleShuffle);
    ui.hideKeys.addEventListener('change', () => { state.revealed = state.solved; save(); render(); });
    ui.autoNext.addEventListener('change', () => { clearTimeout(state.timer); save(); });
    ui.resetBtn.addEventListener('click', onReset);
    ui.printBtn.addEventListener('click', () => window.print());

    ui.board.addEventListener('click', onBoardClick);
    ui.clearBtn.addEventListener('click', () => { resetAttempt(); render(); });
    ui.checkBtn.addEventListener('click', () => {
      if (state.sticky.size) evaluate([...state.sticky]);
      else if (!state.solved) setFeedback('', 'קודם בחרו מקשים במקלדת שעל המסך.');
      renderKeys();
    });

    /* capture: קודמים לטיפול ברירת המחדל של רכיבי הדף */
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    window.addEventListener('blur', onBlur);

    /* לחיצה בעכבר לא משאירה מיקוד על כפתור, כך ש-Enter ו-רווח לא יפעילו אותו שוב */
    document.addEventListener('mousedown', (e) => {
      if (e.target.closest('button')) {
        e.preventDefault();
        if (document.activeElement === ui.search) ui.search.blur();
      }
    });
  }

  /* ===== אתחול ===== */

  ui.autoNext.checked = stored.autoNext !== false;
  ui.hideKeys.checked = stored.hideKeys === true;
  buildPacks();
  buildBoard();
  bind();
  applyFilter();
})();
