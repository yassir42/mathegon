/* Construction Board — Arabic menus.
   English is the default. When the teacher picks العربية, the menus, buttons, tips
   and account screens are shown in Arabic. Lessons, games and the drawing stay as
   they are (Cambridge maths is taught in English).
   It works by swapping whole pieces of text it knows, so nothing else can change. */
(function () {
'use strict';
const KEY = 'cb.lang';
const lang = (() => { try { return localStorage.getItem(KEY) === 'ar' ? 'ar' : 'en'; } catch (e) { return 'en'; } })();
function setLang(l) { try { localStorage.setItem(KEY, l); } catch (e) { /* storage off */ } location.reload(); }
window.CBLang = { lang, set: setLang, toggle: () => setLang(lang === 'ar' ? 'en' : 'ar') };

/* ---- the language switch in Settings (works in both languages) ---- */
function addSetting() {
  const set = document.querySelector('#setM .set');
  if (!set || document.getElementById('sLang')) return;
  const label = document.createElement('label'); label.htmlFor = 'sLang';
  label.setAttribute('data-i18n-skip', '');
  label.innerHTML = 'Language · اللغة<small>' + (lang === 'ar' ? 'القوائم والأزرار. تبقى الدروس باللغة الإنجليزية.' : 'Menus and buttons. Lessons stay in English.') + '</small>';
  const sel = document.createElement('select'); sel.id = 'sLang'; sel.setAttribute('data-i18n-skip', '');
  sel.innerHTML = '<option value="en">English</option><option value="ar">العربية</option>';
  sel.value = lang; sel.addEventListener('change', () => setLang(sel.value));
  set.insertBefore(sel, set.firstChild); set.insertBefore(label, sel);
}
document.addEventListener('DOMContentLoaded', addSetting);

if (lang !== 'ar') return;

/* ---- translations: exact English text → Arabic ---- */
const T = {
  // main toolbar
  'Select': 'تحديد', 'Back to Select': 'العودة إلى التحديد', 'Back to Select (V)': 'العودة إلى التحديد (V)',
  'Select: click, or drag a box around several things (V)': 'تحديد: انقر، أو اسحب مربعًا حول عدة أشياء (V)',
  'Move the page (H or Space)': 'تحريك الصفحة (H أو مسافة)', 'Pan': 'تحريك',
  'Pen': 'قلم', 'Pen 1': 'القلم 1', 'Pen 2': 'القلم 2', 'Pen 3': 'القلم 3', 'Pen 4': 'القلم 4', 'Pen 5': 'القلم 5', 'Pen 6': 'القلم 6', 'Pen 7': 'القلم 7', 'Pen 8': 'القلم 8',
  'Highlighter': 'قلم تحديد', 'Highlighter 1': 'قلم التحديد 1', 'Highlighter 2': 'قلم التحديد 2', 'Highlighter 3': 'قلم التحديد 3',
  'Laser pointer': 'مؤشر ليزر', 'Laser pointer 1': 'مؤشر الليزر 1', 'Laser pointer 2': 'مؤشر الليزر 2',
  'Add a tool': 'إضافة أداة', 'Add a pen, highlighter or laser pointer': 'إضافة قلم أو قلم تحديد أو مؤشر ليزر',
  'Eraser': 'الممحاة', 'Eraser (E). Click again for stroke or point eraser and size.': 'الممحاة (E). انقر مرة أخرى لاختيار نوع الممحاة وحجمها.',
  'Stroke eraser': 'ممحاة الخط كاملًا', 'Point eraser': 'ممحاة جزئية', 'Size': 'الحجم', 'Small': 'صغير', 'Medium': 'متوسط', 'Large': 'كبير',
  'The eraser button on your pen uses the same setting.': 'زر الممحاة في قلمك يستخدم الإعداد نفسه.',
  'Text': 'نص', 'Text (T). Click a text box to edit it.': 'نص (T). انقر على مربع نص لتعديله.',
  'Construction': 'الإنشاءات', 'Construction tools': 'أدوات الإنشاء',
  'Construction tools: points, lines, circles, shapes, constructions, ruler, compass, protractor, set square': 'أدوات الإنشاء: نقاط، مستقيمات، دوائر، أشكال، إنشاءات، مسطرة، فرجار، منقلة، مثلث قائم',
  'Lessons': 'الدروس', 'Ready-made lessons': 'دروس جاهزة', 'Ready-made lessons for each grade': 'دروس جاهزة لكل صف',
  'Library': 'المكتبة', 'Maths library': 'مكتبة الرياضيات', 'Maths library (M): number, algebra, geometry, statistics, classroom tools': 'مكتبة الرياضيات (M): الأعداد، الجبر، الهندسة، الإحصاء، أدوات الفصل',
  'Close the library (M)': 'إغلاق المكتبة (M)', 'Search the library': 'البحث في المكتبة', 'Search: reflect, pie chart, nets, nth term…': 'بحث: انعكاس، قطاعات دائرية، شبكات، الحد النوني…',
  'Games': 'ألعاب', 'Games for lesson breaks (grades 1–5)': 'ألعاب لفواصل الحصة (الصفوف 1–5)',
  'Calculator': 'الآلة الحاسبة', 'Calculator (K): show or hide the SC-12 scientific calculator': 'الآلة الحاسبة (K): إظهار أو إخفاء الحاسبة العلمية SC-12',
  'SC-12 Calculator': 'الحاسبة SC-12', 'Hide the calculator': 'إخفاء الآلة الحاسبة', 'Fit the calculator to the panel': 'ملاءمة الحاسبة للوحة',
  'Insert': 'إدراج', 'Insert a PDF, picture, date or a pasted picture': 'إدراج ملف PDF أو صورة أو تاريخ أو صورة ملصقة',
  'PDF or picture from your computer': 'ملف PDF أو صورة من جهازك', 'Paste a picture': 'لصق صورة', "Today's date and time": 'تاريخ اليوم والوقت',
  'Colour': 'اللون', 'Colour and thickness': 'اللون والسُّمك', 'Colours': 'الألوان', 'Recent colours': 'الألوان الأخيرة', 'Recent': 'الأخيرة',
  'More colours': 'ألوان أخرى', 'More colours…': 'ألوان أخرى…', 'Thickness': 'السُّمك', 'Thicker': 'أسمك', 'Thinner': 'أرفع', 'Eyedropper': 'أداة التقاط اللون',
  'Delete pen': 'حذف القلم', 'Any colour': 'أي لون',
  'Paper': 'الورقة', 'Background colour and lines': 'لون الخلفية والخطوط', 'Background colour': 'لون الخلفية', 'Lines': 'الخطوط',
  'New pages will use this paper.': 'الصفحات الجديدة ستستخدم هذه الورقة.', 'Use for new sections too': 'استخدمها للأقسام الجديدة أيضًا',
  'Settings': 'الإعدادات',
  'No lines': 'بدون خطوط', 'Narrow ruled': 'سطور ضيقة', 'College ruled': 'سطور متوسطة', 'Wide ruled': 'سطور واسعة', '5 mm grid': 'مربعات 5 مم', '1 cm grid': 'مربعات 1 سم',
  'Dots': 'نقاط', 'Isometric lines': 'خطوط متساوية القياس', 'Isometric dots': 'نقاط متساوية القياس', 'Line colour': 'لون الخطوط', 'Any line colour': 'أي لون للخطوط',
  'Auto': 'تلقائي', 'Automatic line colour': 'لون خطوط تلقائي', 'Chalkboard': 'سبورة طباشير', 'Dark': 'داكن',
  'White': 'أبيض', 'Yellow': 'أصفر', 'Blue': 'أزرق', 'Light blue': 'أزرق فاتح', 'Teal': 'أزرق مخضر', 'Green': 'أخضر', 'Orange': 'برتقالي', 'Red': 'أحمر',
  'Magenta': 'أرجواني', 'Pink': 'وردي', 'Purple': 'بنفسجي', 'Brown': 'بني', 'Grey': 'رمادي', 'Black': 'أسود',
  'Rectangle': 'مستطيل', 'Ellipse / circle': 'قطع ناقص / دائرة', 'Triangle': 'مثلث', 'Right triangle': 'مثلث قائم الزاوية', 'Arrow': 'سهم', 'Straight line': 'خط مستقيم',
  'Diamond': 'معين', 'Pentagon': 'خماسي', 'Hexagon': 'سداسي', 'Star': 'نجمة', 'Heart': 'قلب', 'Outline': 'حدود فقط', 'Filled': 'مملوء', 'Shape fill': 'تعبئة الشكل',
  'Construct and measure': 'الإنشاء والقياس',
  // keyboard list in Settings
  'select ·': 'تحديد ·', 'pan ·': 'تحريك ·', 'pen ·': 'قلم ·', 'eraser': 'ممحاة', 'segment ·': 'قطعة مستقيمة ·', 'circle ·': 'دائرة ·', 'text ·': 'نص ·',
  'shapes ·': 'أشكال ·', 'construct': 'إنشاء', 'pens · pen buttons: erase and lasso-select': 'الأقلام · أزرار القلم: المسح والتحديد الحر',
  'undo ·': 'تراجع ·', 'redo': 'إعادة', 'copy, paste ·': 'نسخ، لصق ·', 'duplicate': 'تكرار', 'select all ·': 'تحديد الكل ·', 'remove': 'إزالة',
  'insert file ·': 'إدراج ملف ·', 'new section': 'قسم جديد', 'change section': 'تغيير القسم', '+ drag to pan · scroll or pinch to zoom': '+ اسحب للتحريك · مرّر أو اقرص للتكبير',
  'Hold': 'اضغط', 'for 15° steps and perfect squares and circles': 'لخطوات 15° ومربعات ودوائر تامة',
  // construction group
  'Point': 'نقطة', 'Point (labelled A, B, C…)': 'نقطة (مسماة A، B، C…)', 'Segment': 'قطعة مستقيمة', 'Line segment (L)': 'قطعة مستقيمة (L)',
  'Circle': 'دائرة', 'Circle (C)': 'دائرة (C)', 'Shapes': 'الأشكال', 'Shapes (click again to choose)': 'الأشكال (انقر مرة أخرى للاختيار)',
  'Construct': 'إنشاء', 'Construct (G): lines, bisectors, parallels, measuring angles and lengths…': 'إنشاء (G): مستقيمات، منصفات، متوازيات، قياس الزوايا والأطوال…',
  'Ruler': 'المسطرة', 'Compass': 'الفرجار', 'Protractor': 'المنقلة', 'Set square': 'المثلث القائم',
  'Set square (double-click it to switch 45° / 30°–60°)': 'المثلث القائم (انقر نقرًا مزدوجًا للتبديل بين 45° و 30°–60°)',
  'Line through two points': 'مستقيم يمر بنقطتين', 'Ray': 'شعاع', 'Midpoint': 'نقطة المنتصف', 'Perpendicular bisector': 'المنصف العمودي',
  'Perpendicular line': 'مستقيم عمودي', 'Parallel line': 'مستقيم موازٍ', 'Angle bisector': 'منصف الزاوية', 'Measure an angle': 'قياس زاوية',
  'Measure a length': 'قياس طول', 'Area and perimeter': 'المساحة والمحيط', 'Intersection points': 'نقاط التقاطع',
  'Circle through three points': 'دائرة تمر بثلاث نقاط', 'Parallel marks': 'علامات التوازي', 'Polygon': 'مضلع', 'Regular polygon': 'مضلع منتظم',
  'Regular polygon:': 'مضلع منتظم:', 'Equal-length marks': 'علامات تساوي الأطوال',
  'Click two points (or click empty space to make points).': 'انقر على نقطتين (أو انقر في مكان فارغ لإنشاء نقاط).',
  'Click the starting point, then a point the ray passes through.': 'انقر على نقطة البداية، ثم على نقطة يمر بها الشعاع.',
  'Click a segment, or click two points.': 'انقر على قطعة مستقيمة، أو انقر على نقطتين.',
  'Click a line or segment, then the point it must pass through.': 'انقر على مستقيم أو قطعة مستقيمة، ثم على النقطة التي يجب أن يمر بها.',
  'Click three points: a point on one arm, the vertex, a point on the other arm.': 'انقر على ثلاث نقاط: نقطة على أحد الضلعين، ثم الرأس، ثم نقطة على الضلع الآخر.',
  'Click a polygon, shape or circle.': 'انقر على مضلع أو شكل أو دائرة.', 'Click two lines, segments or circles.': 'انقر على مستقيمين أو قطعتين أو دائرتين.',
  'Click three points.': 'انقر على ثلاث نقاط.',
  'Click a segment or line to add arrows. Click again for 2 or 3; a fourth click removes them.': 'انقر على قطعة أو مستقيم لإضافة أسهم. انقر مرة أخرى لسهمين أو ثلاثة؛ النقرة الرابعة تزيلها.',
  'Tap the corners one by one. Tap the first corner again to close the shape.': 'انقر على الرؤوس واحدًا تلو الآخر. انقر على الرأس الأول مرة أخرى لإغلاق الشكل.',
  'Tap the corners one by one: 3 corners make a triangle, 4 a square, 5 a pentagon. Tap the first corner again to finish. The first two corners give the side length.': 'انقر على الرؤوس واحدًا تلو الآخر: 3 رؤوس تعطي مثلثًا، و4 مربعًا، و5 خماسيًا. انقر على الرأس الأول مرة أخرى للإنهاء. أول رأسين يحددان طول الضلع.',
  'Click a segment to add a tick. Click again for 2 or 3; a fourth click removes them.': 'انقر على قطعة لإضافة علامة. انقر مرة أخرى لعلامتين أو ثلاث؛ النقرة الرابعة تزيلها.',
  'Click a line, segment or circle.': 'انقر على مستقيم أو قطعة أو دائرة.', 'Click on a segment or a line.': 'انقر على قطعة مستقيمة أو مستقيم.',
  'Click a polygon, rectangle, triangle, other shape or circle.': 'انقر على مضلع أو مستطيل أو مثلث أو شكل آخر أو دائرة.',
  'Click existing points (they snap), or click empty space to make a new labelled point. Esc cancels.': 'انقر على نقاط موجودة (تلتصق بها)، أو انقر في مكان فارغ لإنشاء نقطة مسماة جديدة. Esc للإلغاء.',
  'Now click a line or segment.': 'الآن انقر على مستقيم أو قطعة مستقيمة.', 'Now click the point the line must pass through.': 'الآن انقر على النقطة التي يجب أن يمر بها المستقيم.',
  'Now click the second line, segment or circle.': 'الآن انقر على المستقيم أو القطعة أو الدائرة الثانية.', 'Pick two different points.': 'اختر نقطتين مختلفتين.',
  'No line there: draw one first, then tap it.': 'لا يوجد مستقيم هنا: ارسم واحدًا أولًا، ثم انقر عليه.', 'That intersection is already marked.': 'نقطة التقاطع هذه محددة بالفعل.',
  'Those two do not cross.': 'هذان لا يتقاطعان.', 'Those three points are on one line, so no circle passes through them.': 'هذه النقاط الثلاث على مستقيم واحد، لذلك لا تمر بها دائرة.',
  'Open the compass first: drag its pencil tip.': 'افتح الفرجار أولًا: اسحب طرف القلم.', 'Select your shape first.': 'حدد الشكل أولًا.',
  'Compass radius': 'نصف قطر الفرجار', 'Compass opened to': 'فتحة الفرجار',
  // tool tips
  'Laser pointer: point at things with a red dot. Its trail fades away and nothing is kept.': 'مؤشر الليزر: أشر إلى الأشياء بنقطة حمراء. أثره يختفي ولا يُحفظ شيء.',
  'Laser pointer: its trail fades after a few seconds. Click again for its colour.': 'مؤشر الليزر: أثره يختفي بعد ثوانٍ. انقر مرة أخرى لاختيار لونه.',
  'Draw freely. Start just outside a ruler or set-square edge to draw a straight line along it.': 'ارسم بحرية. ابدأ بجوار حافة المسطرة أو المثلث القائم لترسم خطًا مستقيمًا بمحاذاتها.',
  'Highlighter: flat see-through strokes. Hold still at the end to make it straight. Click it again for colour.': 'قلم التحديد: خطوط شفافة. توقف قليلًا في النهاية ليصبح الخط مستقيمًا. انقر عليه مرة أخرى لاختيار اللون.',
  'Highlighter. Click again for colour and thickness. Hold still at the end of a stroke to straighten it.': 'قلم التحديد. انقر مرة أخرى للون والسُّمك. توقف قليلًا في نهاية الخط ليصبح مستقيمًا.',
  'Drag to draw a segment. Ends snap to points and crossings; hold Shift for 15° steps.': 'اسحب لرسم قطعة مستقيمة. الأطراف تلتصق بالنقاط والتقاطعات؛ اضغط Shift لخطوات 15°.',
  'Drag from the centre outwards.': 'اسحب من المركز إلى الخارج.', 'Drag to draw the shape. Shift makes squares and circles.': 'اسحب لرسم الشكل. Shift يرسم مربعات ودوائر.',
  'Click to place a labelled point. Near the protractor scale it lands exactly on a degree mark.': 'انقر لوضع نقطة مسماة. بالقرب من تدريج المنقلة تقع تمامًا على علامة الدرجة.',
  'Click to type. Click an existing text box to edit it. Ctrl+Enter or clicking away finishes.': 'انقر للكتابة. انقر على مربع نص موجود لتعديله. Ctrl+Enter أو النقر خارجه للإنهاء.',
  'Point eraser: rub over ink to wipe away just that part.': 'الممحاة الجزئية: امسح فوق الحبر لإزالة ذلك الجزء فقط.', 'Stroke eraser: touch a stroke to remove all of it.': 'ممحاة الخط: المس خطًا لإزالته كله.',
  'Click the eraser again to switch or change its size.': 'انقر على الممحاة مرة أخرى للتبديل أو لتغيير حجمها.',
  'Point eraser: rub over ink to wipe away just that part. Click the eraser again to switch or change its size.': 'الممحاة الجزئية: امسح فوق الحبر لإزالة ذلك الجزء فقط. انقر على الممحاة مرة أخرى للتبديل أو لتغيير حجمها.',
  'Stroke eraser: touch a stroke to remove all of it. Click the eraser again to switch or change its size.': 'ممحاة الخط: المس خطًا لإزالته كله. انقر على الممحاة مرة أخرى للتبديل أو لتغيير حجمها.',
  'Click to select, or drag a box around several things. Drag a corner to resize.': 'انقر للتحديد، أو اسحب مربعًا حول عدة أشياء. اسحب زاوية لتغيير الحجم.',
  'Drag to move around the page. Scroll or pinch to zoom.': 'اسحب للتنقل في الصفحة. مرّر أو اقرص للتكبير.',
  'Drag the ruler to move it, turn it with a round knob. Draw along its edge with the pen or Segment tool.': 'اسحب المسطرة لتحريكها، وأدرها بالمقبض الدائري. ارسم على حافتها بالقلم أو بأداة القطعة المستقيمة.',
  'Put the needle on a point. Drag the orange grip to move it, the green grip to turn it without drawing. Pull the blue tab to open or close it (tap it for the compass settings: type a radius, show or hide the radius and the centre), then turn the ridged handle at the top to draw.': 'ضع السن على نقطة. اسحب المقبض البرتقالي للتحريك، والأخضر للتدوير دون رسم. اسحب اللسان الأزرق لفتحه أو غلقه (انقر عليه لإعدادات الفرجار: كتابة نصف القطر، وإظهار نصف القطر والمركز أو إخفاؤهما)، ثم أدر المقبض العلوي للرسم.',
  'Drag to move, turn with the knob. With the Point tool, click near the scale to mark an exact angle.': 'اسحب للتحريك، وأدر بالمقبض. باستخدام أداة النقطة، انقر قرب التدريج لتحديد زاوية دقيقة.',
  'Drag to move, turn with the centre knob, draw along any edge. Double-click it to switch 45° / 30°–60°.': 'اسحب للتحريك، وأدر بالمقبض الأوسط، وارسم على أي حافة. انقر نقرًا مزدوجًا للتبديل بين 45° و 30°–60°.',
  'Tip: Insert brings in a PDF or picture to write on. Drag the instruments to move them, turn them with their round knobs.': 'نصيحة: «إدراج» يضيف ملف PDF أو صورة للكتابة عليها. اسحب الأدوات لتحريكها، وأدرها بمقابضها الدائرية.',
  // bottom bar
  'More': 'المزيد', 'Less': 'أقل','Undo, sections, zoom and export': 'تراجع، أقسام، تكبير وتصدير', 'Page, history and export': 'الصفحة والسجل والتصدير',
  'Undo': 'تراجع', 'Undo (Ctrl+Z)': 'تراجع (Ctrl+Z)', 'Redo': 'إعادة', 'Redo (Ctrl+Y)': 'إعادة (Ctrl+Y)',
  'Previous section': 'القسم السابق', 'Previous section (Page Up)': 'القسم السابق (Page Up)', 'Next section': 'القسم التالي', 'Next section (Page Down)': 'القسم التالي (Page Down)',
  'Section name': 'اسم القسم', '+ Section': '+ قسم', 'Add a new section': 'إضافة قسم جديد',
  'Zoom out': 'تصغير', 'Zoom in': 'تكبير', 'Zoom to 100%': 'تكبير إلى 100%', 'Fit': 'ملاءمة', 'Fit everything on the page into view': 'إظهار كل ما في الصفحة',
  'Export': 'تصدير', 'Export pictures, PDFs and backup files': 'تصدير الصور وملفات PDF والنسخ الاحتياطية', 'Export as PDF': 'تصدير كملف PDF',
  'This section as a picture (PNG)': 'هذا القسم كصورة (PNG)', 'This section as a PDF': 'هذا القسم كملف PDF', 'Whole notebook as a PDF': 'الدفتر كله كملف PDF',
  'Backup of the whole notebook': 'نسخة احتياطية من الدفتر كله', 'Picture of the page': 'صورة الصفحة', 'Copy picture': 'نسخ الصورة', 'Download': 'تنزيل',
  'Right-click the picture and choose “Save image as…”, or use a button below.': 'انقر بزر الفأرة الأيمن على الصورة واختر «حفظ الصورة باسم…»، أو استخدم زرًا بالأسفل.',
  'Replay': 'إعادة العرض', 'Replay this section step by step (R)': 'إعادة عرض هذا القسم خطوة بخطوة (R)', 'Replay position': 'موضع العرض', 'Replay speed': 'سرعة العرض',
  'Back to the start': 'العودة إلى البداية', 'Previous step': 'الخطوة السابقة', 'Previous step (←)': 'الخطوة السابقة (←)', 'Next step': 'الخطوة التالية', 'Next step (→)': 'الخطوة التالية (→)',
  'Play (Space)': 'تشغيل (مسافة)', 'Pause (Space)': 'إيقاف مؤقت (مسافة)', 'Play again (Space)': 'تشغيل مرة أخرى (مسافة)',
  'Close the replay': 'إغلاق العرض', 'Close the replay (Esc)': 'إغلاق العرض (Esc)', ' Close': ' إغلاق', 'Speed': 'السرعة',
  'Replay is playing. Close it to keep working.': 'العرض يعمل. أغلقه لمتابعة العمل.', 'Nothing to replay on this section yet.': 'لا يوجد شيء لإعادة عرضه في هذا القسم بعد.',
  // notebook panel
  'Notebook': 'الدفتر', 'Notebooks': 'الدفاتر', 'Notebook name': 'اسم الدفتر', 'Show the notebook': 'إظهار الدفتر', 'Show the notebook (sections and pages)': 'إظهار الدفتر (الأقسام والصفحات)',
  'Hide the notebook panel': 'إخفاء لوحة الدفتر', 'Search all notebooks': 'البحث في كل الدفاتر', 'SECTIONS': 'الأقسام', 'New section': 'قسم جديد', 'New section (Ctrl+N)': 'قسم جديد (Ctrl+N)',
  'Add sections from a notebook file': 'إضافة أقسام من ملف دفتر', 'Save the whole notebook as one backup file': 'حفظ الدفتر كله في ملف احتياطي واحد',
  'Switch or add notebooks': 'تبديل الدفاتر أو إضافة دفتر', 'Recently opened': 'المفتوحة مؤخرًا', 'My drawings': 'رسوماتي', 'Section options': 'خيارات القسم',
  'Rename': 'إعادة تسمية', 'Move up': 'نقل لأعلى', 'Move down': 'نقل لأسفل', 'Delete section…': 'حذف القسم…', 'Delete this notebook…': 'حذف هذا الدفتر…',
  'Move to another notebook…': 'نقل إلى دفتر آخر…', 'Nothing matches.': 'لا توجد نتائج.', 'A notebook needs at least one section.': 'يحتاج الدفتر إلى قسم واحد على الأقل.',
  'You need at least one notebook.': 'تحتاج إلى دفتر واحد على الأقل.', 'Make another notebook first (the notebook button at the top).': 'أنشئ دفترًا آخر أولًا (زر الدفتر في الأعلى).',
  'Could not read that notebook file.': 'تعذرت قراءة ملف الدفتر هذا.', 'That file is not a Construction Board notebook.': 'هذا الملف ليس دفترًا من Construction Board.',
  // selection bar and right-click
  'Selection': 'التحديد', 'Edit': 'تعديل', 'Change its settings in the library': 'تغيير إعداداته في المكتبة', 'Fold net': 'طي الشبكة',
  'Fold the selected shapes into a solid, or unfold it': 'اطوِ الأشكال المحددة إلى مجسم، أو افردها', 'Duplicate': 'تكرار', 'Duplicate (Ctrl+D)': 'تكرار (Ctrl+D)',
  'Recolour': 'تغيير اللون', 'Choose a colour for the selection': 'اختر لونًا للتحديد', 'To front': 'إلى الأمام', 'Bring to front': 'إحضار إلى الأمام',
  'To back': 'إلى الخلف', 'Send behind everything': 'إرسال خلف كل شيء', 'Delete': 'حذف', 'Delete (Delete key)': 'حذف (مفتاح Delete)',
  'Set as background': 'تعيين كخلفية', 'Set as background (fixed)': 'تعيين كخلفية (ثابتة)', 'Make movable (remove from background)': 'جعلها قابلة للتحريك (إزالة من الخلفية)',
  'Make backgrounds movable': 'جعل الخلفيات قابلة للتحريك', 'Fix it in place behind your writing': 'تثبيتها خلف كتابتك',
  'Set as background: it stays fixed and you can write over it. Right-click it to make it movable again.': 'تعيين كخلفية: تبقى ثابتة ويمكنك الكتابة فوقها. انقر عليها بالزر الأيمن لجعلها قابلة للتحريك مرة أخرى.',
  'Set as background: it stays fixed and you can write over it. To move it again: Insert → Worksheets in this section.': 'تعيين كخلفية: تبقى ثابتة ويمكنك الكتابة فوقها. لتحريكها مرة أخرى: إدراج ← أوراق العمل في هذا القسم.',
  'Share': 'مشاركة', 'Share this section with students (view-only link)': 'شارك هذا القسم مع الطلاب (رابط للمشاهدة فقط)', 'Share with students': 'المشاركة مع الطلاب',
  'Students open this link on a phone or computer, with no account. They see this section and can replay it step by step. They cannot change it.': 'يفتح الطلاب هذا الرابط على الهاتف أو الكمبيوتر بدون حساب. يرون هذا القسم ويمكنهم إعادة عرضه خطوة بخطوة، ولا يمكنهم تغييره.',
  'Copy link': 'نسخ الرابط', 'Send on WhatsApp': 'إرسال عبر واتساب', 'Update the shared copy': 'تحديث النسخة المشتركة', 'Stop sharing': 'إيقاف المشاركة', 'Link for students': 'رابط للطلاب',
  'Making the link…': 'جارٍ إنشاء الرابط…', 'Updating the shared copy…': 'جارٍ تحديث النسخة المشتركة…', 'Already shared. Press “Update the shared copy” to send your latest changes.': 'تمت المشاركة من قبل. اضغط «تحديث النسخة المشتركة» لإرسال آخر تغييراتك.',
  'Link copied. Paste it in WhatsApp, Google Classroom or an email.': 'تم نسخ الرابط. الصقه في واتساب أو Google Classroom أو بريد إلكتروني.',
  'The link will stop working for students. Your board stays as it is.': 'سيتوقف الرابط عن العمل لدى الطلاب. تبقى سبورتك كما هي.', 'Sharing stopped. The old link no longer opens.': 'تم إيقاف المشاركة. الرابط القديم لم يعد يعمل.',
  'Could not stop sharing. Please try again.': 'تعذّر إيقاف المشاركة. حاول مرة أخرى.', 'Could not share. Please try again.': 'تعذّرت المشاركة. حاول مرة أخرى.', 'Sharing needs online saving.': 'تحتاج المشاركة إلى الحفظ عبر الإنترنت.',
  'To share a board, sign in to your account first, with the button at the bottom right.': 'لمشاركة سبورة، سجّل الدخول إلى حسابك أولًا من الزر أسفل اليمين.',
  'To share a board, sign in or create a free account first, with the button at the bottom right.': 'لمشاركة سبورة، سجّل الدخول أو أنشئ حسابًا مجانيًا أولًا من الزر أسفل اليمين.',
  'Sign in to your account to share a board.': 'سجّل الدخول إلى حسابك لمشاركة سبورة.', 'You are offline. Connect to the internet to share.': 'أنت غير متصل. اتصل بالإنترنت للمشاركة.',
  'Sharing is not switched on in Supabase yet (run supabase-shares.sql).': 'المشاركة غير مفعّلة في Supabase بعد (شغّل supabase-shares.sql).',
  'View only': 'للمشاهدة فقط', 'Shared board': 'سبورة مشتركة', 'Replay step by step': 'إعادة العرض خطوة بخطوة', 'Fit everything into view': 'ملاءمة كل شيء للعرض', '▶ Replay': '▶ إعادة العرض',
  'This link does not open a board': 'هذا الرابط لا يفتح سبورة', 'The teacher may have stopped sharing it.': 'ربما أوقف المعلم مشاركتها.', 'Check the internet connection and open the link again.': 'تحقق من الاتصال بالإنترنت وافتح الرابط مرة أخرى.',
  'The teacher updated the board.': 'قام المعلم بتحديث السبورة.',
  'scroll the board, or nudge what is selected':'لتمرير السبورة، أو لتحريك المحدد قليلًا',
  'Insert as printout':'إدراج كصفحات مطبوعة', 'The pages go on the board, fixed in place, so you can write on them.': 'توضع الصفحات على السبورة ثابتة في مكانها، لتكتب عليها.',
  'Attach the file': 'إرفاق الملف', 'A small PDF icon on the board. Tap it to open the PDF, or show its pages later.': 'أيقونة PDF صغيرة على السبورة. اضغط عليها لفتح الملف، أو اعرض صفحاته لاحقًا.',
  'Insert': 'إدراج', 'Insert a PDF': 'إدراج ملف PDF', 'Worksheets in this section': 'أوراق العمل في هذا القسم', 'Worksheets in this section…': 'أوراق العمل في هذا القسم…',
  'PDFs and pictures you inserted. Fixed ones stay behind your writing; make one movable to move, resize or bring it forward.': 'ملفات PDF والصور التي أدرجتها. الثابتة تبقى خلف كتابتك؛ اجعلها قابلة للتحريك لتحريكها أو تغيير حجمها أو إحضارها إلى الأمام.',
  'Show': 'عرض', 'Make movable': 'جعلها قابلة للتحريك', 'Fix in place': 'تثبيت في مكانها', 'Open PDF': 'فتح PDF', 'Show pages': 'عرض الصفحات', 'Whole worksheet': 'ورقة العمل كاملة',
  'Open the attached PDF': 'فتح ملف PDF المرفق', "Put the PDF's pages on the board as a printout": 'وضع صفحات PDF على السبورة كصفحات مطبوعة', 'Select every page of this worksheet': 'تحديد كل صفحات ورقة العمل هذه',
  'Make the whole worksheet movable': 'جعل ورقة العمل كاملة قابلة للتحريك', 'Attached PDF': 'ملف PDF مرفق', 'Attached PDF · select it to open': 'ملف PDF مرفق · حدده لفتحه', 'Picture': 'صورة',
  'PDF attached. Select it and press Open PDF to read it, or Show pages to put it on the board.': 'تم إرفاق PDF. حدده واضغط «فتح PDF» لقراءته، أو «عرض الصفحات» لوضعه على السبورة.',
  'There are no PDFs or pictures in this section yet. Use Insert → PDF or picture.': 'لا توجد ملفات PDF أو صور في هذا القسم بعد. استخدم إدراج ← PDF أو صورة.',
  'This PDF is still downloading. Try again in a moment.': 'ما زال ملف PDF قيد التنزيل. حاول بعد قليل.', 'Could not show the pages of this PDF.': 'تعذّر عرض صفحات ملف PDF هذا.',
  'That PDF is larger than 25 MB, too big to attach. Insert it as a printout instead.': 'ملف PDF أكبر من 25 ميغابايت، وهو كبير جدًا للإرفاق. أدرجه كصفحات مطبوعة بدلًا من ذلك.',
  'Backgrounds in this section can now be selected and moved.':'يمكن الآن تحديد خلفيات هذا القسم وتحريكها.',
  'Picture inserted. Drag to move it, drag a corner to resize. To fix it in place, choose “Set as background” above it.': 'تم إدراج الصورة. اسحب لتحريكها، واسحب زاوية لتغيير حجمها. لتثبيتها، اختر «تعيين كخلفية» فوقها.',
  'Copied': 'تم النسخ', 'Copy not allowed here': 'النسخ غير مسموح هنا', 'It is already on the board.': 'إنه موجود على السبورة بالفعل.',
  'Press Ctrl+V on the board to paste a picture.': 'اضغط Ctrl+V على السبورة للصق صورة.',
  'There is no picture on the clipboard. Copy one first, or press Ctrl+V on the board.': 'لا توجد صورة في الحافظة. انسخ صورة أولًا، أو اضغط Ctrl+V على السبورة.',
  'Drop a PDF or picture to insert it': 'أفلت ملف PDF أو صورة لإدراجه', 'Only the first 80 pages were imported.': 'تم استيراد أول 80 صفحة فقط.',
  'Word or PowerPoint files: in Word choose File → Save As → PDF, then insert the PDF. A PDF goes into this section page under page, set as a fixed background. You can also drag files onto the board.': 'ملفات Word أو PowerPoint: في Word اختر ملف ← حفظ باسم ← PDF، ثم أدرج ملف PDF. يُضاف ملف PDF إلى هذا القسم صفحة تحت صفحة كخلفية ثابتة. يمكنك أيضًا سحب الملفات إلى السبورة.',
  'Could not make the PDF.': 'تعذر إنشاء ملف PDF.', 'Saving files is not available here.': 'حفظ الملفات غير متاح هنا.', 'Working…': 'جارٍ العمل…',
  'Lesson cards are fixed so dragging scrolls the page. Click to let the cards be selected and moved.': 'بطاقات الدرس ثابتة، لذلك السحب يحرك الصفحة. انقر للسماح بتحديد البطاقات وتحريكها.',
  // settings
  'Hold to make a shape (ink to shape)': 'التوقف لتحويل الرسم إلى شكل', 'Draw a line, circle, triangle, rectangle or polygon by hand, keep the pen still at the end, and it becomes a neat shape.': 'ارسم خطًا أو دائرة أو مثلثًا أو مستطيلًا أو مضلعًا بيدك، وأبقِ القلم ثابتًا في النهاية، فيصبح شكلًا مرتبًا.',
  'How long to hold': 'مدة التوقف', 'Time the pen must stay still before the shape appears.': 'المدة التي يبقى فيها القلم ثابتًا قبل ظهور الشكل.',
  'Half a second': 'نصف ثانية', '1 second': 'ثانية واحدة', '2 seconds': 'ثانيتان', '3 seconds': '3 ثوانٍ',
  'Stroke eraser removes a whole stroke; point eraser wipes only the part you rub over.': 'ممحاة الخط تزيل الخط كله؛ والممحاة الجزئية تمسح فقط الجزء الذي تمر عليه.',
  'Snap to points and crossings': 'الالتصاق بالنقاط والتقاطعات', 'Segment ends, circle centres and the compass jump onto nearby points.': 'أطراف القطع ومراكز الدوائر والفرجار تقفز إلى النقاط القريبة.',
  'Show lengths': 'إظهار الأطوال', 'Labels in cm on segments and sides.': 'تسميات بالسنتيمتر على القطع والأضلاع.',
  'Show the radius': 'إظهار نصف القطر', 'The label “r … cm” on circles, arcs and the compass.': 'التسمية “r … cm” على الدوائر والأقواس والفرجار.',
  'Show the centre': 'إظهار المركز', 'The cross and letter at the centre of circles and arcs.': 'العلامة والحرف عند مركز الدوائر والأقواس.',
  'Pen writes, fingers move and zoom': 'القلم يكتب، والأصابع تحرك وتكبّر',
  'Like OneNote: a stylus draws, one finger pans, two fingers pinch to zoom. Fingers move instruments; two fingers turn them. Your palm is ignored while the pen writes.': 'مثل OneNote: القلم الرقمي يرسم، وإصبع واحد يحرك الصفحة، وإصبعان للتكبير. الأصابع تحرك الأدوات؛ وإصبعان يديرانها. تُتجاهل راحة يدك أثناء الكتابة بالقلم.',
  'Pen pressure': 'ضغط القلم', 'Press harder with a stylus for a thicker line.': 'اضغط أكثر بالقلم الرقمي لخط أسمك.',
  'Show section name and date': 'إظهار اسم القسم والتاريخ', 'Printed at the top of the board and in exports.': 'يُطبع أعلى السبورة وفي الملفات المصدّرة.',
  'Label new points automatically': 'تسمية النقاط الجديدة تلقائيًا', 'A, B, C … in order.': 'A، B، C … بالترتيب.',
  'Show tips': 'إظهار النصائح', 'Short help when you choose a tool.': 'مساعدة قصيرة عند اختيار أداة.',
  'PDF import quality': 'جودة استيراد PDF', 'Higher looks sharper but uses more space.': 'الأعلى أوضح لكنه يستهلك مساحة أكبر.', 'Standard': 'عادية', 'High': 'عالية', 'Very high': 'عالية جدًا',
  'Put instruments back in view': 'إعادة الأدوات إلى مجال الرؤية', 'Remove backgrounds in this section': 'إزالة الخلفيات في هذا القسم', 'Delete the whole notebook…': 'حذف الدفتر كله…',
  'Keyboard': 'لوحة المفاتيح', 'Done': 'تم', 'Are you sure?': 'هل أنت متأكد؟', 'Cancel': 'إلغاء', 'Confirm': 'تأكيد', 'Close': 'إغلاق', 'Close (Esc)': 'إغلاق (Esc)',
  'Save': 'حفظ', 'Saved': 'تم الحفظ', 'Open file': 'فتح ملف', 'Save file': 'حفظ الملف', 'Reset': 'إعادة ضبط', 'Back': 'رجوع', 'Start': 'ابدأ', 'Play': 'تشغيل',
  'Search lessons': 'البحث في الدروس', 'Search lessons: fractions, 6Nf.05, angles, time zones…': 'ابحث في الدروس: كسور، 6Nf.05، زوايا، مناطق زمنية…',
  'Nothing found. Try another word, such as “angle”, “graph” or “dice”.': 'لا توجد نتائج. جرّب كلمة أخرى مثل «angle» أو «graph» أو «dice».',
  'Grade': 'الصف', 'Practice': 'تدريب', 'Worksheet': 'ورقة عمل', 'Mock Paper': 'امتحان تجريبي', 'Checkpoint practice': 'تدريب Checkpoint',
  'Make an A4 worksheet with an answer key': 'إنشاء ورقة عمل A4 مع نموذج إجابة', 'Make a Checkpoint-style practice paper for this objective, with a mark scheme': 'إنشاء ورقة تدريب بأسلوب Checkpoint لهذا الهدف، مع نموذج تصحيح',
  'Could not make the worksheet:': 'تعذر إنشاء ورقة العمل:', 'Could not make the mock paper:': 'تعذر إنشاء الامتحان التجريبي:', 'Could not make the Checkpoint practice:': 'تعذر إنشاء تدريب Checkpoint:',
  'Ready-made lessons for the Cambridge Primary objectives · each opens on a new page': 'دروس جاهزة لأهداف منهج Cambridge Primary · كل درس يُفتح في صفحة جديدة',
  'Checkpoint mock papers:': 'امتحانات Checkpoint التجريبية:', '📝 Paper 1 · non-calculator': '📝 الورقة 1 · بدون آلة حاسبة', '🧮 Paper 2 · calculator': '🧮 الورقة 2 · بالآلة الحاسبة',
  'A full grade-6 practice paper, no calculator': 'ورقة تدريب كاملة للصف السادس، بدون آلة حاسبة', 'A full grade-6 practice paper, calculator allowed': 'ورقة تدريب كاملة للصف السادس، مسموح بالآلة الحاسبة',
  'Add to favourites': 'إضافة إلى المفضلة', '✕ Close': '✕ إغلاق', '🔊 Sound on': '🔊 الصوت مفعّل', '🔇 Sound off': '🔇 الصوت متوقف', '🎮 Games': '🎮 ألعاب',
  'Lesson card': 'بطاقة الدرس', 'Next card (→, Page Down)': 'البطاقة التالية (→، Page Down)', 'Previous card (←, Page Up)': 'البطاقة السابقة (←، Page Up)',
  'Hold to make a shape': 'التوقف لتحويل الرسم إلى شكل', 'Drawing board': 'لوحة الرسم', 'Tools': 'الأدوات',
  // account and online saving (sync.js)
  'Saved online': 'محفوظ على الإنترنت', 'Saving online…': 'جارٍ الحفظ على الإنترنت…', 'Waiting to upload': 'في انتظار الرفع', 'Offline · saved here': 'غير متصل · محفوظ هنا',
  'Not saved online': 'غير محفوظ على الإنترنت', 'This computer only': 'هذا الجهاز فقط', 'Signed out · sign in again': 'تم تسجيل الخروج · سجّل الدخول مرة أخرى', 'Online saving': 'الحفظ على الإنترنت',
  'Account': 'الحساب', 'Signed in as': 'مسجّل الدخول باسم', 'Everything is saved on this computer and in your account.': 'كل شيء محفوظ على هذا الجهاز وفي حسابك.',
  'Uploading your latest changes…': 'جارٍ رفع آخر تغييراتك…', 'Some changes are waiting to upload.': 'بعض التغييرات في انتظار الرفع.',
  'No internet. Your work is saved on this computer and will upload when you are back online.': 'لا يوجد إنترنت. عملك محفوظ على هذا الجهاز وسيُرفع عند عودة الاتصال.',
  'Save online now': 'احفظ على الإنترنت الآن', 'Sign out': 'تسجيل الخروج', 'Sign in': 'تسجيل الدخول', 'Sign in or create an account': 'سجّل الدخول أو أنشئ حسابًا',
  'You were signed out. Your work is still saved on this computer. Sign in to keep saving it online.': 'تم تسجيل خروجك. عملك ما زال محفوظًا على هذا الجهاز. سجّل الدخول لمواصلة حفظه على الإنترنت.',
  'Your notebooks are saved on this computer only. Sign in to keep them in your account and open them on any device.': 'دفاترك محفوظة على هذا الجهاز فقط. سجّل الدخول لحفظها في حسابك وفتحها من أي جهاز.',
  'Sign in to Construction Board': 'تسجيل الدخول إلى Construction Board', 'Create your teacher account': 'أنشئ حساب المعلم', 'Reset your password': 'إعادة تعيين كلمة المرور',
  'We will email you a link to choose a new password.': 'سنرسل لك رابطًا بالبريد الإلكتروني لاختيار كلمة مرور جديدة.',
  'Your notebooks save on this device and in your account, so you can teach offline and open your work anywhere.': 'تُحفظ دفاترك على هذا الجهاز وفي حسابك، لتتمكن من التدريس دون إنترنت وفتح عملك من أي مكان.',
  'You are offline. Signing in needs the internet the first time on each device. You can still use the board on this computer only.': 'أنت غير متصل. يحتاج تسجيل الدخول إلى الإنترنت أول مرة على كل جهاز. يمكنك استخدام السبورة على هذا الجهاز فقط.',
  'Your name': 'اسمك', 'Email': 'البريد الإلكتروني', 'Password': 'كلمة المرور', 'Password (at least 8 characters)': 'كلمة المرور (8 أحرف على الأقل)',
  'Create account': 'إنشاء الحساب', 'Send the link': 'إرسال الرابط', 'Create an account': 'إنشاء حساب', 'Forgot password?': 'نسيت كلمة المرور؟', 'Back to sign in': 'العودة لتسجيل الدخول',
  'Use on this computer only (no account)': 'استخدام على هذا الجهاز فقط (بدون حساب)',
  'Use on this computer only (no account, for 7 days)': 'استخدام على هذا الجهاز فقط (بدون حساب، لمدة 7 أيام)',
  'Use on this computer only (1 day left)': 'استخدام على هذا الجهاز فقط (بقي يوم واحد)',
  'Try again': 'حاول مرة أخرى',
  'Replay how the selected part was built, step by step (R)': 'إعادة عرض طريقة رسم الجزء المحدد خطوة بخطوة (R)', 'This cannot be replayed. Select drawings, lines or shapes first.': 'لا يمكن إعادة عرض هذا. حدّد رسومات أو خطوطًا أو أشكالًا أولًا.',
  '▶ Show the proof step by step': '▶ اعرض البرهان خطوة بخطوة', 'Next': 'التالي', 'Pause': 'إيقاف مؤقت', 'To prove': 'المطلوب إثباته',
  'This attachment is not a PDF, so it will not be opened.':'هذا المرفق ليس ملف PDF، لذلك لن يتم فتحه.',
  'Loading the lessons from your account…': 'جارٍ تحميل الدروس من حسابك…',
  'Welcome to Construction Board': 'مرحبًا بك في Construction Board',
  'Start using the board straight away, or make a free account to save your work.': 'ابدأ استخدام السبورة فورًا، أو أنشئ حسابًا مجانيًا لحفظ عملك.',
  'Continue as a guest': 'المتابعة كضيف', 'Continue as a guest instead': 'المتابعة كضيف بدلًا من ذلك',
  'No account needed. Your work stays on this computer for 7 days.': 'لا حاجة إلى حساب. يبقى عملك على هذا الجهاز لمدة 7 أيام.',
  'No account needed. Guest use ends after today.': 'لا حاجة إلى حساب. ينتهي استخدام الضيف بعد اليوم.',
  'With a free account your work is saved online, you can open it on any device, and you get the ready-made lessons.': 'مع حساب مجاني يُحفظ عملك على الإنترنت، ويمكنك فتحه من أي جهاز، وتحصل على الدروس الجاهزة.',
  'Create a free account': 'إنشاء حساب مجاني', 'Guest · this computer only': 'ضيف · هذا الجهاز فقط', 'Guest use ends after today.': 'ينتهي استخدام الضيف بعد اليوم.',
  'You are using the board as a guest. Your notebooks are saved on this computer only. With a free account they are saved online, you can open them on any device, and you get the ready-made lessons.': 'أنت تستخدم السبورة كضيف. دفاترك محفوظة على هذا الجهاز فقط. مع حساب مجاني تُحفظ على الإنترنت، ويمكنك فتحها من أي جهاز، وتحصل على الدروس الجاهزة.',
  'The 7 days of using the board as a guest are over. Please sign in or create a free account to keep using it. Your notebooks are still saved on this computer and will go into your account.': 'انتهت مدة الأيام السبعة لاستخدام السبورة كضيف. سجّل الدخول أو أنشئ حسابًا مجانيًا لمواصلة استخدامها. دفاترك ما زالت محفوظة على هذا الجهاز وستنتقل إلى حسابك.',
  'The ready-made lessons come with a free account. Your guest work on this computer moves into the account.': 'الدروس الجاهزة متاحة مع حساب مجاني. ينتقل عملك كضيف على هذا الجهاز إلى الحساب.',
  'The lessons download from your account. Connect to the internet once, and after that they work offline too.': 'يتم تحميل الدروس من حسابك. اتصل بالإنترنت مرة واحدة، وبعدها تعمل دون إنترنت أيضًا.',
  'Sign in to your account to use the ready-made lessons.': 'سجّل الدخول إلى حسابك لاستخدام الدروس الجاهزة.',
  'The lessons could not be loaded. Check the internet connection and open the board again.': 'تعذّر تحميل الدروس. تحقق من اتصال الإنترنت وافتح السبورة مرة أخرى.',
  'The board now needs an account. Please sign in or create a free account. Your notebooks are still saved on this computer and will go into your account.': 'أصبحت السبورة تحتاج إلى حساب. سجّل الدخول أو أنشئ حسابًا مجانيًا. دفاترك ما زالت محفوظة على هذا الجهاز وستنتقل إلى حسابك.',
  'Without an account, the board stops working after today.': 'بدون حساب، ستتوقف السبورة عن العمل بعد اليوم.',
  'The 7 days of using the board without an account are over. Please sign in or create a free account to keep using it. Your notebooks are still saved on this computer.': 'انتهت مدة الأيام السبعة لاستخدام السبورة بدون حساب. سجّل الدخول أو أنشئ حسابًا مجانيًا لمواصلة استخدامها. دفاترك ما زالت محفوظة على هذا الجهاز.',
  'This copy has not been checked with your account for more than 7 days, so it is paused. Connect to the internet and sign in to keep using it. Your notebooks are still saved on this computer.': 'لم يتم التحقق من هذه النسخة مع حسابك منذ أكثر من 7 أيام، لذلك توقفت مؤقتًا. اتصل بالإنترنت وسجّل الدخول لمواصلة استخدامها. دفاترك ما زالت محفوظة على هذا الجهاز.',
  'Please type a valid email address.': 'اكتب بريدًا إلكترونيًا صحيحًا من فضلك.', 'Please type your name.': 'اكتب اسمك من فضلك.',
  'Please choose a password of at least 8 characters.': 'اختر كلمة مرور من 8 أحرف على الأقل من فضلك.', 'Please type your password.': 'اكتب كلمة المرور من فضلك.',
  'You are offline. Connect to the internet to sign in.': 'أنت غير متصل. اتصل بالإنترنت لتسجيل الدخول.', 'Please wait…': 'انتظر من فضلك…',
  'If that email has an account, a reset link is on its way.': 'إذا كان لهذا البريد حساب، فرابط إعادة التعيين في الطريق.',
  'Account created. Open the link in the email we sent you, then sign in here.': 'تم إنشاء الحساب. افتح الرابط في الرسالة التي أرسلناها لك، ثم سجّل الدخول هنا.',
  'Something went wrong. Please try again.': 'حدث خطأ. حاول مرة أخرى من فضلك.',
  'That email and password do not match an account.': 'البريد الإلكتروني وكلمة المرور لا يطابقان أي حساب.', 'Please confirm your email first: open the link we sent you.': 'أكّد بريدك الإلكتروني أولًا: افتح الرابط الذي أرسلناه لك.',
  'Could not reach the server.': 'تعذر الوصول إلى الخادم.', 'Could not reach the server. Check the internet connection.': 'تعذر الوصول إلى الخادم. تحقق من الاتصال بالإنترنت.',
  'Your notebooks changed on another device': 'تغيرت دفاترك على جهاز آخر',
  'Since this computer last saved online, your account was changed somewhere else. Which version do you want to keep?': 'منذ آخر حفظ لهذا الجهاز على الإنترنت، تغيّر حسابك من مكان آخر. أي نسخة تريد الاحتفاظ بها؟',
  'Keep this computer’s version': 'الاحتفاظ بنسخة هذا الجهاز', 'Load the other device’s version': 'تحميل نسخة الجهاز الآخر',
  'Sign out (keep my work on this computer)': 'تسجيل الخروج (مع الاحتفاظ بعملي على هذا الجهاز)', 'Sign out, keep a copy on this computer': 'تسجيل الخروج مع الاحتفاظ بنسخة على هذا الجهاز',
  'Sign out and remove it from this computer': 'تسجيل الخروج وإزالته من هذا الجهاز', 'Sign out?': 'تسجيل الخروج؟',
  'Some changes have not uploaded yet (no internet). They stay on this computer, and will upload next time you sign in here.': 'بعض التغييرات لم تُرفع بعد (لا يوجد إنترنت). ستبقى على هذا الجهاز وتُرفع عند تسجيل دخولك هنا في المرة القادمة.',
  'Everything is saved in your account. On a shared computer, remove your notebooks from it so the next person cannot see them.': 'كل شيء محفوظ في حسابك. على جهاز مشترك، أزل دفاترك منه حتى لا يراها الشخص التالي.',
  'This computer has unsaved work': 'يوجد على هذا الجهاز عمل غير محفوظ',
  'Someone else signed in here before and some of their changes never uploaded. Continuing will replace that work with your notebooks.': 'سجّل شخص آخر الدخول هنا من قبل ولم تُرفع بعض تغييراته. المتابعة ستستبدل ذلك العمل بدفاترك.',
  'Continue with my account': 'المتابعة بحسابي', 'Your account already has notebooks': 'يحتوي حسابك على دفاتر بالفعل',
  'This computer also has notebooks saved on it. Which do you want to use? The other version will be replaced.': 'يوجد على هذا الجهاز دفاتر محفوظة أيضًا. أيها تريد استخدامه؟ سيتم استبدال النسخة الأخرى.',
  'This computer has changes that were not uploaded, and your account was changed somewhere else. Which version do you want to keep?': 'على هذا الجهاز تغييرات لم تُرفع، وتغيّر حسابك من مكان آخر. أي نسخة تريد الاحتفاظ بها؟',
  'Use the notebooks in my account': 'استخدام الدفاتر الموجودة في حسابي',
  // feedback
  '💬 Send feedback': '💬 إرسال ملاحظات', 'Send feedback': 'إرسال ملاحظات', 'How do you find Construction Board?': 'ما رأيك في Construction Board؟',
  '💡 Idea': '💡 فكرة', '🐞 Problem': '🐞 مشكلة', '❤️ I like': '❤️ أعجبني', 'Your message': 'رسالتك', 'Rating': 'التقييم', 'Type': 'النوع',
  'What would make the board better for you and your class?': 'ما الذي يجعل السبورة أفضل لك ولفصلك؟', 'Send': 'إرسال',
  'Please choose a rating or write a message.': 'اختر تقييمًا أو اكتب رسالة من فضلك.', 'Thank you!': 'شكرًا لك!',
  'You are offline, so your feedback is saved on this computer. It will send itself when you are back online.': 'أنت غير متصل، لذلك حُفظت ملاحظاتك على هذا الجهاز. سترسل تلقائيًا عند عودة الاتصال.',
  'Your feedback has been sent. It really helps make the board better.': 'تم إرسال ملاحظاتك. إنها تساعد حقًا في تحسين السبورة.',
  'You are not signed in, so this is sent without your name or email.': 'أنت غير مسجّل الدخول، لذلك تُرسل بدون اسمك أو بريدك.',
  // screen recorder
  'Record screen': 'تسجيل الشاشة', 'Press to record your screen': 'اضغط لتسجيل شاشتك', 'Record your screen': 'سجّل شاشتك',
  'Next, the browser asks what to record: the entire screen, one window, or this tab. The video is saved on this computer only.': 'بعد ذلك يسألك المتصفح ماذا تريد أن تسجّل: الشاشة كاملة، أو نافذة واحدة، أو هذا التبويب. يُحفظ الفيديو على هذا الجهاز فقط.',
  'Computer sound': 'صوت الكمبيوتر', 'Sound from videos and websites you play.': 'صوت الفيديوهات والمواقع التي تشغّلها.',
  'My microphone': 'الميكروفون', 'Your voice while you explain.': 'صوتك وأنت تشرح.',
  'Count down 3, 2, 1 before starting': 'عدّ تنازلي 3، 2، 1 قبل البدء', 'Gives you a moment to get ready.': 'يمنحك لحظة لتستعد.',
  '⏺ Choose what to record': '⏺ اختر ما تريد تسجيله',
  'The buttons are hidden while you record, so they never appear in the video. To pause or stop, click the bottom right corner of the board, or use the browser’s “Stop sharing” button.': 'تختفي الأزرار أثناء التسجيل فلا تظهر في الفيديو. للإيقاف المؤقت أو الإنهاء انقر الزاوية السفلى اليمنى من السبورة، أو استخدم زر «إيقاف المشاركة» في المتصفح.',
  'To stop, click here': 'للإيقاف انقر هنا', 'Pause or stop the recording': 'إيقاف التسجيل مؤقتًا أو إنهاؤه', 'Paused': 'متوقف مؤقتًا',
  '❚❚ Pause': '❚❚ إيقاف مؤقت', '▶ Resume': '▶ متابعة', '■ Stop': '■ إيقاف', 'Recording': 'التسجيل',
  'Your recording is ready': 'التسجيل جاهز', '⬇ Download': '⬇ تنزيل', '✓ Downloaded': '✓ تم التنزيل', 'Record again': 'سجّل مرة أخرى',
  'It is not saved yet. Press “Download” to keep it in your Downloads folder.': 'لم يُحفظ بعد. اضغط «تنزيل» لحفظه في مجلد التنزيلات.',
  'Recording did not start': 'لم يبدأ التسجيل', 'The recording is empty': 'التسجيل فارغ', 'Nothing was recorded. Please try again.': 'لم يُسجَّل شيء. حاول مرة أخرى من فضلك.',
  'Screen recording is not available here': 'تسجيل الشاشة غير متاح هنا',
  'Please open the board in Chrome or Edge on a computer. Phones and iPads cannot record the screen from a web page.': 'افتح السبورة في Chrome أو Edge على كمبيوتر من فضلك. لا يمكن للهواتف وأجهزة iPad تسجيل الشاشة من صفحة ويب.',
  'The microphone could not be used, so this video has no voice. Check that the browser is allowed to use the microphone.': 'تعذّر استخدام الميكروفون، لذلك لا يوجد صوتك في هذا الفيديو. تأكد أن المتصفح مسموح له باستخدام الميكروفون.',
  'There is no computer sound in this video. To include it, choose “Entire screen” or a browser tab and tick “Share audio”.': 'لا يوجد صوت الكمبيوتر في هذا الفيديو. لإضافته اختر «الشاشة بأكملها» أو تبويبًا وفعّل «مشاركة الصوت».'
};
const P = [ // text that contains numbers or names
  [/^(\d+) pages? · (fixed|movable)$/, (m) => `${m[1]} ${m[1] === '1' ? 'صفحة' : 'صفحات'} · ${m[2] === 'fixed' ? 'ثابتة' : 'قابلة للتحريك'}`],
  [/^(Attached PDF|Picture) · (fixed|movable)$/, (m) => `${m[1] === 'Picture' ? 'صورة' : 'ملف PDF مرفق'} · ${m[2] === 'fixed' ? 'ثابتة' : 'قابلة للتحريك'}`],
  [/^(\d+) pages? added as a printout, fixed so you can write on (?:them|it)\. To move or delete it: Insert → Worksheets in this section\.$/, (m) => `تمت إضافة ${m[1]} ${m[1] === '1' ? 'صفحة' : 'صفحات'} كصفحات مطبوعة ثابتة لتكتب عليها. لتحريكها أو حذفها: إدراج ← أوراق العمل في هذا القسم.`],
  [/^(\d+) pages selected: move, delete or set them as background together\.$/, (m) => `تم تحديد ${m[1]} صفحات: حرّكها أو احذفها أو عيّنها كخلفية معًا.`],
  [/^Insert “(.+)”$/, (m) => `إدراج «${m[1]}»`],
  [/^Use on this computer only \((\d+) days left\)$/, (m) => `استخدام على هذا الجهاز فقط (بقي ${m[1]} أيام)`],
  [/^Without an account, the board keeps working for (\d+) more days\.$/, (m) => `بدون حساب، ستعمل السبورة لمدة ${m[1]} أيام أخرى.`],
  [/^No account needed\. (\d+) days of guest use left on this computer\.$/, (m) => `لا حاجة إلى حساب. بقي ${m[1]} أيام لاستخدام الضيف على هذا الجهاز.`],
  [/^(\d+) days of guest use left\.$/, (m) => `بقي ${m[1]} أيام لاستخدام الضيف.`],
  [/^Stop sharing “(.+)”\?$/, (m) => `إيقاف مشاركة «${m[1]}»؟`],
  [/^Shared (.+?)\. After you change the board, press “Update the shared copy”; students see it within a few seconds\.$/, (m) => `تمت المشاركة ${m[1]}. بعد تغيير السبورة اضغط «تحديث النسخة المشتركة»؛ يراها الطلاب خلال ثوانٍ.`],
  [/^This section is too big to share \((\d+) MB; the limit is 20 MB\)\. Try a PDF with fewer pages\.$/, (m) => `هذا القسم كبير جدًا للمشاركة (${m[1]} ميغابايت؛ الحد 20). جرّب ملف PDF بصفحات أقل.`],
  [/^Delete “(.+)”\?$/, (m) => `حذف «${m[1]}»؟`],
  [/^(?:All (\d+) pages|It) will be removed from this section\. Your writing on top stays\. You can undo with Ctrl\+Z\.$/, (m) => `${m[1] ? 'ستُزال كل الصفحات (' + m[1] + ')' : 'ستُزال'} من هذا القسم. تبقى كتابتك فوقها. يمكنك التراجع بـ Ctrl+Z.`],
  [/^Regular polygon: (\d+) corners? \(.*\)\. Tap another corner, or tap the first corner to finish\.$/, (m) => `مضلع منتظم: ${m[1]} رؤوس. انقر رأسًا آخر، أو انقر الرأس الأول للإنهاء.`],
  [/^Regular polygon: (\d+) corners?\. Keep tapping corners\.$/, (m) => `مضلع منتظم: ${m[1] === '1' ? 'رأس واحد' : 'رأسان'}. تابع النقر على الرؤوس.`],
  [/^Regular polygon drawn: (\d+) equal sides \(.*\)\.$/, (m) => `تم رسم مضلع منتظم: ${m[1]} أضلاع متساوية.`],
  [/^Step (\d+) of (\d+)$/, (m) => `الخطوة ${m[1]} من ${m[2]}`],
  [/^Selected part: step (\d+) of (\d+)$/, (m) => `الجزء المحدد: الخطوة ${m[1]} من ${m[2]}`],
  [/^(\d+) sides$/, (m) => `${m[1]} أضلاع`],
  [/^Pen (\d+) \((\d+)\)\. Click again for colour and thickness\.$/, (m) => `القلم ${m[1]} (${m[2]}). انقر مرة أخرى للون والسُّمك.`],
  [/^Highlighter (\d+)\. Click again for colour and thickness\.(.*)$/, (m) => `قلم التحديد ${m[1]}. انقر مرة أخرى للون والسُّمك.` + (m[2] ? ' توقف قليلًا في نهاية الخط ليصبح مستقيمًا.' : '')],
  [/^Laser pointer (\d+)\.(.*)$/, (m) => `مؤشر الليزر ${m[1]}. أثره يختفي بعد ثوانٍ. انقر مرة أخرى لاختيار لونه.`],
  [/^(\d+) lessons?$/, (m) => `${m[1]} ${+m[1] >= 3 && +m[1] <= 10 ? 'دروس' : 'درسًا'}`],
  [/^Thickness (\d+)$/, (m) => `السُّمك ${m[1]}`],
  [/^Colour (#[0-9a-fA-F]{3,8})$/, (m) => `اللون ${m[1]}`],
  [/^(White|Yellow|Blue|Light blue|Teal|Green|Orange|Red|Magenta|Pink|Purple|Brown|Grey|Black) lines$/, (m) => `خطوط ${T[m[1]]}`],
  [/^Lessons · Stage (\d+)$/, (m) => `الدروس · المرحلة ${m[1]}`],
  [/^Grade (\d+)$/, (m) => `الصف ${m[1]}`],
  [/^You can email me about this \((.+)\)$/, (m) => `يمكنك مراسلتي بخصوص هذا (${m[1]})`],
  [/^(\d+) star(s?)$/, (m) => `${m[1]} ${m[1] === '1' ? 'نجمة' : 'نجوم'}`],
  [/^Online saving failed: (.*) Your work is still saved on this computer\.$/, (m) => `فشل الحفظ على الإنترنت: ${m[1]} عملك ما زال محفوظًا على هذا الجهاز.`]
];
function tr(s) {
  if (!s) return null;
  const lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0], core = s.trim();
  if (!core || !/[A-Za-z]/.test(core)) return null;
  let out = T[core];
  if (out == null) for (const [re, f] of P) { const m = core.match(re); if (m) { out = f(m); break; } }
  if (out == null && core.includes(': ')) { // "Tool name: how to use it"
    const i = core.indexOf(': '), a = T[core.slice(0, i)], b = T[core.slice(i + 2)];
    if (a && b) out = a + ': ' + b;
  }
  if (out == null && T[s] != null) out = T[s];
  return out == null ? null : lead + out + trail;
}
const ATTRS = ['title', 'aria-label', 'placeholder'];
const skip = el => el && el.closest && el.closest('[data-i18n-skip], script, style, textarea, #calcFrame, [contenteditable="true"]');
function doText(n) { if (skip(n.parentElement)) return; const t = tr(n.data); if (t != null && t !== n.data) n.data = t; }
function doEl(el) {
  if (skip(el)) return;
  for (const a of ATTRS) { const v = el.getAttribute(a); if (v) { const t = tr(v); if (t != null && t !== v) el.setAttribute(a, t); } }
  if (el.tagName === 'INPUT' && (el.type === 'button' || el.type === 'submit') && el.value) { const t = tr(el.value); if (t != null) el.value = t; }
}
function walk(root) {
  if (root.nodeType === 3) { doText(root); return; }
  if (root.nodeType !== 1) return;
  doEl(root);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  let n; while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doEl(n); }
}
const css = `
html[lang=ar] .pop,html[lang=ar] .modal .card,html[lang=ar] #hint,html[lang=ar] .cbs-card,html[lang=ar] #cbsMenu,html[lang=ar] #ctx,html[lang=ar] #rpStep{direction:rtl}
html[lang=ar] .pop,html[lang=ar] .modal .card,html[lang=ar] #hint,html[lang=ar] .cbs-card,html[lang=ar] #cbsMenu,html[lang=ar] #ctx{text-align:right}
html[lang=ar] .cbs-card input[type=email],html[lang=ar] .cbs-card input[type=password]{direction:ltr;text-align:left}
html[lang=ar] body,html[lang=ar] button,html[lang=ar] select,html[lang=ar] input{font-family:"Inter Tight","Segoe UI",Tahoma,"Noto Sans Arabic","Noto Naskh Arabic",system-ui,sans-serif}
html[lang=ar] #cbsMenu .cbs-btn{text-align:right}`;
function start() {
  document.documentElement.lang = 'ar';
  const st = document.createElement('style'); st.id = 'i18nCss'; st.textContent = css; document.head.appendChild(st);
  walk(document.body);
  new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'characterData') doText(m.target);
      else if (m.type === 'attributes') doEl(m.target);
      else m.addedNodes.forEach(walk);
    }
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}
if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
document.title = document.title; // the app name stays as it is
})();
