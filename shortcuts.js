/**
 * מאגר קיצורי המקלדת.
 *
 * להוספת קיצור: שורה חדשה ברשימה המתאימה, בסדר הבא:
 *   מזהה, שם בעברית, תיאור, codes (לפי event.code), osBlocked, אזהרה (רשות)
 *
 * מקשי מודיפיקציה נכתבים תמיד בצורת "Left"; צד ימין מזוהה אוטומטית.
 * osBlocked: true פירושו שהמערכת או הדפדפן תופסים את הקיצור לפני שהדף יכול לעצור אותו.
 */
(function () {
  'use strict';

  const C = 'ControlLeft';
  const S = 'ShiftLeft';
  const A = 'AltLeft';
  const W = 'MetaLeft';

  /* תוויות תצוגה. מקש שאינו ברשימה מקבל את שמו ללא הקידומת Key / Digit. */
  const LABELS = {
    ControlLeft: 'Ctrl', ShiftLeft: 'Shift', AltLeft: 'Alt', MetaLeft: 'Win',
    ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→',
    Escape: 'Esc', Delete: 'Del', PrintScreen: 'PrtSc', Backspace: '⌫ Backspace',
    Enter: 'Enter', Tab: 'Tab', Space: 'רווח',
    Slash: '/', Backslash: '\\', Period: '.', Comma: ',', Semicolon: ';', Quote: "'",
    BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backquote: '`',
    PageUp: 'PgUp', PageDown: 'PgDn'
  };

  const labelFor = (code) => LABELS[code] || code.replace(/^(Key|Digit)/, '');

  const GROUPS = [
    {
      category: 'windows', group: 'Windows', items: [
        ['win-explorer', 'פתיחת סייר הקבצים', 'חלון חדש של סייר הקבצים', [W, 'KeyE'], true],
        ['win-desktop', 'הצגת שולחן העבודה', 'ממזער את כל החלונות, ובלחיצה נוספת מחזיר אותם', [W, 'KeyD'], true],
        ['win-lock', 'נעילת המחשב', 'מעבר מיידי למסך הנעילה', [W, 'KeyL'], true, 'לחיצה במקלדת הפיזית תנעל את המחשב.'],
        ['win-clipboard', 'היסטוריית הלוח', 'בחירה מתוך פריטים שהעתקתם קודם', [W, 'KeyV'], true],
        ['win-snip', 'צילום חלק מהמסך', 'פותח את כלי החיתוך לסימון אזור', [W, S, 'KeyS'], true],
        ['win-taskview', 'תצוגת משימות', 'כל החלונות והשולחנות הווירטואליים', [W, 'Tab'], true],
        ['win-settings', 'פתיחת ההגדרות', 'אפליקציית ההגדרות של Windows', [W, 'KeyI'], true],
        ['win-run', 'חלון ההפעלה', 'הרצת תוכנה או פקודה לפי שם', [W, 'KeyR'], true],
        ['win-emoji', 'חלונית האימוג׳י', 'הוספת אימוג׳י וסמלים בכל שדה טקסט', [W, 'Period'], true],
        ['win-snap', 'הצמדת חלון לצד שמאל', 'החלון תופס את החצי השמאלי של המסך', [W, 'ArrowLeft'], true],
        ['win-alttab', 'מעבר בין חלונות', 'קפיצה לחלון האחרון שהיה פתוח', [A, 'Tab'], true],
        ['win-close', 'סגירת החלון הפעיל', 'סוגר את התוכנה שבחזית', [A, 'F4'], true, 'לחיצה במקלדת הפיזית תסגור את הדפדפן.'],
        ['win-taskmgr', 'מנהל המשימות', 'פתיחה ישירה, בלי לעבור במסך ביניים', [C, S, 'Escape'], true],
        ['win-language', 'החלפת שפת הקלדה', 'מעבר בין עברית לאנגלית', [A, S], false],
        ['win-rename', 'שינוי שם לקובץ', 'בסייר הקבצים, על הפריט המסומן', ['F2'], false],
        ['win-quick', 'הגדרות מהירות', 'Wi-Fi, שמע ובהירות', [W, 'KeyA'], true],
        ['win-notif', 'התראות ולוח שנה', 'פותח את מרכז ההתראות', [W, 'KeyN'], true],
        ['win-widgets', 'לוח הווידג׳טים', 'מזג אוויר, חדשות ועוד', [W, 'KeyW'], true],
        ['win-cast', 'שידור למסך אחר', 'התחברות לטלוויזיה או למסך אלחוטי', [W, 'KeyK'], true],
        ['win-voice', 'הקלדה קולית', 'מדברים והטקסט נכתב (זמינות תלויה בשפה)', [W, 'KeyH'], true],
        ['win-snaplayout', 'פריסות הצמדה', 'בחירת סידור לחלונות ב-Windows 11', [W, 'KeyZ'], true],
        ['win-quicklink', 'תפריט כלי המערכת', 'כמו לחיצה ימנית על כפתור התחל', [W, 'KeyX'], true],
        ['win-newdesk', 'שולחן עבודה וירטואלי חדש', 'מרחב נקי לחלונות נוספים', [W, C, 'KeyD'], true],
        ['win-nextdesk', 'מעבר לשולחן וירטואלי ימני', 'עובר בין שולחנות העבודה', [W, C, 'ArrowRight'], true],
        ['win-closedesk', 'סגירת שולחן וירטואלי', 'החלונות עוברים לשולחן אחר', [W, C, 'F4'], true],
        ['win-fullshot', 'צילום מסך מלא לקובץ', 'נשמר בתמונות, בתיקיית צילומי המסך', [W, 'PrintScreen'], true],
        ['win-record', 'הקלטת אזור במסך', 'סרטון של החלק שתסמנו (Windows 11)', [W, S, 'KeyR'], true],
        ['win-copilot', 'פתיחת Copilot', 'אם אינו זמין, נפתח החיפוש של Windows', [W, 'KeyC'], true]
      ]
    },
    {
      category: 'windows', group: 'דפדפן Chrome ו-Edge', items: [
        ['br-newtab', 'לשונית חדשה', 'פותח לשונית ריקה', [C, 'KeyT'], true],
        ['br-closetab', 'סגירת לשונית', 'סוגר את הלשונית הנוכחית', [C, 'KeyW'], true, 'לחיצה במקלדת הפיזית תסגור את הלשונית הזו.'],
        ['br-reopen', 'שחזור לשונית שנסגרה', 'מחזיר את הלשונית האחרונה שסגרתם', [C, S, 'KeyT'], true],
        ['br-newwindow', 'חלון חדש', 'פותח חלון דפדפן נוסף', [C, 'KeyN'], true],
        ['br-incognito', 'חלון גלישה בסתר', 'ב-Edge זהו חלון InPrivate', [C, S, 'KeyN'], true],
        ['br-nexttab', 'מעבר ללשונית הבאה', 'סבב בין הלשוניות הפתוחות', [C, 'Tab'], true],
        ['br-address', 'מעבר לשורת הכתובת', 'מסמן את הכתובת להקלדה או להעתקה', [C, 'KeyL'], false],
        ['br-bookmark', 'שמירת סימנייה', 'מוסיף את הדף הנוכחי למועדפים', [C, 'KeyD'], false],
        ['br-find', 'חיפוש בדף', 'איתור מילה בתוך הדף הפתוח', [C, 'KeyF'], false],
        ['br-print', 'הדפסה', 'פותח את חלון ההדפסה', [C, 'KeyP'], false],
        ['br-history', 'היסטוריית גלישה', 'רשימת הדפים שביקרתם בהם', [C, 'KeyH'], false],
        ['br-downloads', 'רשימת ההורדות', 'כל הקבצים שהורדתם', [C, 'KeyJ'], false],
        ['br-back', 'חזרה לדף הקודם', 'כמו כפתור החזרה בדפדפן', [A, 'ArrowLeft'], false],
        ['br-reload', 'רענון ללא מטמון', 'טוען את הדף מחדש מהשרת', [C, 'F5'], false],
        ['br-zoomreset', 'איפוס הזום', 'חזרה לגודל 100%', [C, 'Digit0'], false],
        ['br-prevtab', 'מעבר ללשונית הקודמת', 'סבב בכיוון ההפוך', [C, S, 'Tab'], true],
        ['br-lasttab', 'קפיצה ללשונית האחרונה', 'הלשונית הקיצונית ברצף', [C, 'Digit9'], true],
        ['br-closewindow', 'סגירת כל החלון', 'סוגר את כל הלשוניות יחד', [C, S, 'KeyW'], true, 'לחיצה במקלדת הפיזית תסגור את כל החלון.'],
        ['br-bookbar', 'סרגל הסימניות', 'הצגה והסתרה', [C, S, 'KeyB'], false],
        ['br-bookmanager', 'ניהול סימניות', 'סידור, עריכה ומחיקה', [C, S, 'KeyO'], false],
        ['br-cleardata', 'מחיקת נתוני גלישה', 'היסטוריה, עוגיות ומטמון', [C, S, 'Delete'], false],
        ['br-taskmgr', 'מנהל המשימות של הדפדפן', 'בודקים איזו לשונית מכבידה', [S, 'Escape'], false],
        ['br-fullscreen', 'מסך מלא', 'כניסה ויציאה ממסך מלא', ['F11'], false],
        ['br-split', 'תצוגה מפוצלת ב-Chrome', 'שתי לשוניות זו לצד זו', [S, A, 'KeyN'], false]
      ]
    },
    {
      category: 'editing', group: 'עריכת טקסט', items: [
        ['ed-copy', 'העתקה', 'מעתיק את המסומן ללוח', [C, 'KeyC'], false],
        ['ed-cut', 'גזירה', 'מעביר את המסומן ללוח', [C, 'KeyX'], false],
        ['ed-paste', 'הדבקה', 'מדביק את תוכן הלוח', [C, 'KeyV'], false],
        ['ed-pasteplain', 'הדבקה ללא עיצוב', 'מדביק טקסט נקי, בלי גופנים וצבעים', [C, S, 'KeyV'], false],
        ['ed-undo', 'ביטול פעולה', 'חוזר צעד אחד אחורה', [C, 'KeyZ'], false],
        ['ed-redo', 'ביצוע מחדש', 'מחזיר את הפעולה שבוטלה', [C, 'KeyY'], false],
        ['ed-selectall', 'בחירת הכול', 'מסמן את כל התוכן', [C, 'KeyA'], false],
        ['ed-save', 'שמירה', 'שומר את הקובץ', [C, 'KeyS'], false],
        ['ed-wordjump', 'קפיצה מילה שמאלה', 'מזיז את הסמן מילה שלמה', [C, 'ArrowLeft'], false],
        ['ed-delword', 'מחיקת מילה שלמה', 'מוחק את המילה שלפני הסמן', [C, 'Backspace'], false],
        ['ed-selectline', 'בחירה עד תחילת השורה', 'מסמן מהסמן ועד ההתחלה', [S, 'Home'], false],
        ['ed-docstart', 'קפיצה לתחילת המסמך', 'הסמן עובר לשורה הראשונה', [C, 'Home'], false]
      ]
    },
    {
      category: 'editing', group: 'VS Code', items: [
        ['vs-comment', 'הפיכת שורה להערה', 'מוסיף או מסיר סימון הערה', [C, 'Slash'], false],
        ['vs-moveup', 'הזזת שורה למעלה', 'מעביר את השורה בלי לגזור ולהדביק', [A, 'ArrowUp'], false],
        ['vs-movedown', 'הזזת שורה למטה', 'מעביר את השורה בלי לגזור ולהדביק', [A, 'ArrowDown'], false],
        ['vs-copyline', 'שכפול שורה כלפי מטה', 'יוצר עותק של השורה מתחתיה', [S, A, 'ArrowDown'], false],
        ['vs-deleteline', 'מחיקת שורה', 'מוחק את כל השורה הנוכחית', [C, S, 'KeyK'], false],
        ['vs-nextmatch', 'בחירת ההופעה הבאה', 'מוסיף סמן על המופע הבא של המילה', [C, 'KeyD'], false],
        ['vs-quickopen', 'פתיחה מהירה של קובץ', 'חיפוש קובץ לפי שם', [C, 'KeyP'], false],
        ['vs-palette', 'לוח הפקודות', 'כל הפקודות של VS Code במקום אחד', [C, S, 'KeyP'], false],
        ['vs-format', 'עיצוב המסמך', 'מסדר הזחות ורווחים', [S, A, 'KeyF'], false],
        ['vs-rename', 'שינוי שם של סמל', 'משנה שם משתנה בכל מקום שבו הוא מופיע', ['F2'], false],
        ['vs-searchall', 'חיפוש בכל הקבצים', 'חיפוש בכל הפרויקט', [C, S, 'KeyF'], false],
        ['vs-gotoline', 'מעבר לשורה לפי מספר', 'קפיצה ישירה לשורה', [C, 'KeyG'], false],
        ['vs-sidebar', 'הצגה והסתרה של סרגל הצד', 'מפנה מקום לקוד', [C, 'KeyB'], false],
        ['vs-terminal', 'פתיחה וסגירה של המסוף', 'המסוף המובנה בתחתית החלון', [C, 'Backquote'], false],
        ['vs-newline', 'שורה חדשה מתחת', 'יורד שורה בלי להגיע קודם לסופה', [C, 'Enter'], false],
        ['vs-indent', 'הגדלת הזחה', 'מזיז את השורה פנימה', [C, 'BracketRight'], false],
        ['vs-selectall-occ', 'בחירת כל המופעים', 'סמן על כל הופעה של המילה', [C, S, 'KeyL'], false],
        ['vs-replace', 'חיפוש והחלפה', 'בתוך הקובץ הפתוח', [C, 'KeyH'], false],
        ['vs-explorer', 'סייר הקבצים של הפרויקט', 'מעבר לעץ הקבצים', [C, S, 'KeyE'], false],
        ['vs-extensions', 'חלונית ההרחבות', 'חיפוש והתקנה של תוספים', [C, S, 'KeyX'], false],
        ['vs-split', 'פיצול העורך', 'שני קבצים זה לצד זה', [C, 'Backslash'], false],
        ['vs-chat', 'פתיחת חלונית הצ׳אט', 'שיחה עם עוזר הבינה המלאכותית', [C, A, 'KeyI'], false],
        ['vs-inlinechat', 'צ׳אט בתוך הקוד', 'בקשה ישירות בשורה שבה הסמן', [C, 'KeyI'], false]
      ]
    }
  ];

  const list = [];
  GROUPS.forEach(({ category, group, items }) => {
    items.forEach(([id, name, description, codes, osBlocked, warning]) => {
      list.push({
        id, category, group, name, description, codes,
        labels: codes.map(labelFor),
        osBlocked,
        warning: warning || ''
      });
    });
  });

  window.SHORTCUTS = list;
  window.PACKS = [
    { id: 'all', name: 'הכול' },
    { id: 'windows', name: 'Windows ודפדפן' },
    { id: 'editing', name: 'עריכה וקוד' },
    { id: 'review', name: 'לחזרה' }
  ];
  window.keyLabel = labelFor;
})();
