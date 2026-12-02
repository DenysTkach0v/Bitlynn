import type { Lesson } from "./lessonTypes";

/**
 * Курс «Веб»: 20 тем від «що таке сайт» до першого JavaScript.
 * У кожній темі — 2–3 картки теорії зі схемою і 3 питання практики.
 * У practice.options перша відповідь — правильна (на екрані перемішуються).
 */
export const WEB_LESSONS: Lesson[] = [
  {
    id: "web-01",
    title: "Як працює сайт",
    sub: "браузер, сервер, сторінка",
    theory: [
      {
        title: "Сайт — це файли",
        text: "Сайт — це набір файлів на комп’ютері-сервері. Браузер просить ці файли й малює з них сторінку.",
        scheme: {
          kind: "flow",
          steps: [
            { icon: "user", label: "Ти", note: "вводиш адресу" },
            { icon: "browser", label: "Браузер", note: "просить файли" },
            { icon: "server", label: "Сервер", note: "надсилає файли" },
            { icon: "page", label: "Сторінка", note: "з’являється на екрані" },
          ],
        },
      },
      {
        title: "Три мови сайту",
        text: "Кожна сторінка зроблена з трьох мов. Кожна відповідає за своє.",
        scheme: {
          kind: "pairs",
          rows: [
            ["HTML", "що є на сторінці — скелет"],
            ["CSS", "як воно виглядає — одяг"],
            ["JavaScript", "як воно реагує — рухи"],
          ],
        },
      },
    ],
    practice: [
      { q: "Яка програма показує тобі сайти?", options: ["Браузер", "Калькулятор", "Сервер"], explain: "Браузер (Chrome, Edge, Safari) отримує файли і малює з них сторінку." },
      { q: "Де зберігаються файли сайту?", options: ["На сервері", "У моніторі", "У клавіатурі"], explain: "Сервер — комп’ютер, який завжди увімкнений і віддає файли сайту." },
      { q: "Яка мова відповідає за вигляд: кольори, шрифти?", options: ["CSS", "HTML", "JavaScript"], explain: "CSS — «одяг» сторінки: кольори, розміри, шрифти." },
    ],
  },
  {
    id: "web-02",
    title: "HTML — скелет сторінки",
    sub: "теги розповідають, що де",
    theory: [
      {
        title: "Теги-підписи",
        text: "HTML складається з тегів. Тег — слово в кутових дужках < >. Він каже браузеру, що це за шматок: заголовок, абзац чи картинка.",
        scheme: {
          kind: "code",
          lines: ["<h1>Мій перший сайт</h1>", "<p>Привіт, світе!</p>"],
          marks: [
            { text: "<h1>", label: "тег заголовка", color: "tag" },
            { text: "<p>", label: "тег абзацу", color: "sel" },
          ],
        },
      },
      {
        title: "Код → сторінка",
        text: "Ти пишеш код, браузер читає теги і малює сторінку. Самих тегів на екрані не видно.",
        scheme: { kind: "preview", code: ["<h1>Мій перший сайт</h1>", "<p>Привіт, світе!</p>"], html: "<h1>Мій перший сайт</h1><p>Привіт, світе!</p>" },
      },
    ],
    practice: [
      { q: "Що таке тег?", options: ["Слово в кутових дужках < >", "Картинка на сайті", "Назва браузера"], explain: "Тег — підпис у дужках, наприклад <p>. Браузер його читає, але не показує." },
      { q: "Чи побачиш ти на сторінці сам тег <p>?", options: ["Ні, видно лише текст усередині", "Так, завжди", "Лише червоним кольором"], explain: "Теги — інструкції для браузера. На екрані лишається тільки вміст." },
      { q: "За що відповідає HTML?", options: ["Що є на сторінці", "Анімації", "Кольори"], explain: "HTML описує вміст і будову. Кольори — це CSS, рухи — JavaScript." },
    ],
  },
  {
    id: "web-03",
    title: "Пара тегів",
    sub: "відкривальний і закривальний",
    theory: [
      {
        title: "Тег-пара",
        text: "Більшість тегів ідуть парою. Відкривальний починає, закривальний — з косою рискою / — закінчує. Між ними вміст.",
        scheme: {
          kind: "code",
          lines: ["<p>Я люблю код</p>"],
          marks: [
            { text: "<p>", label: "відкривальний", color: "tag" },
            { text: "Я люблю код", label: "вміст", color: "text" },
            { text: "</p>", label: "закривальний", color: "sel" },
          ],
        },
      },
      {
        title: "Тег у тезі",
        text: "Тег можна покласти в інший, як коробку в коробку. Що відкрилось останнім — закривається першим.",
        scheme: {
          kind: "compare",
          mono: true,
          left: { title: "Правильно", good: true, items: ["<p><b>Вау</b></p>"] },
          right: { title: "Помилка", good: false, items: ["<p><b>Вау</p></b>"] },
        },
      },
      {
        title: "Одиночні теги",
        text: "Деякі теги не мають пари, бо в них немає вмісту.",
        scheme: {
          kind: "pairs",
          rows: [
            ["<br>", "перенос на новий рядок"],
            ["<img>", "картинка"],
            ["<hr>", "лінія-розділювач"],
          ],
        },
      },
    ],
    practice: [
      { q: "Яким символом відрізняється закривальний тег?", options: ["Коса риска /", "Знак оклику !", "Крапка ."], explain: "Закривальний тег пишуть так: </p>, </h1> — з / після <." },
      { q: "Знайди правильний код", options: ["<b><i>Так</i></b>", "<b><i>Так</b></i>", "<b>Так<b>"], explain: "Спочатку закриваємо внутрішній </i>, потім зовнішній </b>." },
      { q: "Який тег не має пари?", options: ["<br>", "<p>", "<h1>"], explain: "<br> лише переносить рядок, вмісту в нього немає — пара не потрібна." },
    ],
  },
  {
    id: "web-04",
    title: "Будова сторінки",
    sub: "html, head, body",
    theory: [
      {
        title: "Дерево сторінки",
        text: "Уся сторінка лежить у тегу <html>. Усередині дві частини: <head> — службова «голова» і <body> — тіло, яке ти бачиш.",
        scheme: {
          kind: "tree",
          root: {
            label: "<html>",
            children: [
              { label: "<head>", children: [{ label: "<title>" }] },
              { label: "<body>", children: [{ label: "<h1>" }, { label: "<p>" }] },
            ],
          },
        },
      },
      {
        title: "Шаблон сторінки",
        text: "З цього шаблону починається кожна сторінка. <title> — напис на вкладці браузера.",
        scheme: {
          kind: "code",
          lines: ["<!DOCTYPE html>", "<html>", "  <head>", "    <title>Мій сайт</title>", "  </head>", "  <body>", "    <h1>Привіт!</h1>", "  </body>", "</html>"],
          marks: [
            { text: "<head>", label: "службова частина", color: "attr" },
            { text: "<title>", label: "назва вкладки", color: "tag" },
            { text: "<body>", label: "видима частина", color: "value" },
          ],
        },
      },
    ],
    practice: [
      { q: "У якому тегу все, що видно на сторінці?", options: ["<body>", "<head>", "<title>"], explain: "<body> — тіло сторінки: тексти, картинки, кнопки." },
      { q: "Де з’явиться текст із <title>?", options: ["На вкладці браузера", "Посередині сторінки", "Внизу сторінки"], explain: "<title> — назва вкладки, її видно над сторінкою." },
      { q: "Який тег — корінь, у ньому все інше?", options: ["<html>", "<body>", "<p>"], explain: "<html> — корінь дерева, а head і body — його гілки." },
    ],
  },
  {
    id: "web-05",
    title: "Заголовки й абзаци",
    sub: "h1–h6 і p",
    theory: [
      {
        title: "Шість заголовків",
        text: "Заголовки бувають від <h1> — найголовнішого і найбільшого — до <h6>, найменшого. На сторінці зазвичай один h1.",
        scheme: { kind: "preview", code: ["<h1>Космос</h1>", "<h2>Планети</h2>", "<h3>Марс</h3>"], html: "<h1>Космос</h1><h2>Планети</h2><h3>Марс</h3>" },
      },
      {
        title: "Абзаци",
        text: "Звичайний текст кладуть в абзац <p>. Кожен абзац — з нового рядка, а між абзацами є відступ.",
        scheme: { kind: "preview", code: ["<p>Марс — червона планета.</p>", "<p>На ньому є високі гори.</p>"], html: "<p>Марс — червона планета.</p><p>На ньому є високі гори.</p>" },
      },
    ],
    practice: [
      { q: "Який заголовок найбільший?", options: ["<h1>", "<h6>", "<h3>"], explain: "Чим менша цифра, тим важливіший і більший заголовок." },
      { q: "Яким тегом позначають абзац?", options: ["<p>", "<a>", "<h2>"], explain: "p — від англійського paragraph, «абзац»." },
      { q: "Скільки рівнів заголовків є в HTML?", options: ["6", "3", "10"], explain: "Від h1 до h6 — шість рівнів." },
    ],
  },
  {
    id: "web-06",
    title: "Посилання",
    sub: "тег <a> і href",
    theory: [
      {
        title: "Двері на інші сторінки",
        text: "Посилання — текст, на який натискаєш і переходиш. Це тег <a>, а адресу пишуть в атрибуті href.",
        scheme: {
          kind: "code",
          lines: ['<a href="https://wikipedia.org">Вікіпедія</a>'],
          marks: [
            { text: "<a", label: "тег посилання", color: "tag" },
            { text: "href", label: "атрибут адреси", color: "attr" },
            { text: '"https://wikipedia.org"', label: "куди веде", color: "value" },
            { text: "Вікіпедія", label: "що видно на сторінці", color: "text" },
          ],
        },
      },
      {
        title: "Як це виглядає",
        text: "У браузері посилання зазвичай синє й підкреслене. Натиснув — перейшов.",
        scheme: { kind: "preview", code: ["<p>Читай більше у", '<a href="...">Вікіпедії</a>.</p>'], html: '<p>Читай більше у <a href="#">Вікіпедії</a>.</p>' },
      },
    ],
    practice: [
      { q: "Який тег створює посилання?", options: ["<a>", "<link>", "<p>"], explain: "Тег <a> (від anchor — «якір») робить посилання." },
      { q: "Де пишуть адресу, куди веде посилання?", options: ["В атрибуті href", "Між тегами", "У тегу <title>"], explain: "href — адреса. Між тегами — текст, який бачить людина." },
      { q: "Що побачить людина на сторінці?", code: ['<a href="game.html">Грати</a>'], options: ["Слово «Грати»", "game.html", "Увесь код"], explain: "Видно лише текст між тегами. Адреса схована в href." },
    ],
  },
  {
    id: "web-07",
    title: "Картинки",
    sub: "<img>, src і alt",
    theory: [
      {
        title: "Тег картинки",
        text: "Картинку ставить одиночний тег <img>. У src — файл картинки, в alt — її опис словами.",
        scheme: {
          kind: "code",
          lines: ['<img src="cat.png" alt="Рудий кіт">'],
          marks: [
            { text: "<img", label: "тег картинки", color: "tag" },
            { text: "src", label: "атрибут файлу", color: "attr" },
            { text: '"cat.png"', label: "назва файлу", color: "value" },
            { text: '"Рудий кіт"', label: "опис словами", color: "text" },
          ],
        },
      },
      {
        title: "Навіщо alt",
        text: "Якщо картинка не завантажилась, браузер покаже текст з alt. А програма-читалка прочитає його людині, яка не бачить екран.",
        scheme: {
          kind: "compare",
          left: { title: "Картинка є", good: true, items: ["видно кота"] },
          right: { title: "Картинки немає", items: ["видно текст «Рудий кіт»"] },
        },
      },
    ],
    practice: [
      { q: "Який атрибут вказує файл картинки?", options: ["src", "alt", "href"], explain: "src — від source, «джерело»." },
      { q: "Навіщо писати alt?", options: ["Щоб описати картинку словами", "Щоб зробити її більшою", "Щоб вона крутилась"], explain: "alt допомагає, коли картинку не видно, і людям, які не бачать екран." },
      { q: "Чи потрібен тегу <img> закривальний тег?", options: ["Ні, він одиночний", "Так, </img>", "Лише для великих картинок"], explain: "У <img> немає вмісту, тож пара не потрібна." },
    ],
  },
  {
    id: "web-08",
    title: "Списки",
    sub: "ul, ol, li",
    theory: [
      {
        title: "Два види списків",
        text: "<ul> — список з крапками, коли порядок неважливий. <ol> — з номерами, коли важливий. Кожен пункт — <li>.",
        scheme: {
          kind: "preview",
          code: ["<ul>", "  <li>Яблуко</li>", "  <li>Банан</li>", "</ul>", "<ol>", "  <li>Прокинутись</li>", "  <li>Поснідати</li>", "</ol>"],
          html: "<ul><li>Яблуко</li><li>Банан</li></ul><ol><li>Прокинутись</li><li>Поснідати</li></ol>",
          height: 170,
        },
      },
      {
        title: "Будова списку",
        text: "Пункти <li> завжди лежать усередині <ul> або <ol>.",
        scheme: { kind: "tree", root: { label: "<ul>", children: [{ label: "<li> Яблуко" }, { label: "<li> Банан" }, { label: "<li> Груша" }] } },
      },
    ],
    practice: [
      { q: "Який тег для списку з номерами?", options: ["<ol>", "<ul>", "<li>"], explain: "ol — ordered list, «впорядкований список» з цифрами." },
      { q: "Яким тегом позначають один пункт списку?", options: ["<li>", "<p>", "<ul>"], explain: "li — list item, «пункт списку»." },
      { q: "Список покупок, де порядок неважливий. Що обрати?", options: ["<ul>", "<ol>", "<h1>"], explain: "Коли порядок неважливий — список з крапками <ul>." },
    ],
  },
  {
    id: "web-09",
    title: "Таблиці",
    sub: "table, tr, td",
    theory: [
      {
        title: "Рядки і клітинки",
        text: "Таблиця <table> складається з рядків <tr>. У рядку — клітинки <td>. Клітинки-заголовки — <th>.",
        scheme: {
          kind: "preview",
          code: ["<table>", "  <tr><th>Гра</th><th>Очки</th></tr>", "  <tr><td>Змійка</td><td>12</td></tr>", "</table>"],
          html: "<table><tr><th>Гра</th><th>Очки</th></tr><tr><td>Змійка</td><td>12</td></tr><tr><td>Лабіринт</td><td>9</td></tr></table>",
          css: "table{border-collapse:collapse}td,th{border:1px solid #C9CCD8;padding:6px 12px}",
        },
      },
      {
        title: "Схема таблиці",
        text: "Спочатку рядок, потім клітинки в ньому — так браузер будує сітку.",
        scheme: {
          kind: "tree",
          root: {
            label: "<table>",
            children: [
              { label: "<tr>", children: [{ label: "<th> Гра" }, { label: "<th> Очки" }] },
              { label: "<tr>", children: [{ label: "<td> Змійка" }, { label: "<td> 12" }] },
            ],
          },
        },
      },
    ],
    practice: [
      { q: "Який тег створює рядок таблиці?", options: ["<tr>", "<td>", "<table>"], explain: "tr — table row, «рядок таблиці»." },
      { q: "Де лежать клітинки <td>?", options: ["Усередині <tr>", "Просто в <body>", "Усередині <title>"], explain: "Клітинка завжди в рядку, а рядок — у таблиці." },
      { q: "Чим <th> відрізняється від <td>?", options: ["Це клітинка-заголовок, текст жирний", "Це картинка", "Нічим"], explain: "th — table header. Браузер робить її текст жирним." },
    ],
  },
  {
    id: "web-10",
    title: "Форми",
    sub: "input, label, button",
    theory: [
      {
        title: "Поле і кнопка",
        text: "Форма збирає відповіді. <input> — поле, куди пишуть, <label> — підпис до нього, <button> — кнопка.",
        scheme: {
          kind: "preview",
          code: ["<label>Твоє ім’я:", '  <input placeholder="Пиши тут">', "</label>", "<button>Надіслати</button>"],
          html: '<label>Твоє ім’я: <input placeholder="Пиши тут"></label><br><br><button>Надіслати</button>',
          css: "input{padding:4px 6px}button{padding:6px 12px}",
        },
      },
      {
        title: "Типи полів",
        text: "Атрибут type змінює вигляд поля.",
        scheme: {
          kind: "pairs",
          rows: [
            ['type="text"', "звичайний текст"],
            ['type="password"', "пароль крапками"],
            ['type="checkbox"', "галочка"],
            ['type="number"', "лише числа"],
          ],
        },
      },
    ],
    practice: [
      { q: "Який тег створює поле для тексту?", options: ["<input>", "<button>", "<title>"], explain: "<input> — поле вводу. Він одиночний." },
      { q: "Яке поле сховає символи крапками?", options: ['type="password"', 'type="text"', 'type="number"'], explain: "Поле пароля ховає те, що ти пишеш." },
      { q: "Для чого <label>?", options: ["Підпис до поля", "Кнопка", "Картинка"], explain: "label пояснює, що писати. Натиснеш на підпис — курсор стрибне в поле." },
    ],
  },
  {
    id: "web-11",
    title: "Атрибути class і id",
    sub: "імена для тегів",
    theory: [
      {
        title: "Що таке атрибут",
        text: "Атрибут — додаткова інформація у відкривальному тегу. Записується так: ім’я=\"значення\".",
        scheme: {
          kind: "code",
          lines: ['<p class="note" id="top">Увага!</p>'],
          marks: [
            { text: "class", label: "ім’я атрибута", color: "attr" },
            { text: '"note"', label: "значення", color: "value" },
            { text: "id", label: "ще один атрибут", color: "prop" },
          ],
        },
      },
      {
        title: "class чи id",
        text: "class — як форма команди: її носять багато гравців. id — як номер паспорта: один на всю сторінку.",
        scheme: {
          kind: "compare",
          left: { title: 'class="card"', items: ["можна багатьом тегам", "для однакового вигляду"] },
          right: { title: 'id="menu"', items: ["лише один на сторінці", "щоб знайти один тег"] },
        },
      },
    ],
    practice: [
      { q: "Де пишуть атрибути?", options: ["У відкривальному тегу", "У закривальному тегу", "Після </html>"], explain: 'Атрибути — завжди у відкривальному тегу: <p class="...">.' },
      { q: "Скільки тегів можуть мати однаковий id?", options: ["Лише один", "Скільки завгодно", "Два"], explain: "id має бути єдиним на сторінці, як номер паспорта." },
      { q: "Хочеш, щоб 5 карток виглядали однаково. Що їм дати?", options: ["Однаковий class", "Однаковий id", "Різні теги"], explain: "class можна дати багатьом — і стиль застосується до всіх." },
    ],
  },
  {
    id: "web-12",
    title: "Блоки div і span",
    sub: "коробки для групування",
    theory: [
      {
        title: "Блочні й рядкові",
        text: "<div> — блок: займає весь рядок і стає з нового рядка. <span> живе всередині тексту й не ламає речення.",
        scheme: {
          kind: "preview",
          code: ["<div>Я div — на весь рядок</div>", "<div>І я теж</div>", "<p>Текст і <span>span</span> у ньому</p>"],
          html: "<div>Я div — на весь рядок</div><div>І я теж</div><p>Текст і <span>span</span> у ньому</p>",
          css: "div{background:#FFE3EE;padding:6px;margin:4px 0}span{background:#CFF3FF;padding:0 4px}",
        },
      },
      {
        title: "Коробка для групи",
        text: "div збирає кілька тегів у групу, щоб потім разом їх розфарбувати чи посунути.",
        scheme: { kind: "tree", root: { label: '<div class="card">', children: [{ label: "<h2>" }, { label: "<p>" }, { label: "<button>" }] } },
      },
    ],
    practice: [
      { q: "Який тег займає весь рядок?", options: ["<div>", "<span>", "<b>"], explain: "div — блочний: завжди з нового рядка і на всю ширину." },
      { q: "Хочеш виділити одне слово в реченні. Що взяти?", options: ["<span>", "<div>", "<table>"], explain: "span — рядковий, він не ламає речення." },
      { q: "Навіщо div?", options: ["Згрупувати кілька тегів", "Вставити картинку", "Зробити посилання"], explain: "div — порожня коробка для групування." },
    ],
  },
  {
    id: "web-13",
    title: "Що таке CSS",
    sub: "правило: кому, що, як",
    theory: [
      {
        title: "Правило CSS",
        text: "CSS каже, як виглядає тег. Кожне правило відповідає на три питання: кому, що змінити і як.",
        scheme: {
          kind: "code",
          lines: ["h1 {", "  color: pink;", "  font-size: 32px;", "}"],
          marks: [
            { text: "h1", label: "селектор — кому", color: "sel" },
            { text: "color", label: "властивість — що", color: "prop" },
            { text: "pink", label: "значення — як", color: "value" },
          ],
        },
      },
      {
        title: "Як це працює",
        text: "Той самий HTML, але з CSS заголовок став рожевим і великим.",
        scheme: { kind: "preview", code: ["h1 { color: pink; font-size: 32px; }"], html: "<h1>Привіт!</h1>", css: "h1{color:#FF4F9A;font-size:32px}" },
      },
    ],
    practice: [
      { q: "Що означає частина правила перед { }?", options: ["Селектор — до чого застосувати", "Колір", "Розмір"], explain: "Селектор обирає, кого змінювати." },
      { q: "Чим закінчується кожна властивість?", options: ["Крапкою з комою ;", "Крапкою .", "Знаком !"], explain: "Після кожного значення ставлять ;, щоб браузер бачив, де кінець." },
      { q: "Що зробить цей код?", code: ["p { color: blue; }"], options: ["Абзаци стануть синіми", "Фон стане синім", "Нічого"], explain: "color — колір тексту, а p — усі абзаци." },
    ],
  },
  {
    id: "web-14",
    title: "Селектори",
    sub: "тег, .клас, #id",
    theory: [
      {
        title: "Три способи обрати",
        text: "Селектор каже, кого фарбувати. Крапка — це клас, решітка # — id.",
        scheme: {
          kind: "pairs",
          rows: [
            ["p { }", "усі абзаци"],
            [".card { }", 'усі з class="card"'],
            ["#menu { }", 'один з id="menu"'],
          ],
        },
      },
      {
        title: "Приклад",
        text: "Золотим став лише абзац з класом star.",
        scheme: {
          kind: "preview",
          code: [".star {", "  color: gold;", "  font-weight: bold;", "}"],
          html: '<p>Звичайний абзац</p><p class="star">Зірковий абзац</p>',
          css: ".star{color:#D99A00;font-weight:bold}",
        },
      },
    ],
    practice: [
      { q: "Який символ означає клас у CSS?", options: ["Крапка .", "Решітка #", "Зірочка *"], explain: '.card — усі теги з class="card".' },
      { q: 'Як обрати тег з id="logo"?', options: ["#logo", "logo", ".logo"], explain: "Решітка # — для id." },
      { q: "Що обере селектор h2?", options: ["Усі заголовки h2", "Лише перший h2", "Тег з id h2"], explain: "Назва тегу обирає всі такі теги на сторінці." },
    ],
  },
  {
    id: "web-15",
    title: "Кольори",
    sub: "назва, HEX, RGB",
    theory: [
      {
        title: "Як записати колір",
        text: "Колір пишуть словом, кодом HEX з # або як RGB — скільки червоного, зеленого і синього (від 0 до 255).",
        scheme: {
          kind: "swatches",
          items: [
            { code: "tomato", color: "tomato", label: "словом" },
            { code: "#3DF5A7", color: "#3DF5A7", label: "HEX" },
            { code: "rgb(111, 227, 255)", color: "rgb(111,227,255)", label: "RGB" },
          ],
        },
      },
      {
        title: "Текст і фон",
        text: "color фарбує текст, background — фон під ним.",
        scheme: {
          kind: "preview",
          code: [".dark {", "  color: white;", "  background: #3B2C7A;", "}"],
          html: '<p class="light">Темний текст на світлому</p><p class="dark">Світлий текст на темному</p>',
          css: ".light{color:#1A1D2B;background:#FFE3EE;padding:6px}.dark{color:#fff;background:#3B2C7A;padding:6px}",
        },
      },
    ],
    practice: [
      { q: "Що змінить background?", options: ["Колір фону", "Колір тексту", "Шрифт"], explain: "background — фон, color — текст." },
      { q: "rgb(255, 0, 0) — це який колір?", options: ["Червоний", "Зелений", "Синій"], explain: "Максимум червоного (255), нуль зеленого і синього — чистий червоний." },
      { q: "З якого символу починається HEX-колір?", options: ["#", ".", "@"], explain: "Наприклад, #FF4F9A — рожевий." },
    ],
  },
  {
    id: "web-16",
    title: "Текст і шрифти",
    sub: "розмір, жирність, центр",
    theory: [
      {
        title: "Властивості тексту",
        text: "Ці чотири властивості змінюють вигляд тексту найчастіше.",
        scheme: {
          kind: "pairs",
          rows: [
            ["font-size: 24px", "розмір літер"],
            ["font-weight: bold", "жирний текст"],
            ["text-align: center", "по центру"],
            ["font-family: Arial", "який шрифт"],
          ],
        },
      },
      {
        title: "Приклад",
        text: "Абзац став жирним і перейшов у центр.",
        scheme: {
          kind: "preview",
          code: ["p {", "  text-align: center;", "  font-weight: bold;", "}"],
          html: "<h2>Заголовок</h2><p>Текст по центру</p>",
          css: "p{text-align:center;font-weight:bold}",
        },
      },
    ],
    practice: [
      { q: "Яка властивість змінює розмір тексту?", options: ["font-size", "text-align", "color"], explain: "font-size — розмір шрифту, наприклад 20px." },
      { q: "Як поставити текст по центру?", options: ["text-align: center", "font-size: center", "color: center"], explain: "text-align вирівнює текст: left, center чи right." },
      { q: "Що означає px у 20px?", options: ["Пікселі — точки екрана", "Відсотки", "Сантиметри"], explain: "Піксель — найменша точка на екрані." },
    ],
  },
  {
    id: "web-17",
    title: "Модель коробки",
    sub: "padding, border, margin",
    theory: [
      {
        title: "Кожен тег — коробка",
        text: "У коробки є шари: вміст, навколо нього padding, далі рамка border, а ззовні margin.",
        scheme: {
          kind: "box",
          layers: [
            { label: "margin", note: "відступ від сусідів" },
            { label: "border", note: "рамка" },
            { label: "padding", note: "відступ усередині" },
            { label: "вміст", note: "текст, картинка" },
          ],
        },
      },
      {
        title: "Приклад",
        text: "Змінюй числа — і коробка росте всередину або відсувається від сусідів.",
        scheme: {
          kind: "preview",
          code: [".box {", "  padding: 16px;", "  border: 4px solid pink;", "  margin: 16px;", "}"],
          html: '<div class="box">Вміст</div>',
          css: ".box{padding:16px;border:4px solid #FF4F9A;margin:16px;background:#FFF2F7}",
        },
      },
    ],
    practice: [
      { q: "Що таке padding?", options: ["Відступ усередині, між вмістом і рамкою", "Відступ ззовні", "Колір рамки"], explain: "padding — «подушка» між вмістом і рамкою." },
      { q: "Яка властивість малює рамку?", options: ["border", "margin", "padding"], explain: "border — рамка навколо коробки." },
      { q: "Як відсунути коробку від сусідів?", options: ["margin", "padding", "font-size"], explain: "margin — зовнішній відступ, простір між коробками." },
    ],
  },
  {
    id: "web-18",
    title: "Flexbox",
    sub: "ставимо блоки в ряд",
    theory: [
      {
        title: "Блоки в ряд",
        text: "display: flex ставить блоки всередині коробки в один ряд. justify-content каже, як їх розкласти.",
        scheme: { kind: "flex", rows: ["flex-start", "center", "space-between"] },
      },
      {
        title: "Меню з flex",
        text: "gap — однаковий проміжок між блоками.",
        scheme: {
          kind: "code",
          lines: [".menu {", "  display: flex;", "  justify-content: center;", "  gap: 8px;", "}"],
          marks: [
            { text: "display: flex", label: "у ряд", color: "prop" },
            { text: "justify-content", label: "як розкласти", color: "attr" },
            { text: "gap", label: "проміжок", color: "value" },
          ],
        },
      },
    ],
    practice: [
      { q: "Що робить display: flex?", options: ["Ставить блоки в ряд", "Ховає блок", "Робить текст жирним"], explain: "Діти flex-коробки вишиковуються в один ряд." },
      { q: "Як розкласти блоки по краях з місцем між ними?", options: ["justify-content: space-between", "justify-content: center", "gap: 0"], explain: "space-between — крайні блоки біля країв, решта місця — між ними." },
      { q: "Яка властивість задає проміжок між блоками?", options: ["gap", "color", "font-size"], explain: "gap: 8px — 8 пікселів між кожними двома блоками." },
    ],
  },
  {
    id: "web-19",
    title: "Сайт на телефоні",
    sub: "адаптивний дизайн",
    theory: [
      {
        title: "Один сайт — різні екрани",
        text: "Адаптивний сайт сам підлаштовується під ширину екрана.",
        scheme: {
          kind: "compare",
          left: { title: "Комп’ютер", items: ["широкий екран", "меню в ряд", "3 колонки карток"] },
          right: { title: "Телефон", items: ["вузький екран", "меню за кнопкою", "1 колонка карток"] },
        },
      },
      {
        title: "@media — «якщо» для CSS",
        text: "Правила всередині @media спрацюють лише тоді, коли екран вузький.",
        scheme: {
          kind: "code",
          lines: ["@media (max-width: 600px) {", "  .cards {", "    flex-direction: column;", "  }", "}"],
          marks: [
            { text: "@media", label: "якщо…", color: "sel" },
            { text: "max-width: 600px", label: "екран вужчий за 600px", color: "value" },
            { text: "flex-direction: column", label: "то картки стовпчиком", color: "prop" },
          ],
        },
      },
    ],
    practice: [
      { q: "Що означає «адаптивний сайт»?", options: ["Підлаштовується під розмір екрана", "Працює без інтернету", "Має багато кольорів"], explain: "Той самий сайт добре виглядає і на комп’ютері, і на телефоні." },
      { q: "Що робить @media (max-width: 600px)?", options: ["Вмикає правила лише на екрані до 600px", "Робить сайт 600px заввишки", "Видаляє картинки"], explain: "@media перевіряє умову — і лише тоді застосовує правила." },
      { q: "Як краще показати картки на вузькому телефоні?", options: ["Однією колонкою", "Десятьма колонками", "Дуже дрібно"], explain: "На вузькому екрані картки ставлять одну під одною." },
    ],
  },
  {
    id: "web-20",
    title: "JavaScript",
    sub: "сторінка оживає",
    theory: [
      {
        title: "Мова дій",
        text: "JavaScript чекає подію — наприклад, натискання — і змінює сторінку.",
        scheme: {
          kind: "flow",
          steps: [
            { icon: "user", label: "Натиснув кнопку", note: "сталась подія" },
            { icon: "bolt", label: "JS помічає", note: "onclick" },
            { icon: "gear", label: "Виконує команди", note: "рядок за рядком" },
            { icon: "page", label: "Сторінка змінилась", note: "новий текст" },
          ],
        },
      },
      {
        title: "Перший код",
        text: "Цей код каже: коли натиснуть кнопку — заміни текст заголовка.",
        scheme: {
          kind: "code",
          lines: ["button.onclick = () => {", '  title.textContent = "Привіт!";', "};"],
          marks: [
            { text: "onclick", label: "коли натиснули", color: "prop" },
            { text: "textContent", label: "текст заголовка", color: "attr" },
            { text: '"Привіт!"', label: "новий текст", color: "value" },
          ],
        },
      },
    ],
    practice: [
      { q: "Для чого JavaScript?", options: ["Щоб сторінка реагувала на дії", "Щоб задати кольори", "Щоб написати заголовок"], explain: "HTML — скелет, CSS — одяг, а JavaScript — рухи й реакції." },
      { q: "Що таке подія (event)?", options: ["Те, що сталося: клік, натискання клавіші", "Назва файлу", "Колір кнопки"], explain: "Подія — сигнал «щось сталося», на який JS відповідає." },
      { q: "Хто з трійки відповідає за «рухи» сторінки?", options: ["JavaScript", "HTML", "CSS"], explain: "JavaScript змінює сторінку прямо під час роботи." },
    ],
  },
];
