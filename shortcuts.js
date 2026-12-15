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
        ['vs-inlinechat', 'צ׳אט בתוך הקוד', 'בקשה ישירות בשורה שבה הסמן', [C, 'KeyI'], false],
        ['vs-keys', 'רשימת קיצורי המקלדת', 'צפייה ושינוי של כל הקיצורים', [C, 'KeyK'], false, '', [C, 'KeyS']],
        ['vs-addcomment', 'הוספת הערה לבחירה', 'הופך את השורות המסומנות להערה', [C, 'KeyK'], false, '', [C, 'KeyC']],
        ['vs-uncomment', 'הסרת הערה', 'מחזיר שורות מוערות לקוד', [C, 'KeyK'], false, '', [C, 'KeyU']],
        ['vs-foldall', 'קיפול כל הבלוקים', 'תמונת על של הקובץ', [C, 'KeyK'], false, '', [C, 'Digit0']],
        ['vs-unfoldall', 'פתיחת כל הבלוקים', 'מבטל את הקיפול', [C, 'KeyK'], false, '', [C, 'KeyJ']],
        ['vs-zen', 'מצב ריכוז (Zen)', 'מסתיר הכול חוץ מהקוד', [C, 'KeyK'], false, '', ['KeyZ']],
        ['vs-openfolder', 'פתיחת תיקייה', 'טוען פרויקט לעורך', [C, 'KeyK'], false, '', [C, 'KeyO']],
        ['vs-saveall', 'שמירת כל הקבצים', 'שומר את כל מה שפתוח', [C, 'KeyK'], false, '', ['KeyS']]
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
        ['xl-saveas', 'שמירה בשם', 'שמירת עותק בשם או במקום אחר', ['F12'], true]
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
        ['wd-spell', 'בדיקת איות ודקדוק', 'פותח את חלונית העורך', ['F7'], false]
      ]
    },
    {
      category: 'office', group: 'PowerPoint', items: [
        ['pp-newslide', 'שקופית חדשה', 'מוסיף שקופית למצגת', [C, 'KeyM'], false],
        ['pp-dupslide', 'שכפול שקופית', 'עותק של השקופית הנבחרת', [C, S, 'KeyD'], false],
        ['pp-start', 'הצגה מההתחלה', 'מפעיל את המצגת', ['F5'], false],
        ['pp-startcurrent', 'הצגה מהשקופית הנוכחית', 'ממשיכים מאיפה שאתם', [S, 'F5'], false],
        ['pp-group', 'קיבוץ עצמים', 'מאחד את המסומנים לקבוצה', [C, 'KeyG'], false],
        ['pp-ungroup', 'פירוק קבוצה', 'מפריד את העצמים', [C, S, 'KeyG'], false]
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
        ['ol-calendar', 'מעבר ליומן', 'פותח את לוח השנה', [C, 'Digit2'], false]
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
