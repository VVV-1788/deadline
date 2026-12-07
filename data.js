/* Deadline — демо-данные для alpha-подбора.
   Анкеты, темы и материалы вымышленные, используются только на клиенте. */

const STUDENTS = [
  { name: "Анна К.", subjects: ["Математика", "Физика"], goal: "ЕГЭ", level: "Средний", slots: ["Вечер", "Выходные"] },
  { name: "Матвей С.", subjects: ["Информатика", "Математика"], goal: "ЕГЭ", level: "Продвинутый", slots: ["Вечер"] },
  { name: "Екатерина П.", subjects: ["Английский"], goal: "Язык", level: "Средний", slots: ["Утро", "Выходные"] },
  { name: "Илья Р.", subjects: ["Физика", "Математика"], goal: "ЕГЭ", level: "Базовый", slots: ["День", "Вечер"] },
  { name: "София М.", subjects: ["Русский", "История"], goal: "ЕГЭ", level: "Средний", slots: ["Вечер"] },
  { name: "Артём В.", subjects: ["Информатика", "Физика"], goal: "Сессия", level: "Продвинутый", slots: ["Вечер", "Выходные"] },
  { name: "Полина Д.", subjects: ["Химия", "Биология"], goal: "ЕГЭ", level: "Средний", slots: ["Утро", "День"] },
  { name: "Никита Ж.", subjects: ["Математика", "Информатика"], goal: "ОГЭ", level: "Базовый", slots: ["День"] },
  { name: "Дарья Л.", subjects: ["Английский", "Русский"], goal: "Язык", level: "Продвинутый", slots: ["Утро"] },
  { name: "Максим Т.", subjects: ["История", "Русский"], goal: "ЕГЭ", level: "Базовый", slots: ["Вечер", "Выходные"] },
  { name: "Алиса Н.", subjects: ["Биология", "Химия"], goal: "Сессия", level: "Продвинутый", slots: ["День", "Вечер"] },
  { name: "Егор Ф.", subjects: ["Математика", "Физика"], goal: "ОГЭ", level: "Средний", slots: ["Вечер"] },
  { name: "Варвара И.", subjects: ["Английский", "История"], goal: "ЕГЭ", level: "Средний", slots: ["Выходные"] },
  { name: "Кирилл А.", subjects: ["Информатика"], goal: "Сессия", level: "Средний", slots: ["День", "Вечер"] }
];

/* Темы для трекера прогресса: по ним считается готовность компании. */
const SUBJECT_TOPICS = {
  "Математика": [
    "Числа и вычисления",
    "Уравнения и неравенства",
    "Функции и графики",
    "Планиметрия",
    "Стереометрия",
    "Производная и интеграл",
    "Вероятность и статистика"
  ],
  "Русский": [
    "Орфография",
    "Пунктуация",
    "Грамматические нормы",
    "Текст и его анализ",
    "Сочинение",
    "Средства выразительности"
  ],
  "Английский": [
    "Времена глагола",
    "Лексика и словообразование",
    "Чтение",
    "Аудирование",
    "Письмо",
    "Устная часть"
  ],
  "Физика": [
    "Кинематика",
    "Динамика",
    "Молекулярная физика",
    "Термодинамика",
    "Электричество",
    "Оптика и кванты"
  ],
  "Информатика": [
    "Системы счисления",
    "Логика",
    "Алгоритмы",
    "Программирование",
    "Структуры данных",
    "Базы данных"
  ],
  "История": [
    "Древняя Русь",
    "Российская империя",
    "XX век",
    "Великая Отечественная война",
    "Карты и даты",
    "Историческое сочинение"
  ],
  "Химия": [
    "Строение атома",
    "Химическая связь",
    "Химические реакции",
    "Органическая химия",
    "Расчётные задачи",
    "Эксперимент"
  ],
  "Биология": [
    "Клетка",
    "Генетика",
    "Эволюция",
    "Экология",
    "Анатомия человека",
    "Ботаника и зоология"
  ]
};

