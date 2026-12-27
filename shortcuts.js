/**
 * מאגר קיצורי המקלדת.
 *
 * להוספת קיצור: שורה חדשה ברשימה המתאימה, בסדר הבא:
 *   מזהה, שם בעברית, תיאור, codes (לפי event.code), osBlocked, אזהרה (רשות), then (רשות)
 *
 * then הוא צירוף שני, לקיצורים בשני שלבים כמו Ctrl+K ואז Ctrl+S.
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
        ['win-language', 'החלפת פריסת מקלדת', 'כשמותקנות כמה פריסות', [C, S], false],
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
        ['win-copilot', 'פתיחת Copilot', 'אם אינו זמין, נפתח החיפוש של Windows', [W, 'KeyC'], true],
        ['win-minall', 'מזעור כל החלונות', 'בלי להחזיר בלחיצה חוזרת', [W, 'KeyM'], true],
        ['win-home', 'מזעור שאר החלונות', 'נשאר רק החלון הפעיל', [W, 'Home'], true],
        ['win-inputlang', 'מעבר שפה ופריסה', 'קדימה ברשימת שפות ההקלדה', [W, 'Space'], true],
        ['win-narrator', 'הפעלת קורא המסך', 'Narrator', [W, C, 'Enter'], true],
        ['win-magnify', 'זכוכית מגדלת', 'פתיחה והגדלה', [W, 'Equal'], true],
        ['win-magclose', 'סגירת הזכוכית המגדלת', 'יציאה מההגדלה', [W, 'Escape'], true],
        ['win-gpu', 'איפוס תצוגה', 'כשהמסך שחור או ריק', [W, C, S, 'KeyB'], true],
        ['win-max', 'הגדלת החלון', 'מילוי כל המסך', [W, 'ArrowUp'], true],
        ['win-min', 'מזעור החלון הפעיל', 'רק את החלון שבחזית', [W, 'ArrowDown'], true],
        ['win-moveleft', 'העברה למסך השמאלי', 'כשמחוברים שני מסכים', [W, S, 'ArrowLeft'], true],
        ['win-moveright', 'העברה למסך הימני', 'כשמחוברים שני מסכים', [W, S, 'ArrowRight'], true],
        ['win-restoreall', 'שחזור חלונות ממוזערים', 'אחרי מזעור הכול', [W, S, 'KeyM'], true],
        ['win-peek', 'הצצה לשולחן העבודה', 'תצוגה זמנית', [W, 'Comma'], true],
        ['win-search', 'פתיחת החיפוש', 'אפליקציות וקבצים', [W, S], true],
        ['win-access', 'הגדרות נגישות', 'מדור הנגישות בהגדרות', [W, 'KeyU'], true],
        ['win-project', 'תצוגה על מסך נוסף', 'שכפול או הרחבה', [W, 'KeyP'], true],
        ['win-gamebar', 'סרגל המשחקים', 'Game Bar', [W, 'KeyG'], true],
        ['win-taskbar', 'מעבר בין סמלי שורת המשימות', 'בזה אחר זה', [W, 'KeyT'], true],
        ['win-tray', 'מעבר לאזור ההתראות', 'הסמל הראשון', [W, 'KeyB'], true],
        ['win-pinned', 'פתיחת התוכנה הנעוצה הראשונה', 'לפי המיקום בשורת המשימות', [W, 'Digit1'], true],
        ['win-sound', 'הגדרות פלט שמע', 'בחירת רמקול ועוצמה', [W, C, 'KeyV'], true],
        ['win-prevdesk', 'מעבר לשולחן וירטואלי שמאלי', 'בין שולחנות העבודה', [W, C, 'ArrowLeft'], true],
        ['win-snaptop', 'הצמדה לחצי העליון', 'החלון הפעיל', [W, A, 'ArrowUp'], true],
        ['win-snapbottom', 'הצמדה לחצי התחתון', 'החלון הפעיל', [W, A, 'ArrowDown'], true],
        ['win-mic', 'השתקת המיקרופון', 'באפליקציות תומכות', [W, A, 'KeyK'], true],
        ['win-assist', 'סיוע מהיר', 'Quick Assist', [W, C, 'KeyQ'], true],
        ['win-winshot', 'צילום החלון הפעיל', 'העתקה ללוח', [A, 'PrintScreen'], true],
        ['win-alltab', 'תצוגת כל החלונות הפתוחים', 'נשארת פתוחה, בוחרים בחצים', [C, A, 'Tab'], true],
        ['win-newfolder', 'תיקייה חדשה', 'בסייר הקבצים', [C, S, 'KeyN'], true],
        ['win-uplevel', 'תיקייה אחת למעלה', 'בסייר הקבצים', [A, 'ArrowUp'], false],
        ['win-props', 'מאפייני הפריט', 'בסייר הקבצים', [A, 'Enter'], false],
        ['win-preview', 'חלונית תצוגה מקדימה', 'בסייר הקבצים', [A, 'KeyP'], false],
        ['win-permadelete', 'מחיקה לצמיתות', 'בלי לעבור בסל המיחזור', [S, 'Delete'], false]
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
        ['br-reload', 'רענון ללא מטמון', 'טוען את הדף מחדש מהשרת', [C, S, 'KeyR'], false],
        ['br-zoomreset', 'איפוס הזום', 'חזרה לגודל 100%', [C, 'Digit0'], false],
        ['br-prevtab', 'מעבר ללשונית הקודמת', 'סבב בכיוון ההפוך', [C, S, 'Tab'], true],
        ['br-lasttab', 'קפיצה ללשונית האחרונה', 'הלשונית הקיצונית ברצף', [C, 'Digit9'], true],
        ['br-closewindow', 'סגירת כל החלון', 'סוגר את כל הלשוניות יחד', [C, S, 'KeyW'], true, 'לחיצה במקלדת הפיזית תסגור את כל החלון.'],
        ['br-bookbar', 'סרגל הסימניות', 'הצגה והסתרה', [C, S, 'KeyB'], false],
        ['br-bookmanager', 'ניהול סימניות', 'סידור, עריכה ומחיקה', [C, S, 'KeyO'], false],
        ['br-cleardata', 'מחיקת נתוני גלישה', 'היסטוריה, עוגיות ומטמון', [C, S, 'Delete'], false],
        ['br-taskmgr', 'מנהל המשימות של הדפדפן (Chrome)', 'בודקים איזו לשונית מכבידה', [S, 'Escape'], false],
        ['br-fullscreen', 'מסך מלא', 'כניסה ויציאה ממסך מלא', ['F11'], false],
        ['br-split', 'תצוגה מפוצלת ב-Chrome', 'שתי לשוניות זו לצד זו', [S, A, 'KeyN'], false],
        ['br-forward', 'הדף הבא בהיסטוריה', 'אחרי שחזרתם אחורה', [A, 'ArrowRight'], false],
        ['br-homepage', 'מעבר לדף הבית', 'בלשונית הנוכחית', [A, 'Home'], false],
        ['br-tab1', 'מעבר ללשונית הראשונה', 'אפשר גם 2 עד 8 לפי המיקום', [C, 'Digit1'], true],
        ['br-movetab', 'הזזת לשונית (Chrome)', 'מזיז את הלשונית בסרגל', [C, S, 'PageDown'], true],
        ['br-search', 'חיפוש מכל מקום בדף', 'הקלדת חיפוש חדש', [C, 'KeyK'], false],
        ['br-findnext', 'ההתאמה הבאה בחיפוש', 'אחרי חיפוש בדף', [C, 'KeyG'], false],
        ['br-findprev', 'ההתאמה הקודמת בחיפוש', 'אחרי חיפוש בדף', [C, S, 'KeyG'], false],
        ['br-devtools', 'כלי מפתחים', 'בדיקת הדף והמסוף', ['F12'], true],
        ['br-source', 'הצגת קוד המקור', 'ה-HTML של הדף', [C, 'KeyU'], false],
        ['br-savepage', 'שמירת הדף', 'שמירה למחשב', [C, S], false],
        ['br-openfile', 'פתיחת קובץ מהמחשב', 'הצגת קובץ בדפדפן', [C, 'KeyO'], false],
        ['br-bookall', 'שמירת כל הלשוניות', 'כסימניות בתיקייה חדשה', [C, S, 'KeyD'], false],
        ['br-caret', 'גלישה עם סמן', 'בחירת טקסט במקלדת', ['F7'], false],
        ['edge-mute', 'השתקת לשונית (Edge)', 'הפעלה וכיבוי', [C, 'KeyM'], false],
        ['edge-duplicate', 'שכפול לשונית (Edge)', 'עותק של הלשונית', [C, S, 'KeyK'], false],
        ['edge-readaloud', 'הקראה בקול (Edge)', 'התחלה ועצירה', [C, S, 'KeyU'], false],
        ['edge-reader', 'הקורא העמוק (Edge)', 'תצוגת קריאה נקייה', ['F9'], false],
        ['edge-pastego', 'הדבקה ומעבר (Edge)', 'חיפוש או מעבר לכתובת שבלוח', [C, S, 'KeyL'], false],
        ['edge-collections', 'אוספים (Edge)', 'פתיחת Collections', [C, S, 'KeyY'], false]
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
        ['vs-inlinechat', 'צ׳אט בתוך הקוד', 'בקשה ישירות בשורה שבה הסמן', [C, 'KeyI'], false],
        ['vs-keys', 'רשימת קיצורי המקלדת', 'צפייה ושינוי של כל הקיצורים', [C, 'KeyK'], false, '', [C, 'KeyS']],
        ['vs-addcomment', 'הוספת הערה לבחירה', 'הופך את השורות המסומנות להערה', [C, 'KeyK'], false, '', [C, 'KeyC']],
        ['vs-uncomment', 'הסרת הערה', 'מחזיר שורות מוערות לקוד', [C, 'KeyK'], false, '', [C, 'KeyU']],
        ['vs-foldall', 'קיפול כל הבלוקים', 'תמונת על של הקובץ', [C, 'KeyK'], false, '', [C, 'Digit0']],
        ['vs-unfoldall', 'פתיחת כל הבלוקים', 'מבטל את הקיפול', [C, 'KeyK'], false, '', [C, 'KeyJ']],
        ['vs-zen', 'מצב ריכוז (Zen)', 'מסתיר הכול חוץ מהקוד', [C, 'KeyK'], false, '', ['KeyZ']],
        ['vs-openfolder', 'פתיחת תיקייה', 'טוען פרויקט לעורך', [C, 'KeyK'], false, '', [C, 'KeyO']],
        ['vs-saveall', 'שמירת כל הקבצים', 'שומר את כל מה שפתוח', [C, 'KeyK'], false, '', ['KeyS']],
        ['vs-blockcomment', 'הערת בלוק', 'מוסיף או מסיר', [S, A, A], false],
        ['vs-lineabove', 'שורה חדשה מעל', 'בלי לעלות קודם', [C, S, 'Enter'], false],
        ['vs-copyup', 'שכפול שורה כלפי מעלה', 'עותק מעל השורה', [S, A, 'ArrowUp'], false],
        ['vs-selectline', 'בחירת השורה', 'כל השורה הנוכחית', [C, 'KeyL'], false],
        ['vs-cursorbelow', 'סמן נוסף מתחת', 'עריכה בכמה שורות', [C, A, 'ArrowDown'], false],
        ['vs-cursorabove', 'סמן נוסף מעל', 'עריכה בכמה שורות', [C, A, 'ArrowUp'], false],
        ['vs-bracket', 'קפיצה לסוגר התואם', 'בין פתיחה לסגירה', [C, S, 'Backslash'], false],
        ['vs-outdent', 'הקטנת הזחה', 'מזיז את השורה החוצה', [C, 'BracketLeft'], false],
        ['vs-fold', 'קיפול בלוק', 'הבלוק הנוכחי', [C, S, 'BracketLeft'], false],
        ['vs-unfold', 'פתיחת בלוק', 'הבלוק הנוכחי', [C, S, 'BracketRight'], false],
        ['vs-symbols', 'חיפוש סמל בפרויקט', 'פונקציות ומחלקות', [C, 'KeyT'], true],
        ['vs-filesymbol', 'מעבר לסמל בקובץ', 'רשימת הסמלים', [C, S, 'KeyO'], false],
        ['vs-problems', 'חלונית הבעיות', 'שגיאות ואזהרות', [C, S, 'KeyM'], false],
        ['vs-nexterror', 'השגיאה הבאה', 'קפיצה בין שגיאות', ['F8'], false],
        ['vs-definition', 'מעבר להגדרה', 'היכן הסמל מוגדר', ['F12'], false],
        ['vs-peek', 'הצצה להגדרה', 'בלי לעזוב את הקובץ', [A, 'F12'], false],
        ['vs-references', 'כל ההפניות', 'היכן משתמשים בסמל', [S, 'F12'], false],
        ['vs-quickfix', 'תיקון מהיר', 'הצעות לתיקון', [C, 'Period'], false],
        ['vs-back', 'חזרה למיקום הקודם', 'אחרי קפיצה בקוד', [A, 'ArrowLeft'], false],
        ['vs-wrap', 'גלישת שורות', 'הפעלה וכיבוי', [A, 'KeyZ'], false],
        ['vs-replacefiles', 'החלפה בכל הקבצים', 'בכל הפרויקט', [C, S, 'KeyH'], false],
        ['vs-scm', 'בקרת קוד מקור', 'חלונית Git', [C, S, 'KeyG'], false],
        ['vs-breakpoint', 'נקודת עצירה', 'הוספה והסרה', ['F9'], false],
        ['vs-debug', 'הרצה בניפוי שגיאות', 'התחלה או המשך', ['F5'], false],
        ['vs-settings', 'הגדרות', 'הגדרות העורך', [C, 'Comma'], false],
        ['vs-theme', 'בחירת ערכת צבעים', 'החלפת המראה', [C, 'KeyK'], false, '', [C, 'KeyT']],
        ['vs-formatsel', 'עיצוב הבחירה', 'רק הקוד המסומן', [C, 'KeyK'], false, '', [C, 'KeyF']],
        ['vs-mdpreview', 'תצוגת Markdown', 'תצוגה מקדימה', [C, S, 'KeyV'], false],
        ['vs-runview', 'חלונית הרצה וניפוי', 'Run and Debug', [C, S, 'KeyD'], false],
        ['vs-output', 'חלונית הפלט', 'הודעות של כלים', [C, S, 'KeyU'], false],
        ['vs-reopen', 'פתיחת קובץ שנסגר', 'העורך האחרון שנסגר', [C, S, 'KeyT'], true],
        ['vs-stepinto', 'כניסה לפונקציה בניפוי', 'Step Into', ['F11'], true],
        ['vs-trim', 'ניקוי רווחים בסוף שורות', 'בכל הקובץ', [C, 'KeyK'], false, '', [C, 'KeyX']],
        ['vs-cursorundo', 'ביטול תנועת סמן', 'חזרה למיקום הסמן הקודם', [C, 'KeyU'], false],
        ['vs-hover', 'הצגת מידע על הסמל', 'כמו ריחוף עם העכבר', [C, 'KeyK'], false, '', [C, 'KeyI']],
        ['vs-params', 'רמזי פרמטרים', 'בתוך קריאה לפונקציה', [C, S, 'Space'], false],
        ['vs-togglefold', 'קיפול או פתיחה', 'הבלוק הנוכחי', [C, 'KeyK'], false, '', [C, 'KeyL']],
        ['vs-closeall', 'סגירת כל העורכים', 'כל הקבצים הפתוחים', [C, 'KeyK'], true, '', [C, W]],
        ['vs-copypath', 'העתקת נתיב הקובץ', 'הקובץ הפעיל', [C, 'KeyK'], false, '', ['KeyP']],
        ['vs-reveal', 'הצגת הקובץ בסייר', 'סייר הקבצים של Windows', [C, 'KeyK'], false, '', ['KeyR']],
        ['vs-sidepreview', 'תצוגה מקדימה לצד הקוד', 'קובצי Markdown', [C, 'KeyK'], false, '', ['KeyV']],
        ['vs-language', 'בחירת שפת הקובץ', 'לצביעת התחביר', [C, 'KeyK'], false, '', ['KeyM']],
        ['vs-expand', 'הרחבת הבחירה', 'לפי מבנה הקוד', [S, A, 'ArrowRight'], false],
        ['vs-changeall', 'בחירת כל מופעי המילה', 'לשינוי בבת אחת', [C, 'F2'], false],
        ['vs-build', 'הרצת משימת בנייה', 'Build Task', [C, S, 'KeyB'], false]
      ]
    },
    {
      category: 'office', group: 'Excel', items: [
        ['xl-edit', 'עריכת התא', 'נכנסים לתא בלי למחוק את תוכנו', ['F2'], false],
        ['xl-absref', 'קיבוע הפניה ($)', 'בתוך נוסחה. מחוץ לה: חזרה על הפעולה האחרונה', ['F4'], false],
        ['xl-autosum', 'סכום אוטומטי', 'מוסיף נוסחת SUM', [A, 'Equal'], false],
        ['xl-date', 'הכנסת תאריך היום', 'ערך קבוע שלא מתעדכן', [C, 'Semicolon'], false],
        ['xl-time', 'הכנסת השעה הנוכחית', 'ערך קבוע שלא מתעדכן', [C, S, 'Semicolon'], false],
        ['xl-format', 'עיצוב תאים', 'פותח את חלון העיצוב', [C, 'Digit1'], false],
        ['xl-table', 'יצירת טבלה', 'הופך את הטווח לטבלה', [C, 'KeyT'], true],
        ['xl-flashfill', 'מילוי מהיר', 'Excel מזהה את הדפוס וממלא את השאר', [C, 'KeyE'], false],
        ['xl-filldown', 'מילוי כלפי מטה', 'מעתיק את התא העליון לתאים שמתחתיו', [C, 'KeyD'], false],
        ['xl-fillrange', 'מילוי כל הטווח', 'אותו ערך בכל התאים המסומנים', [C, 'Enter'], false],
        ['xl-linebreak', 'שורה חדשה בתוך תא', 'ממשיכים לכתוב באותו תא', [A, 'Enter'], false],
        ['xl-edge', 'קפיצה לסוף הנתונים', 'עד התא המלא האחרון בעמודה', [C, 'ArrowDown'], false],
        ['xl-selectedge', 'בחירה עד סוף הנתונים', 'מסמן את כל הדרך למטה', [C, S, 'ArrowDown'], false],
        ['xl-column', 'בחירת עמודה שלמה', 'העמודה של התא הנוכחי', [C, 'Space'], false],
        ['xl-row', 'בחירת שורה שלמה', 'השורה של התא הנוכחי', [S, 'Space'], false],
        ['xl-nextsheet', 'מעבר לגיליון הבא', 'בין הגיליונות שבתחתית', [C, 'PageDown'], true],
        ['xl-newsheet', 'גיליון חדש', 'מוסיף גיליון לחוברת', [S, 'F11'], false],
        ['xl-currency', 'עיצוב כמטבע', 'סימן מטבע ושתי ספרות אחרי הנקודה', [C, S, 'Digit4'], false],
        ['xl-percent', 'עיצוב כאחוזים', '0.5 יוצג כ-50%', [C, S, 'Digit5'], false],
        ['xl-note', 'הוספת פתק לתא', 'הוספה או עריכה', [S, 'F2'], false],
        ['xl-saveas', 'שמירה בשם', 'שמירת עותק בשם או במקום אחר', ['F12'], true],
        ['xl-open', 'פתיחת חוברת עבודה', 'בחירת קובץ קיים', [C, 'KeyO'], false],
        ['xl-pastespecial', 'הדבקה מיוחדת', 'ערכים בלבד, עיצוב בלבד ועוד', [C, A, 'KeyV'], false],
        ['xl-formulas', 'הצגת נוסחאות', 'מעבר בין ערכים לנוסחאות', [C, 'Backquote'], false],
        ['xl-copyabove', 'העתקת נוסחה מהתא שמעל', 'בלי לבחור את התא העליון', [C, 'Quote'], false],
        ['xl-valueabove', 'העתקת ערך מהתא שמעל', 'הערך בלבד, בלי הנוסחה', [C, S, 'Quote'], false],
        ['xl-insert', 'הוספת תאים', 'פותח את חלון ההוספה', [C, S, 'Equal'], false],
        ['xl-delete', 'מחיקת תאים', 'פותח את חלון המחיקה', [C, 'Minus'], false],
        ['xl-strike', 'קו חוצה', 'מפעיל או מבטל', [C, 'Digit5'], true],
        ['xl-border', 'מסגרת חיצונית', 'סביב התאים המסומנים', [C, S, 'Digit7'], false],
        ['xl-noborder', 'הסרת מסגרת', 'מסיר את המסגרת החיצונית', [C, S, 'Minus'], false],
        ['xl-general', 'עיצוב כללי', 'מבטל עיצוב מספרים', [C, S, 'Backquote'], false],
        ['xl-number', 'עיצוב מספר', 'שתי ספרות ומפריד אלפים', [C, S, 'Digit1'], false],
        ['xl-datefmt', 'עיצוב כתאריך', 'יום, חודש ושנה', [C, S, 'Digit3'], false],
        ['xl-timefmt', 'עיצוב כשעה', 'שעה ודקות', [C, S, 'Digit2'], false],
        ['xl-scientific', 'כתיב מדעי', 'שתי ספרות אחרי הנקודה', [C, S, 'Digit6'], false],
        ['xl-link', 'הוספת היפר-קישור', 'קישור בתוך תא', [C, 'KeyK'], false],
        ['xl-quick', 'ניתוח מהיר', 'אפשרויות לתאים המסומנים', [C, 'KeyQ'], false],
        ['xl-end', 'קפיצה לתא האחרון', 'סוף האזור שבשימוש', [C, 'End'], false],
        ['xl-home', 'קפיצה לתחילת הגיליון', 'חזרה להתחלה', [C, 'Home'], false],
        ['xl-region', 'בחירת האזור הנוכחי', 'כל הנתונים שסביב התא', [C, S, 'Digit8'], false],
        ['xl-hiderows', 'הסתרת שורות', 'השורות המסומנות', [C, 'Digit9'], true],
        ['xl-hidecols', 'הסתרת עמודות', 'העמודות המסומנות', [C, 'Digit0'], false],
        ['xl-extend', 'מצב הרחבת בחירה', 'החצים מרחיבים את הבחירה', ['F8'], false],
        ['xl-goto', 'מעבר אל', 'קפיצה לתא או לשם', ['F5'], false],
        ['xl-insertfn', 'הוספת פונקציה', 'חלון בחירת פונקציה', [S, 'F3'], false],
        ['xl-calc', 'חישוב כל החוברות', 'מרענן את הנוסחאות', ['F9'], false],
        ['xl-chart', 'תרשים בתוך הגיליון', 'מהנתונים המסומנים', [A, 'F1'], false],
        ['xl-chartsheet', 'תרשים בגיליון נפרד', 'מהנתונים המסומנים', ['F11'], false],
        ['xl-macro', 'חלון המאקרו', 'הרצה ועריכה של מאקרו', [A, 'F8'], false],
        ['xl-vba', 'עורך Visual Basic', 'כתיבת מאקרו בקוד', [A, 'F11'], false],
        ['xl-refreshall', 'רענון כל הנתונים', 'מכל המקורות החיצוניים', [C, A, 'F5'], false],
        ['xl-formulabar', 'הרחבת שורת הנוסחאות', 'הרחבה או כיווץ', [C, S, 'KeyU'], false]
      ]
    },
    {
      category: 'office', group: 'Word', items: [
        ['wd-bold', 'טקסט מודגש', 'מפעיל או מבטל הדגשה', [C, 'KeyB'], false],
        ['wd-italic', 'טקסט נטוי', 'מפעיל או מבטל הטיה', [C, 'KeyI'], false],
        ['wd-underline', 'קו תחתון', 'מפעיל או מבטל קו תחתון', [C, 'KeyU'], false],
        ['wd-right', 'יישור לימין', 'הכי שימושי בעברית', [C, 'KeyR'], false],
        ['wd-left', 'יישור לשמאל', 'מצמיד את הפסקה לשמאל', [C, 'KeyL'], false],
        ['wd-center', 'מרכוז', 'ממקם את הפסקה באמצע', [C, 'KeyE'], false],
        ['wd-justify', 'יישור לשני הצדדים', 'שוליים ישרים מימין ומשמאל', [C, 'KeyJ'], false],
        ['wd-h1', 'כותרת 1', 'מחיל סגנון כותרת ראשית', [C, A, 'Digit1'], false],
        ['wd-h2', 'כותרת 2', 'מחיל סגנון כותרת משנה', [C, A, 'Digit2'], false],
        ['wd-pagebreak', 'מעבר עמוד', 'ממשיך בעמוד חדש', [C, 'Enter'], false],
        ['wd-bigger', 'הגדלת גופן בנקודה', 'על הטקסט המסומן', [C, 'BracketRight'], false],
        ['wd-smaller', 'הקטנת גופן בנקודה', 'על הטקסט המסומן', [C, 'BracketLeft'], false],
        ['wd-clear', 'ניקוי עיצוב תווים', 'מחזיר את הטקסט לעיצוב הרגיל', [C, 'Space'], false],
        ['wd-font', 'חלון הגופן', 'כל הגדרות הגופן', [C, 'KeyD'], false],
        ['wd-spell', 'בדיקת איות ודקדוק', 'פותח את חלונית העורך', ['F7'], false],
        ['wd-link', 'היפר-קישור', 'הוספת קישור', [C, 'KeyK'], false],
        ['wd-replace', 'החלפה', 'חיפוש והחלפה', [C, 'KeyH'], false],
        ['wd-goto', 'מעבר אל', 'לעמוד, לסימנייה ועוד', [C, 'KeyG'], false],
        ['wd-clearpara', 'ניקוי עיצוב פסקה', 'הסרת עיצוב הפסקה', [C, 'KeyQ'], false],
        ['wd-indent', 'הזחת פסקה', 'מזיז את הפסקה פנימה', [C, 'KeyM'], false],
        ['wd-outdent', 'ביטול הזחה', 'מקטין את הזחת הפסקה', [C, S, 'KeyM'], false],
        ['wd-hanging', 'הזחה תלויה', 'כל השורות חוץ מהראשונה', [C, 'KeyT'], true],
        ['wd-single', 'מרווח שורות יחיד', 'לפסקה הנוכחית', [C, 'Digit1'], true],
        ['wd-double', 'מרווח שורות כפול', 'לפסקה הנוכחית', [C, 'Digit2'], true],
        ['wd-onehalf', 'מרווח שורה וחצי', 'לפסקה הנוכחית', [C, 'Digit5'], true],
        ['wd-h3', 'כותרת 3', 'מחיל סגנון כותרת 3', [C, A, 'Digit3'], false],
        ['wd-normal', 'סגנון רגיל', 'חזרה לסגנון Normal', [C, S, 'KeyN'], true],
        ['wd-case', 'החלפת אותיות גדולות וקטנות', 'בטקסט באנגלית', [S, 'F3'], false],
        ['wd-bullets', 'רשימת תבליטים', 'הוספת תבליטים', [C, S, 'KeyL'], false],
        ['wd-track', 'מעקב אחר שינויים', 'הפעלה וכיבוי', [C, S, 'KeyE'], false],
        ['wd-comment', 'הוספת הערה', 'על הטקסט המסומן', [C, A, 'KeyM'], false],
        ['wd-footnote', 'הערת שוליים', 'בתחתית העמוד', [C, A, 'KeyF'], false],
        ['wd-thesaurus', 'אגדון', 'מילים נרדפות', [S, 'F7'], false],
        ['wd-marks', 'תווים שאינם מודפסים', 'רווחים וסימני פסקה', [C, S, 'Digit8'], false],
        ['wd-grow', 'הגדלת גופן בדרגה', 'הטקסט המסומן', [C, S, 'Period'], false],
        ['wd-allcaps', 'אותיות רישיות', 'בטקסט באנגלית', [C, S, A], false],
        ['wd-double-underline', 'קו תחתון כפול', 'הטקסט המסומן', [C, S, 'KeyD'], false],
        ['wd-copyformat', 'העתקת עיצוב', 'של הטקסט המסומן', [C, A, C], false],
        ['wd-pasteformat', 'הדבקת עיצוב', 'על הטקסט המסומן', [C, A, 'KeyV'], false],
        ['wd-preview', 'תצוגה לפני הדפסה', 'איך ייראה העמוד', [C, A, 'KeyI'], false],
        ['wd-split', 'פיצול החלון', 'שני חלקים של אותו מסמך', [C, A, S], false],
        ['wd-printlayout', 'תצוגת פריסת הדפסה', 'התצוגה הרגילה', [C, A, 'KeyP'], false],
        ['wd-outlineview', 'תצוגת חלוקה לרמות', 'מבנה הכותרות', [C, A, 'KeyO'], false],
        ['wd-draft', 'תצוגת טיוטה', 'טקסט בלי פריסת עמוד', [C, A, 'KeyN'], false],
        ['wd-smallcaps', 'רישיות קטנות', 'בטקסט באנגלית', [C, S, 'KeyK'], false],
        ['wd-wordsunderline', 'קו תחתון למילים בלבד', 'בלי הרווחים', [C, S, W], true],
        ['wd-saveas', 'שמירה בשם', 'שמירת עותק', ['F12'], true],
        ['wd-lastchange', 'חזרה לשינוי האחרון', 'היכן שערכתם קודם', [S, 'F5'], false],
        ['wd-endnote', 'הערת סיום', 'בסוף המסמך', [C, A, 'KeyD'], false]
      ]
    },
    {
      category: 'office', group: 'PowerPoint', items: [
        ['pp-newslide', 'שקופית חדשה', 'מוסיף שקופית למצגת', [C, 'KeyM'], false],
        ['pp-dupslide', 'שכפול שקופית', 'עותק של השקופית הנבחרת', [C, S, 'KeyD'], false],
        ['pp-start', 'הצגה מההתחלה', 'מפעיל את המצגת', ['F5'], false],
        ['pp-startcurrent', 'הצגה מהשקופית הנוכחית', 'ממשיכים מאיפה שאתם', [S, 'F5'], false],
        ['pp-group', 'קיבוץ עצמים', 'מאחד את המסומנים לקבוצה', [C, 'KeyG'], false],
        ['pp-ungroup', 'פירוק קבוצה', 'מפריד את העצמים', [C, S, 'KeyG'], false],
        ['pp-copyformat', 'העתקת עיצוב', 'של עצם או טקסט', [C, S, C], false],
        ['pp-pasteformat', 'הדבקת עיצוב', 'על הבחירה', [C, S, 'KeyV'], false],
        ['pp-duplicate', 'שכפול עצמים', 'עותק של המסומנים', [C, 'KeyD'], false],
        ['pp-bigger', 'הגדלת גופן', 'הטקסט המסומן', [C, S, 'Period'], false],
        ['pp-smaller', 'הקטנת גופן', 'הטקסט המסומן', [C, S, 'Comma'], false],
        ['pp-slideup', 'הזזת שקופית למעלה', 'בסרגל התמונות הממוזערות', [C, 'ArrowUp'], false],
        ['pp-slidefirst', 'הזזת שקופית להתחלה', 'בסרגל התמונות הממוזערות', [C, S, 'ArrowUp'], false],
        ['pp-presenter', 'תצוגת מגיש', 'הפעלה עם הערות למגיש', [A, 'F5'], false],
        ['pp-grid', 'קווי רשת', 'הצגה והסתרה', [S, 'F9'], false],
        ['pp-guides', 'קווי עזר', 'הצגה והסתרה', [A, 'F9'], false],
        ['pp-regroup', 'קיבוץ מחדש', 'אחרי פירוק קבוצה', [C, S, 'KeyJ'], true],
        ['pp-selection', 'חלונית הבחירה', 'ניהול העצמים בשקופית', [A, 'F10'], false],
        ['pp-black', 'מסך שחור בהצגה', 'ובלחיצה נוספת חוזרים', ['KeyB'], false],
        ['pp-white', 'מסך לבן בהצגה', 'ובלחיצה נוספת חוזרים', [W], false],
        ['pp-laser', 'מצביע לייזר בהצגה', 'במקום החץ', [C, 'KeyL'], false],
        ['pp-pen', 'עט בהצגה', 'כתיבה על השקופית', [C, 'KeyP'], false],
        ['pp-hidepointer', 'הסתרת המצביע בהצגה', 'גם כפתורי הניווט', [C, 'KeyH'], false],
        ['pp-erase', 'מחיקת סימונים בהצגה', 'כל מה שצוירתם', ['KeyE'], false],
        ['pp-fontdialog', 'חלון הגופן', 'כל הגדרות הגופן', [C, 'KeyT'], true],
        ['pp-rotate', 'סיבוב ימינה', 'העצם המסומן, ב-15 מעלות', [A, 'ArrowRight'], false],
        ['pp-rotateleft', 'סיבוב שמאלה', 'העצם המסומן, ב-15 מעלות', [A, 'ArrowLeft'], false],
        ['pp-forward', 'הבאה קדימה', 'שכבה אחת', [C, S, 'BracketRight'], false],
        ['pp-backward', 'שליחה אחורה', 'שכבה אחת', [C, S, 'BracketLeft'], false]
      ]
    },
    {
      category: 'office', group: 'Outlook החדש', items: [
        ['ol-new', 'הודעה חדשה', 'פותח חלון כתיבה', [C, 'KeyN'], true],
        ['ol-reply', 'השב', 'תשובה לשולח', [C, 'KeyR'], false],
        ['ol-replyall', 'השב לכולם', 'תשובה לכל הנמענים', [C, S, 'KeyR'], false],
        ['ol-forward', 'העברה', 'שולח את ההודעה למישהו אחר', [C, 'KeyF'], false],
        ['ol-send', 'שליחה', 'שולח את ההודעה', [C, 'Enter'], false],
        ['ol-mail', 'מעבר לדואר', 'חזרה לתיבת הדואר', [C, 'Digit1'], false],
        ['ol-calendar', 'מעבר ליומן', 'פותח את לוח השנה', [C, 'Digit2'], false],
        ['ol-open', 'פתיחת הודעה בחלון חדש', 'ההודעה המסומנת', [S, 'Enter'], false],
        ['ol-read', 'סימון כנקרא', 'ההודעה או השיחה', [C, 'KeyQ'], false],
        ['ol-unread', 'סימון כלא נקרא', 'ההודעה או השיחה', [C, 'KeyU'], false],
        ['ol-folders', 'מעבר לחלונית התיקיות', 'ניווט בין תיקיות', [C, 'KeyY'], false],
        ['ol-people', 'מעבר לאנשים', 'אנשי הקשר', [C, 'Digit4'], true],
        ['ol-day', 'תצוגת יום ביומן', 'יום אחד', [C, A, 'Digit1'], false],
        ['ol-month', 'תצוגת חודש ביומן', 'חודש שלם', [C, A, 'Digit4'], false],
        ['ol-next', 'ההודעה הבאה', 'מעבר ברשימה', [C, S, 'Period'], false],
        ['ol-prev', 'ההודעה הקודמת', 'מעבר ברשימה', [C, S, 'Comma'], false],
        ['ol-permadelete', 'מחיקה לצמיתות', 'ההודעה המסומנת', [S, 'Delete'], false],
        ['ol-threeday', 'תצוגת שלושה ימים', 'ביומן', [A, 'Digit3'], false],
        ['ol-nextperiod', 'התקופה הבאה ביומן', 'קדימה בזמן', [C, A, 'ArrowRight'], false]
      ]
    }
  ];

  const list = [];
  GROUPS.forEach(({ category, group, items }) => {
    items.forEach(([id, name, description, codes, osBlocked, warning, then]) => {
      list.push({
        id, category, group, name, description, codes,
        steps: then ? [codes, then] : [codes],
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
    { id: 'office', name: 'Office' },
    { id: 'review', name: 'לחזרה' }
  ];
  /** דפי המדריך הסטטיים (נבנים ב-build.js) וגם הפרמטר ?app= בדף הבית */
  window.GUIDES = [
    {
      slug: 'windows', group: 'Windows', label: 'Windows', title: 'קיצורי מקלדת ב-Windows 10 ו-11',
      topics: 'חלונות, שולחנות עבודה, צילומי מסך והגדרות',
      intro: 'קיצורי המקלדת של Windows 10 ו-11 מאפשרים לנהל חלונות, שולחנות עבודה, צילומי מסך והגדרות בלי לגעת בעכבר. רובם משתמשים במקש Windows. חלקם, כמו Win+L, נתפסים על ידי המערכת עצמה, ולכן אי אפשר לתרגל אותם בדף אינטרנט במקלדת הפיזית.'
    },
    {
      slug: 'chrome-edge', group: 'דפדפן Chrome ו-Edge', label: 'Chrome ו-Edge', title: 'קיצורי מקלדת ב-Chrome וב-Edge',
      topics: 'לשוניות, חיפוש בדף, סימניות והיסטוריה',
      intro: 'רוב הקיצורים האלה זהים ב-Chrome וב-Edge. הם חוסכים ניווט בעכבר: פותחים ומחזירים לשוניות, מחפשים בתוך הדף, שומרים סימניות ומנקים נתוני גלישה. קיצורים שמסומנים כנתפסים על ידי המערכת עובדים בדפדפן עצמו, ולכן מתרגלים אותם במקלדת שעל המסך.'
    },
    {
      slug: 'text-editing', group: 'עריכת טקסט', label: 'עריכת טקסט', title: 'קיצורי מקלדת לעריכת טקסט',
      topics: 'העתקה, הדבקה, ביטול, בחירה ושמירה',
      intro: 'קיצורי ההעתקה, ההדבקה, הביטול והבחירה עובדים כמעט בכל תוכנה ב-Windows. הם נקבעים לפי מיקום המקש, ולכן ברוב התוכנות הם עובדים גם כשהמקלדת מכוונת לעברית. למשל Ctrl+ב מבצע העתקה, כי המקש ב נמצא איפה ש-C באנגלית.'
    },
    {
      slug: 'vscode', group: 'VS Code', label: 'VS Code', title: 'קיצורי מקלדת ב-VS Code',
      topics: 'עריכת שורות, חיפוש, ניווט ולוח הפקודות',
      intro: 'VS Code בנוי לעבודה מהירה במקלדת. הקיצורים כאן מכסים עריכת שורות, ניווט בין קבצים, חיפוש, לוח הפקודות ועוזר הבינה המלאכותית. בקיצורים של שני שלבים, כמו Ctrl+K ואז Ctrl+S, משחררים את הצירוף הראשון ורק אחר כך לוחצים על השני.'
    },
    {
      slug: 'excel', group: 'Excel', label: 'Excel', title: 'קיצורי מקלדת באקסל (Excel)',
      topics: 'עריכת תאים, מילוי, בחירה וקפיצה בין נתונים',
      intro: 'בגיליונות גדולים כל מעבר לעכבר עולה בזמן. הקיצורים האלה מכסים עריכת תאים, מילוי מהיר, בחירת טווחים, קפיצה לסוף הנתונים ועיצוב מספרים. הרשימה מבוססת על התיעוד הרשמי של Microsoft עבור Excel ב-Windows.'
    },
    {
      slug: 'word', group: 'Word', label: 'Word', title: 'קיצורי מקלדת בוורד (Word)',
      topics: 'עיצוב טקסט, יישור, כותרות ומעבר עמוד',
      intro: 'בוורד אפשר לעצב טקסט, ליישר פסקאות, להחיל כותרות ולהוסיף מעבר עמוד בלי לעבור לסרט הכלים. הקיצורים כאן מיועדים לגרסת Windows של התוכנה, וחלקם שימושיים במיוחד במסמכים בעברית.'
    },
    {
      slug: 'powerpoint', group: 'PowerPoint', label: 'PowerPoint', title: 'קיצורי מקלדת ב-PowerPoint',
      topics: 'שקופיות חדשות, קיבוץ עצמים והפעלת מצגת',
      intro: 'ב-PowerPoint מוסיפים שקופיות, משכפלים אותן, מקבצים עצמים ומפעילים את המצגת בלחיצה אחת. הקיצורים האלה מיועדים לגרסת Windows של התוכנה.'
    },
    {
      slug: 'outlook', group: 'Outlook החדש', label: 'Outlook', title: 'קיצורי מקלדת ב-Outlook',
      topics: 'כתיבת הודעה, תשובה, העברה ושליחה',
      intro: 'הקיצורים האלה מיועדים ל-Outlook החדש. הם מאפשרים לכתוב הודעה, להשיב, להעביר, לשלוח ולעבור בין דואר ליומן. בגרסה הקלאסית של התוכנה חלק מהקיצורים שונים.'
    }
  ];
  window.keyLabel = labelFor;
})();
