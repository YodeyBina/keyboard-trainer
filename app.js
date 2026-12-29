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
  const CHALLENGE_SECONDS = 60;
  const CHALLENGE_NEXT_DELAY = 600;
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

  /* מקלדת לטלפון: אותם מקשים, בשורות קצרות שנכנסות לרוחב המסך בלי גלילה */
  const fromBoard = new Map(BOARD.flat().map((k) => [k[0], k]));
  const row = (...codes) => codes.map((c) => {
    const [code, , label, he] = fromBoard.get(c);
    return [code, code === 'Space' ? 3 : 1, label, he];
  });
  const keys = (prefix, chars) => chars.split('').map((c) => prefix + c);
  const fKeys = (from) => Array.from({ length: 6 }, (_, i) => 'F' + (from + i));
  const PHONE_BOARD = [
    row('ControlLeft', 'ShiftLeft', 'AltLeft', 'MetaLeft'),
    row('Escape', 'Tab', 'Enter', 'Backspace', 'Delete'),
    row(...fKeys(1)),
    row(...fKeys(7)),
    row(...keys('Digit', '1234567890')),
    row(...keys('Key', 'QWERTYUIOP')),
    row(...keys('Key', 'ASDFGHJKL'), 'Semicolon'),
    row(...keys('Key', 'ZXCVBNM'), 'Comma', 'Period', 'Slash'),
    row('Backquote', 'Minus', 'Equal', 'BracketLeft', 'BracketRight', 'Backslash', 'Quote'),
    row('Home', 'End', 'PageUp', 'PageDown', 'PrintScreen'),
    row('Space', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight')
  ];
  const phone = window.matchMedia('(max-width: 700px)');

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

  /** מציג את כל שלבי הקיצור, עם "ואז" ביניהם */
  function renderSteps(container, s, secret) {
    container.replaceChildren();
    s.steps.forEach((codes, i) => {
      if (i) container.append(el('span', 'then', 'ואז'));
      const part = el('span', 'combo');
      part.dir = 'ltr';
      if (secret) part.append(...codes.map(() => el('kbd', 'secret', '?')));
      else renderCombo(part, codes);
      container.append(part);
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
        misses: [...state.misses],
        best: state.best,
        pack: state.pack,
        group: state.group,
        autoNext: ui.autoNext.checked,
        hideKeys: ui.hideKeys.checked,
        theme: state.theme,
        fit: state.fit
      }));
    } catch {
      /* גלישה פרטית או אחסון חסום: ממשיכים בלי לשמור */
    }
  }

  /* ===== מצב ===== */

  const ui = {};
  ['packs', 'groups', 'search', 'progressText', 'progressTrack', 'progressFill', 'resetBtn', 'practiceView', 'sheetView', 'sheetBody',
    'emptyState', 'clearSearchBtn', 'taskGroup', 'taskCount', 'taskName', 'taskDesc', 'taskCombo', 'notice', 'held', 'feedback',
    'emptyText', 'challenge', 'chTime', 'chScore', 'chBest', 'chMsg', 'chBtn', 'chReview', 'themeBtn', 'fitBtn', 'fullBtn', 'lockbar', 'lockText', 'lockBtn',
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
    group: '',            // תוכנה בתוך החבילה, למשל Excel
    stepIndex: 0,         // בקיצור דו-שלבי: איזה שלב ממתין
    shuffled: false,
    order: SHORTCUTS.map((s) => s.id),
    done: new Set((Array.isArray(stored.done) ? stored.done : []).filter((id) => knownIds.has(id))),
    solved: false,
    missed: false,        // טעות בניסיון הנוכחי
    misses: new Set((Array.isArray(stored.misses) ? stored.misses : []).filter((id) => knownIds.has(id))),
    best: stored.best || {},                                    // שיא אתגר לכל חבילה
    challenge: { running: false, score: 0, left: CHALLENGE_SECONDS, tick: 0, ended: false, missed: new Set() },
    locked: false,        // לכידת מקלדת במסך מלא
    fit: stored.fit === true,       // תצוגה שנכנסת במסך בלי גלילה
    fitAuto: false,                 // התצוגה הופעלה אוטומטית בכניסה למסך מלא
    theme: ['light', 'dark'].includes(stored.theme) ? stored.theme : '',   // ריק = לפי המחשב
    revealed: false,      // במצב אתגר: המקשים נחשפים אחרי טעות או הצלחה
    physical: new Map(),  // code מקורי -> code מנורמל, מקשים שמוחזקים כרגע
    sticky: new Set(),    // מקשים שנבחרו במקלדת שעל המסך
    chord: null,          // צירוף של מודיפיקטורים בלבד שנבנה כרגע
    flash: null,          // { codes, cls } צביעה זמנית במקלדת
    timer: 0,
    flashTimer: 0
  };

  const current = () => state.list.find((s) => s.id === state.currentId) || null;
  /** הצירוף שממתינים לו כרגע */
  const expected = (s) => s.steps[state.stepIndex] || s.codes;

  /* ===== סינון ===== */

  function matchesQuery(s) {
    const q = state.query.trim().toLowerCase();
    if (!q) return true;
    const combo = s.steps.map((codes) => codes.map(keyLabel).join('+')).join(' ').toLowerCase();
    if (q.includes('+')) return combo.includes(q.replace(/\s/g, ''));
    return [s.name, s.description, s.group, combo].join(' ').toLowerCase().includes(q);
  }

  const inCategory = (s) => {
    if (state.pack === 'all') return true;
    if (state.pack === 'basic') return window.BASIC.has(s.id);
    return state.pack === 'review' ? state.misses.has(s.id) : s.category === state.pack;
  };
  const inPack = (s) => inCategory(s) && (!state.group || s.group === state.group);

  const isPracticing = () => state.mode !== 'sheet';

  function applyFilter() {
    const byId = new Map(SHORTCUTS.map((s) => [s.id, s]));
    state.list = state.order.map((id) => byId.get(id)).filter((s) => inPack(s) && matchesQuery(s));
    /* "רק מה שלא תרגלתי": אם לא נשאר כלום, מציגים הכול ואומרים זאת */
    const only = $('onlyNew').checked;
    const fresh = only ? state.list.filter((s) => !state.done.has(s.id)) : [];
    $('onlyNewMsg').textContent = only && !fresh.length && state.list.length ? 'תרגלתם כאן הכול, ולכן מוצגים כל הקיצורים.' : '';
    if (fresh.length) state.list = fresh;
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
    const noReview = state.pack === 'review' && !state.query.trim();
    ui.emptyText.textContent = noReview
      ? 'אין כרגע מה לחזור עליו. קיצורים שתטעו בהם יופיעו כאן.'
      : 'לא נמצאו קיצורים שמתאימים לחיפוש.';
    ui.clearSearchBtn.hidden = !state.query;
    ui.practiceView.hidden = empty || !isPracticing();
    ui.sheetView.hidden = empty || state.mode !== 'sheet';
    renderProgress();
    applyFit(!empty);
    if (empty) return;
    if (isPracticing()) {
      renderChallenge();
      renderLock();
      renderTask();
      renderQueue();
      renderKeys();
    } else {
      renderSheet();
    }
    fitBoard();
  }

  function renderProgress() {
    ui.progressTrack.hidden = state.pack === 'review';
    if (state.pack === 'review') {
      const n = state.misses.size;
      ui.progressText.textContent = n === 1 ? 'קיצור אחד לחזרה' : `${n} קיצורים לחזרה`;
      return;
    }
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

    const hidden = keysHidden() && !state.revealed;
    renderSteps(ui.taskCombo, s, hidden);
    if (hidden) ui.taskCombo.setAttribute('aria-label', 'המקשים מוסתרים');
    else ui.taskCombo.removeAttribute('aria-label');

    ui.notice.hidden = !s.osBlocked || state.locked || state.mode === 'challenge';
    if (!ui.notice.hidden) {
      const title = el('strong', '', 'את הקיצור הזה תופסים Windows או הדפדפן. ');
      const body = el('span', 'notice-body',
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
    const listed = new Set(state.list);
    SHORTCUTS.filter((s) => listed.has(s)).forEach((s) => {
      if (!groups.has(s.group)) groups.set(s.group, []);
      groups.get(s.group).push(s);
    });

    /* קפיצה מהירה בין תוכנות, כשיש יותר מקבוצה אחת */
    const jump = el('nav', 'sheet-jump');
    jump.setAttribute('aria-label', 'קפיצה לתוכנה');
    jump.hidden = groups.size < 2;
    const boxes = [...groups].map(([name, items]) => {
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

        const combo = el('span', 'steps');
        renderSteps(combo, s);

        row.append(mark, text, combo);
        li.append(row);
        ul.append(li);
      });
      const title = el('h3', '', name);
      title.tabIndex = -1;
      title.append(el('span', 'count', String(items.length)));
      box.append(title, ul);
      const go = el('button', '', name);
      go.type = 'button';
      go.addEventListener('click', () => {
        box.scrollIntoView();
        title.focus({ preventScroll: true });
      });
      jump.append(go);
      return box;
    });
    ui.sheetBody.replaceChildren(jump, ...boxes);
  }

  /** מצב המקשים: לחוצים, רמז, תוצאה */
  function renderKeys() {
    const s = current();
    const held = new Set([...state.physical.values(), ...state.sticky]);
    const showHint = s && !(keysHidden() && !state.revealed);

    ui.board.querySelectorAll('.key').forEach((key) => {
      const code = normalize(key.dataset.code);
      const flash = state.flash && state.flash.codes.includes(code);
      key.classList.toggle('down', held.has(code) && !flash);
      key.classList.toggle('good', Boolean(flash) && state.flash.cls === 'good');
      key.classList.toggle('wrong', Boolean(flash) && state.flash.cls === 'wrong');
      /* הרמז מסומן רק על הצד השמאלי, כדי לא להציף את המקלדת */
      key.classList.toggle('hint', Boolean(showHint) && !held.has(code) && !flash && expected(s).includes(key.dataset.code));
      if (MODIFIERS.has(code)) key.setAttribute('aria-pressed', String(state.sticky.has(code)));
    });

    if (held.size) renderCombo(ui.held, sortCodes([...held]));
    else ui.held.replaceChildren(el('span', 'none', 'אין'));
  }

  /* ===== התאמה למסך ומסך מלא ===== */

  /** התצוגה הקומפקטית חלה רק בתרגול ובאתגר, ולא כשאין קיצורים להציג */
  function applyFit(allowed = true) {
    const on = state.fit && allowed && isPracticing();
    document.body.classList.toggle('fit', on);
    ui.fitBtn.setAttribute('aria-pressed', String(state.fit));
    if (!on) ui.board.style.removeProperty('--fit-kh');
  }

  /** מוצא את גובה המקשים הגדול ביותר שעדיין נכנס בחלון, בלי גלילה */
  function fitBoard() {
    if (!document.body.classList.contains('fit')) return;
    const rows = ui.board.children.length || 1;
    ui.board.style.setProperty('--fit-kh', '56px');
    const over = document.documentElement.scrollHeight - window.innerHeight;
    if (over > 0) ui.board.style.setProperty('--fit-kh', Math.max(window.innerHeight < 700 ? 20 : 24, 56 - Math.ceil(over / rows)) + 'px');
  }

  function setFit(on) {
    state.fit = on;
    state.fitAuto = false;
    save();
    render();
  }

  const canFullscreen = Boolean(document.documentElement.requestFullscreen);

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      /* הדפדפן סירב (למשל בתוך מסגרת): נשארים במצב הנוכחי */
    }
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
    fitBoard();
  }

  function flash(codes, cls, ms = cls === 'good' ? AUTO_NEXT_DELAY : 700) {
    clearTimeout(state.flashTimer);
    state.flash = { codes, cls };
    renderKeys();
    state.flashTimer = setTimeout(() => {
      state.flash = null;
      renderKeys();
    }, ms);
  }

  /* ===== מהלך התרגול ===== */

  function resetAttempt() {
    clearTimeout(state.timer);
    clearTimeout(state.flashTimer);
    state.solved = false;
    state.stepIndex = 0;
    state.missed = false;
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
    if (state.mode === 'challenge') {
      nextQuestion();
      return;
    }
    const i = state.list.findIndex((s) => s.id === state.currentId);
    const n = state.list.length;
    if (n) goTo(state.list[(i + delta + n) % n].id);
  }

  function evaluate(codes) {
    const s = current();
    if (!s || state.solved || (state.mode === 'challenge' && !state.challenge.running)) return;
    const pressed = sortCodes(codes);
    state.sticky.clear();

    const want = expected(s);
    if (sameCombo(pressed, want)) {
      if (state.stepIndex < s.steps.length - 1) {
        state.stepIndex += 1;
        setFeedback('', 'השלב הראשון נכון. שחררו, ועכשיו השלב השני.');
        flash(want, 'good', 450);
        return;
      }
      state.solved = true;
      state.revealed = true;
      const isNew = !state.done.has(s.id);
      state.done.add(s.id);
      if (!state.missed) state.misses.delete(s.id);
      if (state.mode === 'challenge') {
        state.challenge.score += 1;
        save();
        setFeedback('ok', 'נכון!');
        flash(want, 'good');
        renderChallenge();
        renderTask();
        renderProgress();
        state.timer = setTimeout(nextQuestion, CHALLENGE_NEXT_DELAY);
        return;
      }
      save();
      /* עוצרים לחגוג רק ברגע שבו הרשימה הושלמה */
      const allDone = isNew && state.list.every((x) => state.done.has(x.id));
      setFeedback('ok', allDone ? 'נכון, וסיימתם את כל הקיצורים ברשימה הזו!' : 'נכון!');
      flash(want, 'good');
      renderTask();
      renderQueue();
      renderProgress();
      if (ui.autoNext.checked && !allDone) state.timer = setTimeout(() => step(1), AUTO_NEXT_DELAY);
      return;
    }

    state.revealed = true;
    state.missed = true;
    state.misses.add(s.id);
    if (state.mode === 'challenge') state.challenge.missed.add(s.id);
    save();
    const missing = want.filter((c) => !pressed.includes(c));
    const extra = pressed.filter((c) => !want.includes(c));
    const restart = state.stepIndex > 0;
    state.stepIndex = 0;
    let text = 'לא בדיוק. לחצתם:';
    if (!extra.length && missing.length) text = 'חסר מקש. לחצתם:';
    else if (!missing.length && extra.length) text = 'יש מקש מיותר. לחצתם:';
    setFeedback('bad', (restart ? 'מתחילים שוב מהשלב הראשון. ' : '') + text, pressed);
    renderTask();
    flash(pressed, 'wrong');
  }

  /* ===== אתגר על זמן ===== */

  const keysHidden = () => state.mode === 'challenge' || ui.hideKeys.checked;

  /** בלי לכידה לא שואלים על קיצורים חסומים: לחיצה מתוך לחץ זמן עלולה לסגור את הלשונית */
  const challengePool = () => state.list.filter((s) => !s.osBlocked || (state.locked && s.id !== 'win-lock'));

  function renderChallenge() {
    const on = state.mode === 'challenge';
    const ch = state.challenge;
    ui.challenge.hidden = !on;
    ui.practiceView.classList.toggle('is-challenge', on);
    ui.practiceView.classList.toggle('is-idle', on && !ch.running);
    ui.chReview.hidden = !on || !ch.ended || !ch.missed.size;
    if (!on) return;

    if (!ui.chReview.hidden) {
      const items = SHORTCUTS.filter((s) => ch.missed.has(s.id)).map((s) => {
        const li = el('li');
        const combo = el('span', 'steps');
        renderSteps(combo, s);
        li.append(el('span', '', s.name), combo);
        return li;
      });
      ui.chReview.querySelector('ul').replaceChildren(...items);
    }

    ui.chTime.textContent = ch.left;
    ui.chScore.textContent = ch.score;
    ui.chBest.textContent = state.best[state.group || state.pack] || 0;
    ui.chBtn.textContent = ch.running ? 'עצירה' : (ch.ended ? 'עוד סיבוב' : 'התחלה');
    ui.chBtn.disabled = challengePool().length < 2;
    if (ui.chBtn.disabled) ui.chMsg.textContent = 'בחבילה הזו אין מספיק קיצורים לאתגר. בחרו חבילה אחרת.';
    else if (ch.running) ui.chMsg.textContent = '';
    else if (ch.ended) ui.chMsg.textContent = `הזמן נגמר. עניתם נכון על ${ch.score}.`;
    else ui.chMsg.textContent = `${CHALLENGE_SECONDS} שניות, המקשים מוסתרים. כמה קיצורים תספיקו?`;
  }

  function nextQuestion() {
    if (!state.challenge.running) return;
    const pool = challengePool().filter((s) => s.id !== state.currentId);
    /* בערך שליש מהשאלות מגיעות מקיצורים שטעיתם בהם */
    const weak = pool.filter((s) => state.misses.has(s.id));
    const from = weak.length && Math.random() < 0.35 ? weak : pool;
    if (from.length) goTo(from[Math.floor(Math.random() * from.length)].id);
  }

  function startChallenge() {
    stopChallenge();
    state.challenge.missed.clear();
    Object.assign(state.challenge, { running: true, score: 0, left: CHALLENGE_SECONDS });
    const endAt = Date.now() + CHALLENGE_SECONDS * 1000;
    state.challenge.tick = setInterval(() => {
      state.challenge.left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      ui.chTime.textContent = state.challenge.left;
      if (!state.challenge.left) finishChallenge();
    }, 200);
    nextQuestion();
  }

  function finishChallenge() {
    const { score } = state.challenge;
    stopChallenge();
    state.challenge.ended = true;
    state.challenge.score = score;
    state.best[state.group || state.pack] = Math.max(score, state.best[state.group || state.pack] || 0);
    save();
    render();
  }

  function stopChallenge() {
    clearInterval(state.challenge.tick);
    clearTimeout(state.timer);
    Object.assign(state.challenge, { running: false, ended: false, score: 0, left: CHALLENGE_SECONDS });
  }

  /* ===== לכידת מקלדת (Keyboard Lock API, ב-Chrome ו-Edge למחשב) ===== */

  /* רק במחשב עם עכבר: בטלפון אין טעם ללכוד מקלדת */
  const canLock = Boolean(navigator.keyboard?.lock && document.documentElement.requestFullscreen)
    && window.matchMedia('(pointer: fine)').matches;

  function renderLock() {
    ui.lockbar.hidden = !canLock || state.challenge.running;
    ui.lockText.textContent = state.locked
      ? 'הלכידה פעילה: אפשר ללחוץ גם על Ctrl+W ו-Ctrl+T. נעילת המחשב (Win+L) עדיין תפעל. ליציאה מחזיקים Esc.'
      : 'רוצים לתרגל את הקיצורים החסומים במקלדת האמיתית? מסך מלא מאפשר לדף לתפוס את רובם.';
    ui.lockBtn.textContent = state.locked ? 'יציאה מהלכידה' : 'מסך מלא עם לכידה';
  }

  async function toggleLock() {
    if (state.locked) {
      document.exitFullscreen();
      return;
    }
    try {
      await document.documentElement.requestFullscreen();
      await navigator.keyboard.lock();
      state.locked = true;
      render();
    } catch {
      if (document.fullscreenElement) await document.exitFullscreen();
      ui.lockText.textContent = 'הדפדפן לא אישר את הלכידה. אפשר להמשיך לתרגל במקלדת שעל המסך.';
    }
  }

  function onFullscreenChange() {
    const full = Boolean(document.fullscreenElement);
    ui.fullBtn.textContent = full ? 'יציאה ממסך מלא' : 'מסך מלא';
    ui.fullBtn.setAttribute('aria-pressed', String(full));

    /* מסך מלא בא עם תצוגה בלי גלילה, ומחזיר את המצב הקודם ביציאה */
    if (full && !state.fit) {
      state.fit = true;
      state.fitAuto = true;
      render();
    } else if (!full && state.fitAuto) {
      state.fit = false;
      state.fitAuto = false;
      render();
    }
    if (full) return;
    navigator.keyboard?.unlock?.();
    if (!state.locked) return;
    state.locked = false;
    state.physical.clear();
    render();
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
    /* "/" בדף השליפים מעביר לחיפוש */
    if (e.key === '/' && !isPracticing() && !isTyping(e.target) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      ui.search.focus();
      return;
    }
    if (!isPracticing() || ui.practiceView.hidden || isTyping(e.target) || !e.code) return;
    if (state.mode === 'challenge' && !state.challenge.running) return;

    const s = current();
    if (!s) return;

    /* בזמן לכידה שום קיצור לא עובר לדפדפן */
    if (state.locked) e.preventDefault();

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
    const isTarget = sameCombo(combo, expected(s));

    /* Enter אחרי הצלחה: לקיצור הבא */
    if (state.solved && state.mode === 'practice' && code === 'Enter' && !mods.length) {
      e.preventDefault();
      step(1);
      return;
    }

    /* Escape לבדו מנקה את הבחירה */
    if (code === 'Escape' && !mods.length && !isTarget && state.mode === 'practice') {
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
    if (code === 'PrintScreen' && !isTyping(e.target) && isPracticing()) {
      evaluate([...[...state.physical.values()].filter((c) => MODIFIERS.has(c)), code]);
    }

    /* צירוף של מודיפיקטורים בלבד (כמו Alt+Shift) נבדק בשחרור */
    if (MODIFIERS.has(code) && state.chord && !state.chord.used && isPracticing() && !isTyping(e.target)) {
      const s = current();
      const { codes } = state.chord;
      state.chord = null;
      if (s && (codes.length > 1 || sameCombo(codes, expected(s)))) evaluate(codes);
    }

    if (MODIFIERS.has(code)) e.preventDefault(); // מונע מ-Alt לפתוח את תפריט הדפדפן
    state.physical.delete(e.code);
    state.physical.delete(code);
    if (isPracticing()) renderKeys();
  }

  /** כשהחלון מאבד מיקוד (Alt+Tab, מקש Win) אירועי השחרור לא מגיעים */
  function onBlur() {
    const grabbed = state.physical.size > 0;
    state.physical.clear();
    state.chord = null;
    if (!isPracticing()) return;
    renderKeys();
    if (grabbed && !state.solved && current()?.osBlocked) {
      setFeedback('', 'המערכת תפסה את הצירוף. תרגלו אותו במקלדת שעל המסך.');
    }
  }

  /* ===== מקלדת על המסך ===== */

  function buildBoard() {
    ui.board.replaceChildren(...(phone.matches ? PHONE_BOARD : BOARD).map((row) => {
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
      if (sameCombo([...state.sticky], expected(current()))) evaluate([...state.sticky]);
      else setFeedback('', 'עכשיו בחרו את המקש הבא. לצירוף של Alt, Ctrl, Shift או Win בלבד, סיימו ב"בדיקה".');
      renderKeys();
      return;
    }

    evaluate([...state.sticky, ...[...state.physical.values()].filter((c) => MODIFIERS.has(c)), code]);
  }

  /* ===== מצב כהה ===== */

  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => (state.theme ? state.theme === 'dark' : systemDark.matches);

  function applyTheme() {
    if (state.theme) document.documentElement.dataset.theme = state.theme;
    ui.themeBtn.textContent = isDark() ? 'מצב בהיר' : 'מצב כהה';
  }

  /* ===== אירועים ===== */

  function setMode(mode) {
    stopChallenge();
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

  function buildGroups() {
    const names = [...new Set(SHORTCUTS.filter((s) => s.category === state.pack).map((s) => s.group))];
    ui.groups.hidden = names.length < 2;
    ui.groups.replaceChildren(...['', ...names].map((name) => {
      const btn = el('button', '', name || 'הכול בחבילה');
      btn.type = 'button';
      btn.dataset.group = name;
      btn.setAttribute('aria-pressed', String(name === state.group));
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
    stopChallenge();
    state.done.clear();
    state.misses.clear();
    state.best = {};
    save();
    resetAttempt();
    render();
  }
  function disarmReset() {
    clearTimeout(resetArmed);
    resetArmed = 0;
    ui.resetBtn.textContent = 'איפוס';
  }

  /* ===== גיבוי ושחזור של ההתקדמות (קובץ JSON מקומי) ===== */

  function exportProgress() {
    save();
    const link = el('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(load())], { type: 'application/json' }));
    link.download = 'keyboard-trainer-progress.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  async function importProgress(e) {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!Array.isArray(data?.done)) throw new Error('format');
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      location.reload();
    } catch {
      $('backupMsg').textContent = 'לא הצלחנו לטעון את הקובץ. בחרו קובץ גיבוי שנשמר מהאתר הזה.';
    }
    e.target.value = '';
  }

  function bind() {
    $('onlyNew').addEventListener('change', applyFilter);
    $('exportBtn').addEventListener('click', exportProgress);
    $('importFile').addEventListener('change', importProgress);
    document.querySelector('.modes').addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (btn) setMode(btn.dataset.mode);
    });

    ui.packs.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      stopChallenge();
      state.pack = btn.dataset.pack;
      state.group = '';
      state.currentId = null;
      buildGroups();
      ui.packs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      save();
      applyFilter();
    });

    ui.groups.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      stopChallenge();
      state.group = btn.dataset.group;
      state.currentId = null;
      buildGroups();
      save();
      applyFilter();
    });

    ui.search.addEventListener('input', () => {
      stopChallenge();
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
    ui.nextBtn.addEventListener('click', () => {
      /* דילוג באתגר נחשב קיצור שצריך לחזור עליו */
      const s = current();
      if (state.challenge.running && s && !state.solved) {
        state.challenge.missed.add(s.id);
        state.misses.add(s.id);
        save();
      }
      step(1);
    });
    ui.shuffleBtn.addEventListener('click', toggleShuffle);
    ui.hideKeys.addEventListener('change', () => { state.revealed = state.solved; save(); render(); });
    ui.autoNext.addEventListener('change', () => { clearTimeout(state.timer); save(); });
    ui.resetBtn.addEventListener('click', onReset);
    ui.chBtn.addEventListener('click', () => {
      if (!state.challenge.running) {
        startChallenge();
        return;
      }
      stopChallenge();
      render();
    });
    ui.fitBtn.addEventListener('click', () => setFit(!state.fit));
    ui.fullBtn.addEventListener('click', toggleFullscreen);
    window.addEventListener('resize', fitBoard);
    ui.themeBtn.addEventListener('click', () => {
      state.theme = isDark() ? 'light' : 'dark';
      applyTheme();
      save();
    });
    systemDark.addEventListener('change', applyTheme);
    ui.lockBtn.addEventListener('click', toggleLock);
    document.addEventListener('fullscreenchange', onFullscreenChange);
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
  if (SHORTCUTS.some((s) => s.category === state.pack && s.group === stored.group)) state.group = stored.group;

  /* קישור ממדריך: ?app=excel פותח ישר את התוכנה הזו */
  const guide = (window.GUIDES || []).find((g) => g.slug === new URLSearchParams(location.search).get('app'));
  const guideItem = guide && SHORTCUTS.find((s) => s.group === guide.group);
  if (guideItem) {
    state.pack = guideItem.category;
    state.group = guide.group;
    state.currentId = null;
  }
  buildPacks();
  buildGroups();
  buildBoard();
  phone.addEventListener('change', () => { buildBoard(); render(); });
  bind();
  ui.fullBtn.hidden = !canFullscreen;
  applyTheme();
  applyFilter();

  /* עבודה ללא אינטרנט והתקנה כאפליקציה (רק בשרת, לא בפתיחת קובץ מקומי) */
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