/* Материалы ЕГЭ и общая подборка (используются компаниями с целью ЕГЭ). */
const MATERIALS = {
  "Математика": [
    { title: "Производная: таблица и типовые задачи", type: "Конспект", minutes: 25 },
    { title: "Разбор второй части: параметры", type: "Видео", minutes: 38 },
    { title: "Тренажёр: планиметрия, 20 задач", type: "Задания", minutes: 45 },
    { title: "Шпаргалка: вероятности и статистика", type: "Конспект", minutes: 15 }
  ],
  "Русский": [
    { title: "Орфография: все правила в одной схеме", type: "Конспект", minutes: 30 },
    { title: "Сочинение: структура и клише", type: "Видео", minutes: 32 },
    { title: "Пунктуация: 15 заданий с разбором", type: "Задания", minutes: 40 },
    { title: "Паронимы и ударения: список", type: "Конспект", minutes: 12 }
  ],
  "Английский": [
    { title: "Времена глагола: сравнительная таблица", type: "Конспект", minutes: 20 },
    { title: "Устная часть: шаблон ответа", type: "Видео", minutes: 26 },
    { title: "Reading: тренировка на 3 текста", type: "Задания", minutes: 35 },
    { title: "Письмо другу: разбор критериев", type: "Конспект", minutes: 18 }
  ],
  "Физика": [
    { title: "Кинематика: графики и формулы", type: "Конспект", minutes: 24 },
    { title: "Электричество: разбор цепей", type: "Видео", minutes: 41 },
    { title: "Задачи на термодинамику", type: "Задания", minutes: 50 },
    { title: "Оптика: шпаргалка к ЕГЭ", type: "Конспект", minutes: 16 }
  ],
  "Информатика": [
    { title: "Системы счисления: быстрый перевод", type: "Конспект", minutes: 18 },
    { title: "Программирование: перебор и рекурсия", type: "Видео", minutes: 44 },
    { title: "Задание 27: разбор решений", type: "Задания", minutes: 55 },
    { title: "Логика: таблицы истинности", type: "Конспект", minutes: 14 }
  ],
  "История": [
    { title: "Древняя Русь: даты и князья", type: "Конспект", minutes: 22 },
    { title: "XX век: таймлайн событий", type: "Видео", minutes: 36 },
    { title: "Карты: практика по регионам", type: "Задания", minutes: 30 },
    { title: "Историческое сочинение: шаблон", type: "Конспект", minutes: 20 }
  ],
  "Химия": [
    { title: "Строение атома: опорный конспект", type: "Конспект", minutes: 20 },
    { title: "Органическая химия: реакции", type: "Видео", minutes: 40 },
    { title: "Расчётные задачи: 12 разборов", type: "Задания", minutes: 45 },
    { title: "Химическая связь: таблица", type: "Конспект", minutes: 12 }
  ],
  "Биология": [
    { title: "Клетка: мембраны и органоиды", type: "Конспект", minutes: 24 },
    { title: "Генетика: задачи на скрещивание", type: "Видео", minutes: 34 },
    { title: "Анатомия: системы органов", type: "Задания", minutes: 38 },
    { title: "Экология: термины и схемы", type: "Конспект", minutes: 15 }
  ]
};

/* ---------- ОГЭ-2027 ---------- */

const OGE_FIPI_URL = "https://fipi.ru/oge/demoversii-specifikacii-kodifikatory";

/* Материалы внутри темы задания: теория, тренажёр и видеоразбор. */
function ogeTaskMaterials(title, topics, minutes) {
  const themes = topics.join(", ");
  return [
    { title: "Конспект: " + title, type: "Конспект", minutes: minutes, note: "Темы: " + themes + "." },
    { title: "Тренажёр: " + title, type: "Задания", minutes: minutes + 10, note: "Типовые задания с ответами и разбором ошибок." },
    { title: "Видеоразбор: " + title, type: "Видео", minutes: minutes + 5, note: "Пошаговый разбор заданий и типичных ловушек." }
  ];
}

function ogeGroup(id, range, title, topics, minutes, options) {
  return {
    id: id,
    range: range,
    title: title,
    topics: topics,
    lessons: options && options.lessons ? options.lessons : "",
    lessonsLabel: options && options.lessonsLabel ? options.lessonsLabel : "",
    materials: ogeTaskMaterials(title, topics, minutes)
  };
}

/* Общая для всех предметов вкладка с официальными документами. */
const OGE_DOCS_GROUP = {
  id: "docs",
  range: "Документы",
  title: "Демоверсия и кодификатор",
  topics: ["Структура варианта", "Критерии оценивания", "Кодификатор тем"],
  materials: [
    { title: "Демоверсия, спецификация и кодификатор ОГЭ-2027", type: "Документ", minutes: 20, note: "Официальные документы ФИПИ: структура, баллы и темы.", url: OGE_FIPI_URL },
    { title: "Как работать с кодификатором", type: "Конспект", minutes: 15, note: "Пошаговый план: какие темы проверить в первую очередь." },
    { title: "Диагностический вариант ОГЭ-2027", type: "Задания", minutes: 45, note: "Пройдите вариант на время и отметьте слабые темы." }
  ]
};

/* Темы заданий ОГЭ-2027 по предметам. Каждая тема — отдельная вкладка. */
const OGE_TASKS = {
  "Математика": [
    ogeGroup("m-1-5", "1–5", "Практико-ориентированные задачи", ["План участка", "Тарифы", "Шины", "Печь"], 25),
    ogeGroup("m-6-14", "6–14", "Алгебра, уравнения и функции", ["Числа и вычисления", "Уравнения", "Неравенства", "Функции и графики"], 30),
    ogeGroup("m-15-19", "15–19", "Геометрия", ["Треугольники", "Четырёхугольники", "Окружность", "Векторы"], 30, {
      lessons: "https://interneturok.ru/h/biblioteka/geometriia/9-klass",
      lessonsLabel: "Видеоуроки: геометрия"
    }),
    ogeGroup("m-20-25", "20–25", "Развёрнутые решения", ["Алгебраические задачи", "Геометрические задачи", "Доказательства"], 40)
  ],
  "Русский": [
    ogeGroup("r-1", "1", "Сжатое изложение", ["Микротемы", "Приёмы сжатия", "Абзацы"], 25),
    ogeGroup("r-2-12", "2–12", "Язык, орфография и анализ текста", ["Синтаксис", "Пунктуация", "Орфография", "Лексика", "Средства выразительности"], 35),
    ogeGroup("r-13", "13", "Сочинение-рассуждение", ["13.1", "13.2", "13.3", "Аргументы"], 30),
    ogeGroup("r-talk", "Собеседование", "Итоговое собеседование", ["Чтение", "Пересказ", "Монолог", "Диалог"], 25)
  ],
  "Английский": [
    ogeGroup("e-list", "", "Аудирование", ["Объявления", "Диалоги", "Интервью"], 25),
    ogeGroup("e-read", "", "Чтение", ["Основное содержание", "Полное понимание", "Поиск информации"], 25),
    ogeGroup("e-gram", "", "Лексика и грамматика", ["Времена глагола", "Словообразование", "Лексика"], 30),
    ogeGroup("e-write", "", "Письмо", ["Электронное письмо", "Структура", "Критерии"], 30),
    ogeGroup("e-speak", "", "Устная часть", ["Чтение вслух", "Монолог", "Диалог"], 25)
  ],
  "Физика": [
    ogeGroup("p-mech", "", "Механика", ["Кинематика", "Динамика", "Статика", "Гидростатика"], 30),
    ogeGroup("p-heat", "", "Тепловые явления", ["Теплопередача", "Количество теплоты", "Влажность"], 30),
    ogeGroup("p-el", "", "Электричество", ["Закон Ома", "Соединения проводников", "Работа и мощность"], 30),
    ogeGroup("p-opt", "", "Оптика и кванты", ["Отражение", "Преломление", "Строение атома"], 25),
    ogeGroup("p-17", "17", "Экспериментальное задание", ["Измерения", "Погрешности", "Оформление"], 25),
    ogeGroup("p-long", "", "Развёрнутые задачи", ["Качественная задача", "Расчётная задача"], 35)
  ],
  "Информатика": [
    ogeGroup("i-1-10", "1–10", "Теория и краткие ответы", ["Системы счисления", "Логика", "Алгоритмы", "Кодирование"], 30),
    ogeGroup("i-11-16", "11–16", "Практика за компьютером", ["Обработка данных", "Электронные таблицы", "Поиск", "Сортировка"], 35),
    ogeGroup("i-prog", "", "Программирование", ["Циклы", "Условия", "Массивы", "Строки"], 30)
  ],
  "История": [
    ogeGroup("h-dates", "", "Хронология и события", ["Древняя Русь", "Российская империя", "XX век", "Великая Отечественная"], 30),
    ogeGroup("h-map", "", "Историческая карта", ["Легенда карты", "Сражения", "Города", "Территории"], 25),
    ogeGroup("h-src", "", "Иллюстрации и источники", ["Памятники", "Документы", "Личности"], 25),
    ogeGroup("h-long", "", "Развёрнутые ответы", ["Причины и следствия", "Оценка", "Аргументация"], 30)
  ],
  "Химия": [
    ogeGroup("c-1-19", "1–19", "Строение вещества и реакции", ["Строение атома", "Периодический закон", "Химическая связь", "Реакции"], 30),
    ogeGroup("c-calc", "", "Расчётные задачи", ["Количество вещества", "Массовая доля", "Растворы"], 30),
    ogeGroup("c-20-23", "20–23", "Развёрнутые ответы", ["Цепочки превращений", "Расчётная задача", "Эксперимент"], 35),
    ogeGroup("c-exp", "", "Химический эксперимент", ["Техника безопасности", "Наблюдения", "Оформление"], 25)
  ],
  "Биология": [
    ogeGroup("b-1-21", "1–21", "Клетка, организм и генетика", ["Клетка", "Ткани", "Наследственность", "Организм"], 30),
    ogeGroup("b-eco", "", "Экосистемы и человек", ["Экосистемы", "Пищевые цепи", "Здоровье"], 25),
    ogeGroup("b-data", "", "Работа с данными", ["Таблицы", "Схемы", "Графики", "Эксперимент"], 25),
    ogeGroup("b-22-26", "22–26", "Развёрнутые ответы", ["Анализ текста", "Обоснование", "Вывод"], 35)
  ]
};

/* Проверенные внешние источники для подготовки к ОГЭ-2027. */
const OGE_SOURCES = {
  fipiBank: {
    name: "ФИПИ",
    title: "Открытый банк заданий ОГЭ",
    url: "https://fipi.ru/oge/otkrytyy-bank-zadaniy-oge"
  }
};

const OGE_SUBJECT_SOURCES = {
  "Математика": {
    trainer: "https://math-oge.sdamgia.ru/prob_catalog",
    codifier: "https://umschool.net/journal/oge/kodifikator-oge-po-matematike-2027-chto-eto-i-kak-im-polzovatsya/",
    probniki: "https://umschool.net/free/probniki/oge/matematika/",
    lessons: "https://interneturok.ru/h/biblioteka/algebra/9-klass",
    lessonsLabel: "Видеоуроки: алгебра"
  },
  "Русский": {
    trainer: "https://rus-oge.sdamgia.ru/prob_catalog",
    codifier: "https://umschool.net/journal/oge/kodifikator-oge-po-russkomu-yazyku-2027-chto-eto-i-kak-im-polzovatsya/",
    probniki: "https://umschool.net/free/probniki/oge/russian/",
    lessons: "https://interneturok.ru/h/biblioteka/russkii-iazyk/9-klass",
    lessonsLabel: "Видеоуроки по русскому языку"
  },
  "Английский": {
    trainer: "https://en-oge.sdamgia.ru/prob_catalog",
    codifier: "https://umschool.net/journal/oge/kodifikator-oge-po-anglijskomu-yazyku-2027-chto-eto-i-kak-im-polzovatsya/",
    probniki: "https://umschool.net/free/probniki/oge/english/",
    lessons: "https://interneturok.ru/h/biblioteka/angliiskii-iazyk/9-klass",
    lessonsLabel: "Видеоуроки по английскому"
  },
  "Физика": {
    trainer: "https://phys-oge.sdamgia.ru/prob_catalog",
    codifier: "https://umschool.net/journal/oge/kodifikator-oge-po-fizike-2027-chto-eto-i-kak-im-polzovatsya/",
    probniki: "https://umschool.net/free/probniki/oge/physics/",
    lessons: "https://interneturok.ru/h/biblioteka/fizika/9-klass",
    lessonsLabel: "Видеоуроки по физике"
  },
  "Информатика": {
    trainer: "https://inf-oge.sdamgia.ru/prob_catalog",
    codifier: "https://umschool.net/journal/oge/kodifikator-oge-po-informatike-2027-chto-eto-i-kak-im-polzovatsya/",
    probniki: "https://umschool.net/free/probniki/oge/informatics/",
    lessons: "https://interneturok.ru/h/biblioteka/informatika/9-klass",
    lessonsLabel: "Видеоуроки по информатике"
  },
  "История": {
    trainer: "https://hist-oge.sdamgia.ru/prob_catalog",
    codifier: "https://umschool.net/journal/oge/kodifikator-oge-po-istorii-2027-chto-eto-i-kak-im-polzovatsya/",
    probniki: "https://umschool.net/free/probniki/oge/history/",
    lessons: "https://interneturok.ru/h/biblioteka/istoriia/9-klass",
    lessonsLabel: "Видеоуроки по истории"
  },
  "Химия": {
    trainer: "https://chem-oge.sdamgia.ru/prob_catalog",
    codifier: "https://umschool.net/journal/oge/kodifikator-oge-po-himii-2027-chto-eto-i-kak-im-polzovatsya/",
    probniki: "https://umschool.net/free/probniki/oge/chemistry/",
    lessons: "https://interneturok.ru/h/biblioteka/khimiia/9-klass",
    lessonsLabel: "Видеоуроки по химии"
  },
  "Биология": {
    trainer: "https://bio-oge.sdamgia.ru/prob_catalog",
    codifier: "https://umschool.net/journal/oge/kodifikator-oge-po-biologii-2027-chto-eto-i-kak-im-polzovatsya/",
    probniki: "https://umschool.net/free/probniki/oge/biology/",
    lessons: "https://interneturok.ru/h/biblioteka/biologiia/9-klass",
    lessonsLabel: "Видеоуроки по биологии"
  }
};

/* Главные изменения ОГЭ-2027 по утверждённым материалам ФИПИ. */
const OGE_CHANGES = [
  { subject: "История", text: "23 задания вместо 24: исключено задание 21, максимум — 35 первичных баллов." },
  { subject: "Химия", text: "23 задания: 19 с кратким ответом и 4 с развёрнутым." },
  { subject: "Информатика", text: "16 заданий: 10 с кратким ответом и 6 практических за компьютером." },
  { subject: "Русский", text: "13 заданий; обновлены критерии оценивания сочинения." },
  { subject: "Физика", text: "Уточнены критерии задания 17 — экспериментальной части." },
  { subject: "Математика", text: "25 заданий: 19 с кратким ответом и 6 с развёрнутым решением." }
];

/* Заготовки ответов участников в демо-чате. */
const CHAT_REPLIES = [
  "Согласен, давай разберём это на созвоне в четверг.",
  "Я нашёл конспект по этой теме — скину ссылку в материалы.",
  "Могу в 19:00, если всем удобно.",
  "Давайте начнём с заданий из второй части.",
  "У меня получился другой ответ, давай сверим решения.",
  "Тогда закрепляю за собой первую половину темы."
];
