
// Элементы страницы
const math = document.getElementById("math");
const javascript = document.getElementById("javascript");
const english = document.getElementById("english");

const mathTime = document.getElementById("mathTime");
const javascriptTime = document.getElementById("javascriptTime");
const englishTime = document.getElementById("englishTime");

const diary = document.getElementById("diary");
const saveButton = document.getElementById("save");

const selectedDate = document.getElementById("selectedDate");
const prevDay = document.getElementById("prevDay");
const nextDay = document.getElementById("nextDay");
const todayButton = document.getElementById("today");

const progressText = document.getElementById("progressText");
const progressBar = document.getElementById("progressBar");

const totalTime = document.getElementById("totalTime");
const timePercent = document.getElementById("timePercent");
const timeProgressBar = document.getElementById("timeProgressBar");

// Дневная цель в минутах
let settings = JSON.parse(
    localStorage.getItem("studySettings") || "{}"
);

let dailyGoal = Math.min(
    1440,
    Math.max(1, Math.floor(Number(settings.dailyGoal) || 90))
);

let restDays = Array.isArray(settings.restDays)
    ? settings.restDays
    : [];

// Форматирование даты
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Форматирование времени
function formatTime(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    if (hours === 0) {
        return `${mins} мин`;
    }

    return `${hours} ч ${mins} мин`;
}

// Проверка введённого времени
function validMinutes(value) {
    return Math.min(
        1440,
        Math.max(0, Math.floor(Number(value) || 0))
    );
}

// Загружаем историю
let history = JSON.parse(
    localStorage.getItem("studyHistory") || "{}"
);

// Текущая дата
let currentDate = formatDate(new Date());
selectedDate.value = currentDate;

// Обновляем статистику
function updateProgress() {
    const completed = [math, javascript, english]
        .filter(item => item.checked).length;

    progressText.textContent =
        `Выполнено: ${completed} из 3`;

    progressBar.style.width =
        `${completed / 3 * 100}%`;

    const total =
        validMinutes(mathTime.value) +
        validMinutes(javascriptTime.value) +
        validMinutes(englishTime.value);

    const percent = Math.round(total / dailyGoal * 100);

    totalTime.textContent = formatTime(total);
    timePercent.textContent = `${percent}%`;

    timeProgressBar.style.width =
        `${Math.min(percent, 100)}%`;
}

// Загружаем выбранный день
function loadDay() {
    const data = history[currentDate] || {};

    math.checked = data.math || false;
    javascript.checked = data.javascript || false;
    english.checked = data.english || false;

    mathTime.value = validMinutes(data.mathTime);
    javascriptTime.value = validMinutes(data.javascriptTime);
    englishTime.value = validMinutes(data.englishTime);

    diary.value = data.diary || "";

    updateProgress();
}

// Сохраняем выбранный день
function saveDay() {
    history[currentDate] = {
        math: math.checked,
        javascript: javascript.checked,
        english: english.checked,

        mathTime: validMinutes(mathTime.value),
        javascriptTime: validMinutes(javascriptTime.value),
        englishTime: validMinutes(englishTime.value),

        diary: diary.value
    };

    localStorage.setItem(
        "studyHistory",
        JSON.stringify(history)
    );

    updateProgress();
}

// Сохранение галочек
math.addEventListener("change", saveDay);
javascript.addEventListener("change", saveDay);
english.addEventListener("change", saveDay);

// Сохранение времени
const timeInputs = [
    mathTime,
    javascriptTime,
    englishTime
];

timeInputs.forEach(function (input) {
    input.addEventListener("input", saveDay);

    input.addEventListener("change", function () {
        input.value = validMinutes(input.value);
        saveDay();
    });
});

// Сохранение дневника
diary.addEventListener("input", saveDay);

saveButton.addEventListener("click", function () {
    saveDay();
});

// Переключение дней
function changeDay(amount) {
    const date = new Date(currentDate + "T12:00:00");

    date.setDate(date.getDate() + amount);

    currentDate = formatDate(date);
    selectedDate.value = currentDate;

    loadDay();
}

prevDay.addEventListener("click", function () {
    changeDay(-1);
});

nextDay.addEventListener("click", function () {
    changeDay(1);
});

todayButton.addEventListener("click", function () {
    currentDate = formatDate(new Date());
    selectedDate.value = currentDate;

    loadDay();
});

selectedDate.addEventListener("change", function () {
    if (!selectedDate.value) {
        selectedDate.value = currentDate;
        return;
    }

    currentDate = selectedDate.value;
    loadDay();
});

// Запуск приложения
loadDay();

// ============================
// КАЛЕНДАРЬ ОБУЧЕНИЯ
// ============================

const calendarDays = document.getElementById("calendarDays");
const monthYear = document.getElementById("monthYear");
const prevMonth = document.getElementById("prevMonth");
const nextMonth = document.getElementById("nextMonth");

let calendarDate = new Date(currentDate + "T12:00:00");
calendarDate.setDate(1);

// Определяем количество выполненных задач
function getCompletedTasks(data) {
    if (!data) return 0;

    return Number(Boolean(data.math)) +
           Number(Boolean(data.javascript)) +
           Number(Boolean(data.english));
}

// Определяем дату начала обучения
function getStartDate() {
    const dates = Object.keys(history).filter(date => date <= formatDate(new Date())).sort();

    return dates.length > 0
        ? dates[0]
        : formatDate(new Date());
}

// Создаём календарь
function renderCalendar() {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    const today = formatDate(new Date());
    const startDate = getStartDate();

    monthYear.textContent =
        calendarDate.toLocaleDateString("ru-RU", {
            month: "long",
            year: "numeric"
        });

    calendarDays.innerHTML = "";

    // Определяем первый день месяца
    const firstDay =
        (new Date(year, month, 1).getDay() + 6) % 7;

    // Количество дней в месяце
    const daysInMonth =
        new Date(year, month + 1, 0).getDate();

    // Добавляем пустые ячейки
    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");
        calendarDays.appendChild(empty);
    }

    // Создаём кнопки дней
    for (let day = 1; day <= daysInMonth; day++) {
        const date = formatDate(
            new Date(year, month, day)
        );

        const button = document.createElement("button");

        button.className = "calendar-day";
        button.textContent = day;

        const data = history[date];
        const completed = getCompletedTasks(data);

        // Определяем цвет дня
        const weekday = new Date(
    date + "T12:00:00"
).getDay();

if (completed === 3) {

    button.classList.add("completed");

} else if (completed > 0 || getDayMinutes(data) > 0) {

    button.classList.add("partial");

} else if (restDays.includes(weekday)) {

    button.classList.add("rest");

} else if (date < today && date >= startDate) {

    button.classList.add("missed");

}

        // Отмечаем сегодняшний день
        if (date === today) {
            button.classList.add("today");
        }

        // Отмечаем выбранный день
        if (date === currentDate) {
            button.classList.add("selected");
        }

        // Переходим к выбранному дню
        button.addEventListener("click", function () {
            currentDate = date;
            selectedDate.value = date;

            loadDay();
            renderCalendar();
        });

        calendarDays.appendChild(button);
    }
}

// Предыдущий месяц
prevMonth.addEventListener("click", function () {
    calendarDate.setMonth(
        calendarDate.getMonth() - 1
    );

    renderCalendar();
});

// Следующий месяц
nextMonth.addEventListener("click", function () {
    calendarDate.setMonth(
        calendarDate.getMonth() + 1
    );

    renderCalendar();
});

// Синхронизация календаря с выбранной датой
function syncCalendar() {
    calendarDate = new Date(
        currentDate + "T12:00:00"
    );

    calendarDate.setDate(1);

    renderCalendar();
}

// Обновляем календарь при изменении данных
[math, javascript, english].forEach(function (item) {
    item.addEventListener("change", renderCalendar);
});

diary.addEventListener("input", renderCalendar);

timeInputs.forEach(function (item) {
    item.addEventListener("input", renderCalendar);
});

saveButton.addEventListener("click", renderCalendar);

// Синхронизация при переключении даты
prevDay.addEventListener("click", syncCalendar);
nextDay.addEventListener("click", syncCalendar);
todayButton.addEventListener("click", syncCalendar);
selectedDate.addEventListener("change", syncCalendar);

// Первоначальное отображение календаря
renderCalendar();

// ============================
// СТАТИСТИКА ОБУЧЕНИЯ
// ============================

let analyticsPeriod = "week";

const periodButtons =
    document.querySelectorAll("[data-period]");

// Определяем начало выбранного периода
function getPeriodStart() {
    const date = new Date();

    date.setHours(12, 0, 0, 0);

    if (analyticsPeriod === "week") {
        date.setDate(date.getDate() - 6);
    }

    if (analyticsPeriod === "month") {
        date.setDate(1);
    }

    if (analyticsPeriod === "year") {
        date.setMonth(0, 1);
    }

    if (analyticsPeriod === "all") {
        return getStartDate();
    }

    return formatDate(date);
}

// Общее время за один день
function getDayMinutes(data) {
    if (!data) return 0;

    return validMinutes(data.mathTime) +
           validMinutes(data.javascriptTime) +
           validMinutes(data.englishTime);
}

// Основная функция статистики
function renderAnalytics() {
    const start = getPeriodStart();
    const end = formatDate(new Date());

    const records = Object.entries(history)
        .filter(([date]) => {
            return date >= start && date <= end;
        });

    let mathMinutes = 0;
    let jsMinutes = 0;
    let englishMinutes = 0;

    let active = 0;
    let completed = 0;

    records.forEach(([date, data]) => {
        mathMinutes += validMinutes(data.mathTime);
        jsMinutes += validMinutes(data.javascriptTime);
        englishMinutes += validMinutes(data.englishTime);

        if (
            getDayMinutes(data) > 0 ||
            getCompletedTasks(data) > 0
        ) {
            active++;
        }

        if (getCompletedTasks(data) === 3) {
            completed++;
        }
    });

    const total =
        mathMinutes + jsMinutes + englishMinutes;

    const average = active > 0
        ? Math.round(total / active)
        : 0;

    document.getElementById("analyticsTotal")
        .textContent = formatTime(total);

    document.getElementById("activeDays")
        .textContent = active;

    document.getElementById("completedDays")
        .textContent = completed;

    document.getElementById("averageTime")
        .textContent = formatTime(average);

    renderSubjectChart([
        {
            name: "Математика",
            minutes: mathMinutes,
            color: "#60a5fa"
        },
        {
            name: "JavaScript",
            minutes: jsMinutes,
            color: "#fbbf24"
        },
        {
            name: "Английский",
            minutes: englishMinutes,
            color: "#34d399"
        }
    ], total);

    renderActivityChart(start, end);
}

// Распределение времени по предметам
function renderSubjectChart(subjects, total) {
    const container =
        document.getElementById("subjectChart");

    container.innerHTML = "";

    subjects.forEach(subject => {
        const percent = total > 0
            ? subject.minutes / total * 100
            : 0;

        const row = document.createElement("div");

        row.className = "subject-chart-row";

        row.innerHTML = `
            <div class="subject-chart-label">
                <span>${subject.name}</span>
                <span>
                    ${formatTime(subject.minutes)}
                    (${Math.round(percent)}%)
                </span>
            </div>

            <div class="subject-chart-track">
                <div
                    class="subject-chart-fill"
                    style="
                        width: ${percent}%;
                        background-color: ${subject.color};
                    ">
                </div>
            </div>
        `;

        container.appendChild(row);
    });
}

// График активности
function renderActivityChart(start, end) {
    const container =
        document.getElementById("activityChart");

    container.innerHTML = "";

    const groups = {};

    const groupByMonth =
        analyticsPeriod === "year" ||
        analyticsPeriod === "all";

    const date = new Date(start + "T12:00:00");

    // Создаём группы, включая дни без занятий
    while (formatDate(date) <= end) {
        const key = formatDate(date);

        const group = groupByMonth
            ? key.slice(0, 7)
            : key;

        if (!(group in groups)) {
            groups[group] = 0;
        }

        groups[group] += getDayMinutes(history[key]);

        date.setDate(date.getDate() + 1);
    }

    const values = Object.values(groups);

    const max = Math.max(1, ...values);

    Object.entries(groups).forEach(([key, minutes]) => {
        const height = minutes / max * 100;

        const label = groupByMonth
            ? key.slice(5, 7) + "." + key.slice(0, 4)
            : key.slice(8, 10) + "." + key.slice(5, 7);

        const column = document.createElement("div");

        column.className = "activity-column";

        column.innerHTML = `
            <span class="activity-value">
                ${minutes}
            </span>

            <div class="activity-track">
                <div
                    class="activity-bar"
                    style="height: ${height}%"
                    title="${formatTime(minutes)}">
                </div>
            </div>

            <span class="activity-label">
                ${label}
            </span>
        `;

        container.appendChild(column);
    });
}

// Переключение периода
periodButtons.forEach(button => {
    button.addEventListener("click", function () {
        analyticsPeriod = button.dataset.period;

        periodButtons.forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        renderAnalytics();
    });
});

// Обновляем статистику при изменении данных
[math, javascript, english].forEach(item => {
    item.addEventListener("change", renderAnalytics);
});

timeInputs.forEach(item => {
    item.addEventListener("input", renderAnalytics);
    item.addEventListener("change", renderAnalytics);
});

saveButton.addEventListener("click", renderAnalytics);

// Выбираем неделю при запуске
document.querySelector('[data-period="week"]')
    .classList.add("active");

// Первоначальная загрузка статистики
renderAnalytics();

// ============================
// УЧЕБНАЯ ПРОГРАММА
// ============================

const roadmapData = {

    math: {
        title: "Математика",
        color: "#60a5fa",

        groups: [
            {
                name: "Арифметика",
                resource: "Виленкин — Математика, 5–6 классы",
                topics: [
                    "Натуральные числа",
                    "Арифметические действия",
                    "Порядок выполнения действий",
                    "Признаки делимости",
                    "Простые и составные числа",
                    "НОД и НОК",
                    "Обыкновенные дроби",
                    "Десятичные дроби",
                    "Отрицательные числа",
                    "Рациональные числа",
                    "Отношения и пропорции",
                    "Проценты",
                    "Текстовые задачи"
                ]
            },
            {
                name: "Элементарная алгебра",
                resource: "Макарычев — Алгебра, 7–9 классы",
                topics: [
                    "Алгебраические выражения",
                    "Степени",
                    "Одночлены",
                    "Многочлены",
                    "Формулы сокращённого умножения",
                    "Разложение на множители",
                    "Алгебраические дроби",
                    "Квадратные корни",
                    "Линейные уравнения",
                    "Квадратные уравнения",
                    "Теорема Виета",
                    "Системы уравнений",
                    "Неравенства",
                    "Системы неравенств"
                ]
            },
            {
                name: "Планиметрия",
                resource: "Атанасян — Геометрия, 7–9 классы",
                topics: [
                    "Основные геометрические понятия",
                    "Углы и параллельные прямые",
                    "Треугольники",
                    "Признаки равенства треугольников",
                    "Подобие треугольников",
                    "Теорема Пифагора",
                    "Четырёхугольники",
                    "Многоугольники",
                    "Окружность и круг",
                    "Вписанные и описанные фигуры",
                    "Площади фигур",
                    "Векторы на плоскости",
                    "Геометрические доказательства"
                ]
            },
            {
                name: "Углублённая алгебра",
                resource: "Мордкович — Алгебра и начала анализа",
                topics: [
                    "Понятие функции",
                    "Область определения и значений",
                    "Свойства функций",
                    "Линейная функция",
                    "Квадратичная функция",
                    "Степенная функция",
                    "Преобразования графиков",
                    "Арифметическая прогрессия",
                    "Геометрическая прогрессия",
                    "Показательные функции",
                    "Логарифмы",
                    "Тригонометрические функции",
                    "Тригонометрические формулы",
                    "Тригонометрические уравнения",
                    "Тригонометрические неравенства"
                ]
            },
            {
                name: "Стереометрия",
                resource: "Атанасян — Геометрия, 10–11 классы",
                topics: [
                    "Аксиомы стереометрии",
                    "Прямые и плоскости",
                    "Параллельность",
                    "Перпендикулярность",
                    "Углы и расстояния",
                    "Призмы",
                    "Пирамиды",
                    "Правильные многогранники",
                    "Цилиндр",
                    "Конус",
                    "Шар и сфера",
                    "Сечения пространственных тел",
                    "Площади поверхностей",
                    "Объёмы тел",
                    "Вписанные и описанные тела"
                ]
            },
            {
                name: "Математическая логика",
                resource: "Введение в математическую логику",
                topics: [
                    "Множества",
                    "Операции над множествами",
                    "Высказывания",
                    "Логические операции",
                    "Кванторы",
                    "Прямое доказательство",
                    "Доказательство от противного",
                    "Математическая индукция"
                ]
            },
            {
                name: "Математический анализ",
                resource: "Фихтенгольц и сборник Демидовича",
                topics: [
                    "Числовые последовательности",
                    "Предел последовательности",
                    "Предел функции",
                    "Непрерывность",
                    "Производная",
                    "Дифференциал",
                    "Исследование функций",
                    "Неопределённый интеграл",
                    "Определённый интеграл",
                    "Несобственные интегралы",
                    "Числовые ряды",
                    "Степенные ряды",
                    "Ряд Тейлора",
                    "Функции нескольких переменных",
                    "Кратные интегралы",
                    "Криволинейные интегралы"
                ]
            },
            {
                name: "Линейная алгебра",
                resource: "Кострикин — Введение в алгебру",
                topics: [
                    "Матрицы",
                    "Определители",
                    "Метод Гаусса",
                    "Системы линейных уравнений",
                    "Векторные пространства",
                    "Базис и размерность",
                    "Линейные операторы",
                    "Собственные значения и векторы",
                    "Квадратичные формы"
                ]
            },
            {
                name: "Высшая математика",
                resource: "Литература по отдельным дисциплинам",
                topics: [
                    "Дифференциальные уравнения",
                    "Комплексный анализ",
                    "Комбинаторика",
                    "Теория вероятностей",
                    "Математическая статистика",
                    "Дискретная математика",
                    "Численные методы"
                ]
            },
            {
                name: "Продвинутая математика",
                resource: "Университетские курсы и монографии",
                topics: [
                    "Теория чисел",
                    "Абстрактная алгебра",
                    "Группы, кольца и поля",
                    "Топология",
                    "Теория меры",
                    "Функциональный анализ",
                    "Математическое моделирование"
                ]
            }
        ]
    },

    js: {
        title: "JavaScript",
        color: "#fbbf24",

        groups: [
            {
                name: "Основы JavaScript",
                resource: "https://learn.javascript.ru/",
                topics: [
                    "Синтаксис JavaScript",
                    "Переменные let и const",
                    "Типы данных",
                    "Преобразование типов",
                    "Арифметические операторы",
                    "Операторы сравнения",
                    "Логические операторы",
                    "Условия if и else",
                    "Конструкция switch",
                    "Циклы for и while",
                    "Функции",
                    "Стрелочные функции",
                    "Область видимости"
                ]
            },
            {
                name: "Массивы и объекты",
                resource: "https://learn.javascript.ru/",
                topics: [
                    "Массивы",
                    "Методы массивов",
                    "Объекты",
                    "Методы объектов",
                    "Деструктуризация",
                    "Spread и Rest",
                    "Map и Set",
                    "JSON",
                    "Обработка ошибок"
                ]
            },
            {
                name: "HTML и CSS",
                resource: "https://developer.mozilla.org/",
                topics: [
                    "Структура HTML",
                    "Семантические теги",
                    "Формы и поля ввода",
                    "Селекторы CSS",
                    "Блочная модель",
                    "Flexbox",
                    "CSS Grid",
                    "Адаптивный дизайн"
                ]
            },
            {
                name: "JavaScript в браузере",
                resource: "https://learn.javascript.ru/",
                topics: [
                    "DOM",
                    "Поиск элементов",
                    "Изменение элементов",
                    "Создание элементов",
                    "События",
                    "Формы",
                    "localStorage",
                    "Работа с датами",
                    "Таймеры",
                    "Проект Alpha Study"
                ]
            },
            {
                name: "Алгоритмы и структуры данных",
                resource: "Адитья Бхаргава — Грокаем алгоритмы",
                topics: [
                    "Сложность алгоритмов",
                    "Линейный поиск",
                    "Бинарный поиск",
                    "Сортировки",
                    "Рекурсия",
                    "Стек",
                    "Очередь",
                    "Связные списки",
                    "Деревья",
                    "Графы"
                ]
            },
            {
                name: "Продвинутый JavaScript",
                resource: "https://learn.javascript.ru/",
                topics: [
                    "Замыкания",
                    "Контекст this",
                    "Прототипы",
                    "Классы",
                    "Наследование",
                    "Модули",
                    "Promise",
                    "Async и Await",
                    "Fetch API",
                    "Event Loop"
                ]
            },
            {
                name: "Инструменты разработчика",
                resource: "https://github.com/",
                topics: [
                    "Терминал",
                    "Git",
                    "GitHub",
                    "npm",
                    "Отладка",
                    "Тестирование",
                    "Vite"
                ]
            },
            {
                name: "Frontend-разработка",
                resource: "https://react.dev/",
                topics: [
                    "React",
                    "Компоненты",
                    "Props",
                    "State",
                    "Hooks",
                    "Маршрутизация",
                    "TypeScript",
                    "Frontend-проект"
                ]
            },
            {
                name: "Backend-разработка",
                resource: "https://nodejs.org/",
                topics: [
                    "Node.js",
                    "HTTP",
                    "Express",
                    "REST API",
                    "SQL",
                    "Базы данных",
                    "Аутентификация",
                    "Безопасность",
                    "Fullstack-проект"
                ]
            }
        ]
    },

    english: {
        title: "Английский язык",
        color: "#34d399",

        groups: [
            {
                name: "A1 — Beginner",
                resource: "Essential Grammar in Use",
                topics: [
                    "Алфавит и произношение",
                    "Личные местоимения",
                    "Глагол to be",
                    "Артикли",
                    "Множественное число",
                    "Притяжательные местоимения",
                    "Present Simple",
                    "Present Continuous",
                    "There is и There are",
                    "Вопросительные предложения",
                    "Отрицательные предложения",
                    "Базовая лексика",
                    "Аудирование A1",
                    "Разговорная практика A1"
                ]
            },
            {
                name: "A2 — Elementary",
                resource: "Essential Grammar in Use",
                topics: [
                    "Past Simple",
                    "Past Continuous",
                    "Future Simple",
                    "Be going to",
                    "Present Perfect",
                    "Модальные глаголы",
                    "Степени сравнения",
                    "Исчисляемые существительные",
                    "Предлоги",
                    "Чтение текстов A2",
                    "Аудирование A2",
                    "Разговорная практика A2"
                ]
            },
            {
                name: "B1 — Intermediate",
                resource: "English Grammar in Use",
                topics: [
                    "Система английских времён",
                    "Past Perfect",
                    "Present Perfect Continuous",
                    "Пассивный залог",
                    "Условные предложения",
                    "Косвенная речь",
                    "Герундий и инфинитив",
                    "Фразовые глаголы",
                    "Чтение книг",
                    "Письменная речь B1",
                    "Аудирование B1",
                    "Разговорная практика B1"
                ]
            },
            {
                name: "B2 — Upper-Intermediate",
                resource: "English Vocabulary in Use",
                topics: [
                    "Сложные грамматические конструкции",
                    "Расширенная лексика",
                    "Устная аргументация",
                    "Просмотр лекций на английском",
                    "Чтение технической документации",
                    "Написание эссе",
                    "Аудирование B2",
                    "Разговорная практика B2"
                ]
            },
            {
                name: "C1 — Advanced",
                resource: "Advanced Grammar in Use",
                topics: [
                    "Продвинутая грамматика",
                    "Академическая лексика",
                    "Научная терминология",
                    "Чтение научных статей",
                    "Академическое письмо",
                    "Понимание сложных лекций",
                    "Свободное аргументированное общение",
                    "Комплексная проверка уровня C1"
                ]
            },
            {
                name: "Профессиональный английский",
                resource: "https://developer.mozilla.org/",
                topics: [
                    "Математическая терминология",
                    "Терминология программирования",
                    "Чтение документации JavaScript",
                    "Объяснение математических задач",
                    "Написание документации проектов",
                    "Изучение университетских курсов"
                ]
            }
        ]
    }
};

// ============================
// ЛОГИКА ДОРОЖНОЙ КАРТЫ
// ============================

let roadmapSubject = "math";

let roadmapCompleted = JSON.parse(
    localStorage.getItem("roadmapCompleted") || "{}"
);

const roadmapContent =
    document.getElementById("roadmapContent");

const roadmapTitle =
    document.getElementById("roadmapTitle");

const roadmapProgressText =
    document.getElementById("roadmapProgressText");

const roadmapProgressBar =
    document.getElementById("roadmapProgressBar");

const roadmapButtons =
    document.querySelectorAll("[data-subject]");

// Сохраняем освоенные темы
function saveRoadmap() {
    localStorage.setItem(
        "roadmapCompleted",
        JSON.stringify(roadmapCompleted)
    );
}

// Подсчитываем общий прогресс
function updateRoadmapProgress() {
    const subject = roadmapData[roadmapSubject];

    let total = 0;
    let completed = 0;

    subject.groups.forEach((group, groupIndex) => {
        group.topics.forEach((topic, topicIndex) => {
            const id =
                `${roadmapSubject}-${groupIndex}-${topicIndex}`;

            total++;

            if (roadmapCompleted[id]) {
                completed++;
            }
        });
    });

    const percent = total > 0
        ? Math.round(completed / total * 100)
        : 0;

    roadmapProgressText.textContent =
        `Освоено: ${completed} из ${total} тем (${percent}%)`;

    roadmapProgressBar.style.width = `${percent}%`;

    roadmapProgressBar.style.backgroundColor =
        subject.color;
}

// Отображаем учебную программу
function renderRoadmap() {
    const subject = roadmapData[roadmapSubject];

    roadmapTitle.textContent = subject.title;
    roadmapTitle.style.color = subject.color;

    roadmapContent.innerHTML = "";

    subject.groups.forEach((group, groupIndex) => {

        const details = document.createElement("details");
        details.className = "roadmap-group";

        if (groupIndex === 0) {
            details.open = true;
        }

        const summary = document.createElement("summary");

        summary.append(
            `${groupIndex + 1}. ${group.name}`
        );

        const count = document.createElement("span");
        count.className = "group-count";

        function updateGroupCount() {
            const completed = group.topics.filter(
                (topic, topicIndex) => {
                    const id =
                        `${roadmapSubject}-${groupIndex}-${topicIndex}`;

                    return roadmapCompleted[id];
                }
            ).length;

            count.textContent =
                `${completed}/${group.topics.length}`;
        }

        updateGroupCount();

        summary.appendChild(count);
        details.appendChild(summary);

        const topicsContainer =
            document.createElement("div");

        topicsContainer.className = "roadmap-topics";

        group.topics.forEach((topic, topicIndex) => {

            const id =
                `${roadmapSubject}-${groupIndex}-${topicIndex}`;

            const label = document.createElement("label");
            label.className = "roadmap-topic";

            const checkbox =
                document.createElement("input");

            checkbox.type = "checkbox";
            checkbox.checked = Boolean(roadmapCompleted[id]);

            const text = document.createElement("span");
            text.textContent = topic;

            if (checkbox.checked) {
                label.classList.add("done");
            }

            checkbox.addEventListener("change", function () {

                roadmapCompleted[id] = checkbox.checked;

                label.classList.toggle(
                    "done",
                    checkbox.checked
                );

                saveRoadmap();
                updateGroupCount();
                updateRoadmapProgress();
            });

            label.appendChild(checkbox);
            label.appendChild(text);

            topicsContainer.appendChild(label);
        });

        // Учебные материалы
        const resource = document.createElement("div");
        resource.className = "roadmap-resource";

        resource.append("Учебный материал: ");

        if (group.resource.startsWith("https://")) {

            const link = document.createElement("a");

            link.href = group.resource;
            link.textContent = group.resource;
            link.target = "_blank";
            link.rel = "noopener noreferrer";

            resource.appendChild(link);

        } else {

            resource.append(group.resource);
        }

        topicsContainer.appendChild(resource);
        details.appendChild(topicsContainer);

        roadmapContent.appendChild(details);
    });

    updateRoadmapProgress();
}

// Переключение предметов
roadmapButtons.forEach(button => {

    button.addEventListener("click", function () {

        roadmapSubject = button.dataset.subject;

        roadmapButtons.forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        renderRoadmap();
    });
});

// Начальное отображение
document.querySelector('[data-subject="math"]')
    .classList.add("active");

renderRoadmap();

// ============================
// НАСТРОЙКИ
// ============================

const goalInput = document.getElementById("goalInput");

const restInputs =
    document.querySelectorAll("[data-rest]");

const saveSettingsButton =
    document.getElementById("saveSettings");

const dailyGoalDisplay =
    document.getElementById("dailyGoalDisplay");

// Загружаем настройки
function loadSettings() {

    goalInput.value = dailyGoal;

    dailyGoalDisplay.textContent =
        `${dailyGoal} мин`;

    restInputs.forEach(input => {

        input.checked = restDays.includes(
            Number(input.dataset.rest)
        );

    });
}

// Сохраняем настройки
saveSettingsButton.addEventListener("click", function () {

    const value = Number(goalInput.value);

    if (
        !Number.isInteger(value) ||
        value < 1 ||
        value > 1440
    ) {
        alert("Введи целое число от 1 до 1440.");
        return;
    }

    dailyGoal = value;

    restDays = Array.from(restInputs)
        .filter(input => input.checked)
        .map(input => Number(input.dataset.rest));

    settings = {
    dailyGoal: dailyGoal,
    restDays: restDays,
    subjectGoals: {
        math: Number(document.getElementById("mathGoal").value),
        javascript: Number(document.getElementById("javascriptGoal").value),
        english: Number(document.getElementById("englishGoal").value)
    }
};

    localStorage.setItem(
        "studySettings",
        JSON.stringify(settings)
    );

    loadSettings();
    updateProgress();
    renderCalendar();



});

// ============================
// ЭКСПОРТ ДАННЫХ
// ============================

document.getElementById("exportData")
    .addEventListener("click", function () {

        const backup = {
            pomodoroHistory: pomodoroHistory,
            app: "Alpha Study",
            version: "1.0",
            exportedAt: new Date().toISOString(),

            studyHistory: history,

            roadmapCompleted: roadmapCompleted,

            studySettings: {
    ...settings,
    dailyGoal: dailyGoal,
    restDays: restDays
}
        };

        const json = JSON.stringify(
            backup,
            null,
            4
        );

        const blob = new Blob(
            [json],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;

        link.download =
            `AlphaStudy-backup-${formatDate(new Date())}.json`;

        document.body.appendChild(link);

        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);

    });

// ============================
// ПРОВЕРКА РЕЗЕРВНОЙ КОПИИ
// ============================

function isRecord(value) {
    return value !== null &&
        typeof value === "object" &&
        !Array.isArray(value);
}

function validDateKey(date) {
    return /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        Number(date.slice(0, 4)) >= 1900 &&
        formatDate(new Date(date + "T12:00:00")) === date;
}

function isValidBackup(data) {

    if (
        !isRecord(data) ||
        data.app !== "Alpha Study" ||
        data.version !== "1.0" ||
        !isRecord(data.studyHistory) ||
        !isRecord(data.roadmapCompleted) ||
        !isRecord(data.studySettings)
    ) {
        return false;
    }

    const validHistory = Object.entries(
        data.studyHistory
    ).every(([date, record]) => {

        return validDateKey(date) &&
            isRecord(record) &&
            ["math", "javascript", "english"].every(
                key => typeof record[key] === "boolean"
            ) &&
            typeof record.diary === "string" &&
            ["mathTime", "javascriptTime", "englishTime"].every(
                key => record[key] === undefined ||
                    (
                        Number.isInteger(record[key]) &&
                        record[key] >= 0 &&
                        record[key] <= 1440
                    )
            );

    });

    const validRoadmap = Object.values(
        data.roadmapCompleted
    ).every(value => typeof value === "boolean");

    const goal = data.studySettings.dailyGoal;
    const days = data.studySettings.restDays;

    const validSettings =
        Number.isInteger(goal) &&
        goal >= 1 &&
        goal <= 1440 &&
        Array.isArray(days) &&
        days.every(day =>
            Number.isInteger(day) &&
            day >= 0 &&
            day <= 6
        );

    const goals = data.studySettings.subjectGoals;
    const validGoals = goals === undefined || (isRecord(goals) &&
        [goals.math, goals.javascript, goals.english].every(v => Number.isInteger(v) && v >= 0 && v <= 1440) &&
        goals.math + goals.javascript + goals.english === goal);
    const validPomodoro = isRecord(data.pomodoroHistory) && Object.entries(data.pomodoroHistory).every(([date, record]) =>
        validDateKey(date) && isRecord(record) && Number.isSafeInteger(record.sessions) && record.sessions >= 0 &&
        Number.isSafeInteger(record.minutes) && record.minutes >= 0);
    return validHistory && validRoadmap && validSettings && validGoals && validPomodoro;
}

// ============================
// ИМПОРТ ДАННЫХ
// ============================

const importFile =
    document.getElementById("importFile");

document.getElementById("importData")
    .addEventListener("click", function () {

        importFile.click();

    });

importFile.addEventListener("change", async function () {

    const file = importFile.files[0];

    if (!file) return;

    const keys = [
    "studyHistory",
    "roadmapCompleted",
    "studySettings",
    "pomodoroHistory"
];

    const previous = keys.map(
        key => localStorage.getItem(key)
    );

    let writing = false;

    try {

        const text = await file.text();

        const backup = JSON.parse(text);
        if (isRecord(backup)) backup.pomodoroHistory ??= {};

        if (!isValidBackup(backup)) {
            throw new Error("Неверный формат файла.");
        }

        const confirmed = confirm(
            "Импорт заменит текущие данные. Продолжить?"
        );
        if (!confirmed) return;

        writing = true;

        keys.forEach(key => {

            localStorage.setItem(
                key,
                JSON.stringify(backup[key])
            );

        });

        writing = false;



        location.reload();

    } catch (error) {

        if (writing) {
            try {
                keys.forEach((key, index) => {
                    if (previous[index] === null) {
                        localStorage.removeItem(key);
                    } else {
                        localStorage.setItem(
                            key,
                            previous[index]
                        );
                    }
                });
            } catch (restoreError) {
                alert("Не удалось полностью восстановить прежние данные.");
            }
        }

        alert("Ошибка импорта: " + error.message);

    } finally {

        importFile.value = "";

    }

});

// ============================
// СБРОС ДАННЫХ
// ============================

document.getElementById("resetData")
    .addEventListener("click", function () {

        const answer = prompt(
            "Для удаления всех данных напиши УДАЛИТЬ"
        );

        if (answer !== "УДАЛИТЬ") {
            return;
        }

        const keys = [
            "studyHistory",
            "roadmapCompleted",
            "studySettings",
            "pomodoroHistory",
            "activePage",
            "math",
            "javascript",
            "english",
            "diary"
        ];

        keys.forEach(key => {

            localStorage.removeItem(key);

        });

        location.reload();

    });

// Первоначальная загрузка настроек
loadSettings();

// ============================
// ALPHA STUDY 2.0
// НАВИГАЦИЯ
// ============================

const appMain = document.querySelector("main");

const navigationButtons =
    document.querySelectorAll(".nav-button");

const pageConfig = [
    {
    id: "pomodoro",
    title: "Pomodoro",
    description: "Управление временем и концентрацией"
},
    {
        id: "home",
        title: "Главная",
        description: "Твой ежедневный учебный план"
    },
    {
        id: "calendar",
        title: "Календарь",
        description: "История и регулярность обучения"
    },
    {
        id: "diary",
        title: "Дневник",
        description: "Твои записи и результаты занятий"
    },
    {
        id: "analytics",
        title: "Статистика",
        description: "Анализ учебной активности"
    },
    {
        id: "roadmap",
        title: "Дорожная карта",
        description: "Твой индивидуальный путь обучения"
    },
    {
        id: "settings",
        title: "Настройки",
        description: "Управление приложением и данными"
    }
];

// Находим существующие разделы
const existingCalendar =
    document.querySelector(".calendar-section");

const existingAnalytics =
    document.querySelector(".analytics");

const existingRoadmap =
    document.querySelector(".roadmap-section");

const existingSettings =
    document.querySelector(".settings-section");

// Находим контейнер дневника
const existingDiary =
    diary.closest("section") ||
    diary.parentElement;

// Запоминаем исходные элементы
const originalElements =
    Array.from(appMain.children);

// Создаём отдельные экраны
const appPages = {};

pageConfig.forEach(config => {

    const page = document.createElement("div");

    page.className = "app-page";
    page.id = `page-${config.id}`;

    const heading = document.createElement("div");

    heading.className = "page-heading";

    heading.innerHTML = `
        <h1>${config.title}</h1>
        <p>${config.description}</p>
    `;

    page.appendChild(heading);

    appMain.appendChild(page);

    appPages[config.id] = page;

});

// Перемещаем существующие разделы
appPages.calendar.appendChild(existingCalendar);

appPages.diary.appendChild(existingDiary);

appPages.analytics.appendChild(existingAnalytics);

appPages.roadmap.appendChild(existingRoadmap);

appPages.settings.appendChild(existingSettings);

// Остальные элементы относятся к главной
originalElements.forEach(element => {

    if (element.parentElement === appMain) {

        appPages.home.appendChild(element);

    }

});

// Переключаем экраны
function openPage(pageName) {

    if (!appPages[pageName]) {
        pageName = "home";
    }

    Object.values(appPages).forEach(page => {

        page.classList.remove("active");

    });

    appPages[pageName].classList.add("active");

    navigationButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.page === pageName
        );

    });

    localStorage.setItem(
        "activePage",
        pageName
    );

    if (pageName === "calendar") {
        renderCalendar();
    }

    if (pageName === "analytics") {
        renderAnalytics();
    }

    window.scrollTo(0, 0);

}

// Обрабатываем нажатия на меню
navigationButtons.forEach(button => {

    button.addEventListener("click", function () {

        openPage(button.dataset.page);

    });

});

// Восстанавливаем последний открытый экран
openPage(
    localStorage.getItem("activePage") || "home"
);

// ============================
// DASHBOARD
// ============================

const dashboard = document.createElement("section");

dashboard.className = "dashboard";

dashboard.innerHTML = `

    <div class="dashboard-welcome">
        <h2>Привет, Alpha!</h2>
        <p id="dashboardDate"></p>
    </div>

    <div class="dashboard-grid">

        <div class="dashboard-card">
            <p>Всего изучено</p>
            <h3 id="dashboardTotal" style="color: #60a5fa">
                0 мин
            </h3>
        </div>

        <div class="dashboard-card">
            <p>Активные дни</p>
            <h3 id="dashboardActive" style="color: #34d399">
                0
            </h3>
        </div>

        <div class="dashboard-card">
            <p>Текущая серия</p>
            <h3 id="dashboardStreak" style="color: #fb923c">
                0
            </h3>
        </div>

        <div class="dashboard-card">
            <p>Освоенные темы</p>
            <h3 id="dashboardTopics" style="color: #a78bfa">
                0
            </h3>
        </div>

    </div>

    <div class="dashboard-chart">

        <div class="dashboard-chart-header">
            <h3>Активность за 7 дней</h3>
            <span id="dashboardWeekTotal"></span>
        </div>

        <div id="dashboardWeekChart"></div>

    </div>

    <h2>Твои направления</h2>

    <div id="dashboardSubjects"
         class="dashboard-subjects">
    </div>

    <h2>Ежедневный план</h2>

`;

// Добавляем Dashboard на главную страницу
appPages.home.prepend(dashboard);

// Проверяем, был ли день активным
function isActiveStudyDay(date) {

    const data = history[date];

    return getDayMinutes(data) > 0 ||
           getCompletedTasks(data) > 0;

}

// Проверяем, является ли день выходным
function isRestDay(date) {

    const weekday = new Date(
        date + "T12:00:00"
    ).getDay();

    return restDays.includes(weekday);

}

// Рассчитываем текущую серию занятий
function getCurrentStreak() {

    let streak = 0;

    const date = new Date();
    date.setHours(12, 0, 0, 0);

    const startDate = getStartDate();

    // Незавершённый сегодняшний день
    // пока не прерывает серию
    if (!isActiveStudyDay(formatDate(date))) {

        date.setDate(date.getDate() - 1);

    }

    while (formatDate(date) >= startDate) {

        const key = formatDate(date);

        if (isActiveStudyDay(key)) {

            streak++;

        } else if (!isRestDay(key)) {

            break;

        }

        date.setDate(date.getDate() - 1);

    }

    return streak;

}

// Рассчитываем прогресс предмета
function getSubjectProgress(subjectKey) {

    const subject = roadmapData[subjectKey];

    let total = 0;
    let completed = 0;
    let nextTopic = null;
    let nextGroup = null;

    subject.groups.forEach((group, groupIndex) => {

        group.topics.forEach((topic, topicIndex) => {

            const id =
                `${subjectKey}-${groupIndex}-${topicIndex}`;

            total++;

            if (roadmapCompleted[id]) {

                completed++;

            } else if (nextTopic === null) {

                nextTopic = topic;
                nextGroup = group.name;

            }

        });

    });

    return {
        total: total,
        completed: completed,
        percent: total > 0
            ? Math.round(completed / total * 100)
            : 0,
        nextTopic: nextTopic,
        nextGroup: nextGroup
    };

}

// Отображаем карточки предметов
function renderDashboardSubjects() {

    const container =
        document.getElementById("dashboardSubjects");

    container.innerHTML = "";

    Object.entries(roadmapData).forEach(
        ([key, subject]) => {

            const progress = getSubjectProgress(key);

            const card = document.createElement("div");

            card.className = "dashboard-subject";

            card.innerHTML = `

                <h3 style="color: ${subject.color}">
                    ${subject.title}
                </h3>

                <p>
                    Освоено ${progress.completed}
                    из ${progress.total} тем
                </p>

                <div class="progress-container">

                    <div class="dashboard-subject-fill"
                         style="
                            width: ${progress.percent}%;
                            background-color: ${subject.color};
                         ">
                    </div>

                </div>

                <strong>${progress.percent}%</strong>

                <div class="next-topic">

                    <small>Следующая тема</small>

                    <h4></h4>

                    <p class="next-group"></p>

                </div>

                <button>Продолжить обучение →</button>

            `;

            card.querySelector("h4").textContent =
                progress.nextTopic ||
                "Все темы пройдены";

            card.querySelector(".next-group").textContent =
                progress.nextGroup || "";

            card.querySelector("button")
                .addEventListener("click", function () {

                    openPage("roadmap");

                    document.querySelector(
                        `[data-subject="${key}"]`
                    ).click();

                });

            container.appendChild(card);

        }
    );

}

// График за последние семь дней
function renderDashboardWeek() {

    const container =
        document.getElementById("dashboardWeekChart");

    container.innerHTML = "";

    const days = [];

    for (let i = 6; i >= 0; i--) {

        const date = new Date();

        date.setDate(date.getDate() - i);

        const key = formatDate(date);

        days.push({
            date: key,
            minutes: getDayMinutes(history[key])
        });

    }

    const max = Math.max(
        dailyGoal,
        ...days.map(day => day.minutes),
        1
    );

    const total = days.reduce(
        (sum, day) => sum + day.minutes,
        0
    );

    document.getElementById("dashboardWeekTotal")
        .textContent = formatTime(total);

    days.forEach((day, index) => {

        const column = document.createElement("div");

        column.className = "activity-column";

        const height = day.minutes / max * 100;

        const color = index === 6
            ? "#34d399"
            : "#60a5fa";

        const label =
            day.date.slice(8, 10) + "." +
            day.date.slice(5, 7);

        column.innerHTML = `

            <span class="activity-value">
                ${day.minutes} мин
            </span>

            <div class="activity-track">

                <div class="activity-bar"
                     style="
                        height: ${height}%;
                        background-color: ${color};
                     "
                     title="${formatTime(day.minutes)}">
                </div>

            </div>

            <span class="activity-label">
                ${label}
            </span>

        `;

        container.appendChild(column);

    });

}

// Основная функция Dashboard
function renderDashboard() {

    const today = formatDate(new Date());

    const records = Object.entries(history)
        .filter(([date]) => date <= today);

    let totalMinutes = 0;
    let activeDaysCount = 0;

    records.forEach(([date, data]) => {

        totalMinutes += getDayMinutes(data);

        if (isActiveStudyDay(date)) {

            activeDaysCount++;

        }

    });

    const completedTopics = Object.keys(roadmapData)
        .reduce((sum, key) => {

            return sum +
                getSubjectProgress(key).completed;

        }, 0);

    document.getElementById("dashboardDate")
        .textContent = new Date().toLocaleDateString(
            "ru-RU",
            {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );

    document.getElementById("dashboardTotal")
        .textContent = formatTime(totalMinutes);

    document.getElementById("dashboardActive")
        .textContent = activeDaysCount;

    document.getElementById("dashboardStreak")
        .textContent = getCurrentStreak();

    document.getElementById("dashboardTopics")
        .textContent = completedTopics;

    renderDashboardWeek();

    renderDashboardSubjects();

}

// Обновляем Dashboard при изменении данных
[math, javascript, english].forEach(item => {

    item.addEventListener("change", renderDashboard);

});

timeInputs.forEach(item => {

    item.addEventListener("input", renderDashboard);
    item.addEventListener("change", renderDashboard);

});

saveSettingsButton.addEventListener(
    "click",
    renderDashboard
);

// Обновляем данные при возвращении на главную
navigationButtons.forEach(button => {

    button.addEventListener("click", function () {

        if (button.dataset.page === "home") {

            renderDashboard();

        }

    });

});

// Первоначальное отображение
renderDashboard();

// ============================
// POMODORO — ИНТЕРФЕЙС
// ============================

const pomodoroPage = appPages.pomodoro;

const pomodoroSection = document.createElement("section");

pomodoroSection.innerHTML = `

    <div class="pomodoro-card">

        <div class="pomodoro-modes">

            <button data-mode="study" class="active">
                Учёба
            </button>

            <button data-mode="short">
                Короткий отдых
            </button>

            <button data-mode="long">
                Долгий отдых
            </button>

        </div>

        <div class="pomodoro-circle" id="pomodoroCircle">

            <div class="pomodoro-inner">

                <div id="pomodoroTime">25:00</div>

                <div id="pomodoroStatus">
                    Готов к обучению
                </div>

            </div>

        </div>

        <div class="pomodoro-options">

            <label>
                Предмет

                <select id="pomodoroSubject">
                    <option value="math">Математика</option>
                    <option value="javascript">JavaScript</option>
                    <option value="english">Английский язык</option>
                </select>

            </label>

            <label>
                Продолжительность (мин)

                <input type="number"
                       id="pomodoroMinutes"
                       min="1"
                       max="180"
                       value="25">

            </label>

        </div>

        <div class="pomodoro-controls">

            <button id="pomodoroStart">
                ▶ Начать
            </button>

            <button id="pomodoroPause">
                Ⅱ Пауза
            </button>

            <button id="pomodoroReset">
                ↻ Сброс
            </button>

        </div>

        <p class="pomodoro-hint">
            Завершённые учебные сессии автоматически
            добавляются в статистику выбранного предмета.
        </p>

    </div>

    <div class="pomodoro-stats">

        <div class="pomodoro-stat">
            <p>Сессий сегодня</p>
            <h3 id="pomodoroSessions">0</h3>
        </div>

        <div class="pomodoro-stat">
            <p>Время по таймеру сегодня</p>
            <h3 id="pomodoroTodayTime">0 мин</h3>
        </div>

    </div>

`;

pomodoroPage.appendChild(pomodoroSection);

// ============================
// POMODORO — ЛОГИКА
// ============================

const pomodoroTime =
    document.getElementById("pomodoroTime");

const pomodoroCircle =
    document.getElementById("pomodoroCircle");

const pomodoroStatus =
    document.getElementById("pomodoroStatus");

const pomodoroSubject =
    document.getElementById("pomodoroSubject");

const pomodoroMinutes =
    document.getElementById("pomodoroMinutes");

const pomodoroStart =
    document.getElementById("pomodoroStart");

const pomodoroPause =
    document.getElementById("pomodoroPause");

const pomodoroReset =
    document.getElementById("pomodoroReset");

const pomodoroModeButtons =
    document.querySelectorAll("[data-mode]");

const pomodoroDurations = {
    study: 25,
    short: 5,
    long: 15
};

let pomodoroMode = "study";

let pomodoroTotalSeconds = 25 * 60;

let pomodoroRemaining = pomodoroTotalSeconds;

let pomodoroInterval = null;

let pomodoroEndTime = null;

let pomodoroSessionStarted = false;

let pomodoroSessionSubject = "math";

let pomodoroHistory = JSON.parse(
    localStorage.getItem("pomodoroHistory") || "{}"
);

// Неблокирующее уведомление
let studyToastTimeout;

function showStudyToast(message) {

    document.querySelector(".study-toast")?.remove();

    clearTimeout(studyToastTimeout);

    const toast = document.createElement("div");

    toast.className = "study-toast";
    toast.textContent = message;

    document.body.appendChild(toast);

    studyToastTimeout = setTimeout(() => {
        toast.remove();
    }, 3500);

}

// Отображение времени
function renderPomodoro() {

    const minutes = Math.floor(
        pomodoroRemaining / 60
    );

    const seconds = pomodoroRemaining % 60;

    pomodoroTime.textContent =
        String(minutes).padStart(2, "0") +
        ":" +
        String(seconds).padStart(2, "0");

    const percent =
        pomodoroRemaining / pomodoroTotalSeconds * 100;

    const color = pomodoroMode === "study"
        ? "#60a5fa"
        : "#34d399";

    pomodoroCircle.style.background = `
        conic-gradient(
            ${color} ${percent}%,
            #334155 ${percent}%
        )
    `;

    const running = pomodoroInterval !== null;

    pomodoroStart.disabled = running;
    pomodoroPause.disabled = !running;

    pomodoroMinutes.disabled = pomodoroSessionStarted;
    pomodoroSubject.disabled = pomodoroSessionStarted;

    pomodoroModeButtons.forEach(button => {
        button.disabled = pomodoroSessionStarted;
    });

    pomodoroStart.textContent =
        pomodoroSessionStarted
            ? "▶ Продолжить"
            : "▶ Начать";

}

// Остановка интервала
function stopPomodoroInterval() {

    clearInterval(pomodoroInterval);

    pomodoroInterval = null;

}

// Настройка продолжительности
function preparePomodoro() {

    const minutes = Math.min(
        180,
        Math.max(
            1,
            Math.floor(Number(pomodoroMinutes.value) || 1)
        )
    );

    pomodoroMinutes.value = minutes;

    pomodoroTotalSeconds = minutes * 60;

    pomodoroRemaining = pomodoroTotalSeconds;

    renderPomodoro();

}

// Статистика Pomodoro
function renderPomodoroStats() {

    const today = formatDate(new Date());

    const data = pomodoroHistory[today] || {};

    document.getElementById("pomodoroSessions")
        .textContent = data.sessions || 0;

    document.getElementById("pomodoroTodayTime")
        .textContent = formatTime(data.minutes || 0);

}

// Сохранение учебной сессии
function savePomodoroSession() {

    const today = formatDate(new Date());

    const minutes = Math.floor(
        pomodoroTotalSeconds / 60
    );

    const subject = pomodoroSessionSubject;

    const record = history[today] || {
        math: false,
        javascript: false,
        english: false,
        mathTime: 0,
        javascriptTime: 0,
        englishTime: 0,
        diary: ""
    };

    const timeKey = subject + "Time";

    const previousMinutes =
        validMinutes(record[timeKey]);

    record[timeKey] = validMinutes(
        previousMinutes + minutes
    );

    const addedMinutes =
        record[timeKey] - previousMinutes;

    history[today] = record;

    localStorage.setItem(
        "studyHistory",
        JSON.stringify(history)
    );

    const stats = pomodoroHistory[today] || {
        sessions: 0,
        minutes: 0
    };

    stats.sessions++;
    stats.minutes += addedMinutes;

    pomodoroHistory[today] = stats;

    localStorage.setItem(
        "pomodoroHistory",
        JSON.stringify(pomodoroHistory)
    );

    if (currentDate === today) {
        loadDay();
    }

    renderCalendar();
    renderAnalytics();
    renderDashboard();
    renderPomodoroStats();
    refreshRegularity();

    showStudyToast(
        `Учебная сессия завершена. Добавлено ${addedMinutes} мин.`
    );

}

// Завершение таймера
function finishPomodoro() {

    stopPomodoroInterval();

    pomodoroRemaining = 0;

    pomodoroSessionStarted = false;

    pomodoroStatus.textContent =
        "Сессия завершена";

    if (pomodoroMode === "study") {

        savePomodoroSession();

    } else {

        showStudyToast("Время отдыха закончилось");

    }

    renderPomodoro();

}

// Обновление таймера
function tickPomodoro() {

    pomodoroRemaining = Math.max(
        0,
        Math.ceil(
            (pomodoroEndTime - Date.now()) / 1000
        )
    );

    if (pomodoroRemaining === 0) {

        finishPomodoro();

    } else {

        renderPomodoro();

    }

}

// Запуск
pomodoroStart.addEventListener("click", function () {

    if (pomodoroInterval !== null) return;

    if (!pomodoroSessionStarted) {

        preparePomodoro();

        pomodoroSessionSubject =
            pomodoroSubject.value;

        pomodoroSessionStarted = true;

    }

    pomodoroEndTime =
        Date.now() + pomodoroRemaining * 1000;

    pomodoroStatus.textContent =
        pomodoroMode === "study"
            ? "Идёт обучение"
            : "Идёт отдых";

    pomodoroInterval = setInterval(
        tickPomodoro,
        250
    );

    renderPomodoro();

});

// Пауза
pomodoroPause.addEventListener("click", function () {

    tickPomodoro();

    if (!pomodoroSessionStarted) return;

    stopPomodoroInterval();

    pomodoroStatus.textContent = "Пауза";

    renderPomodoro();

});

// Сброс
pomodoroReset.addEventListener("click", function () {

    stopPomodoroInterval();

    pomodoroSessionStarted = false;

    pomodoroRemaining = pomodoroTotalSeconds;

    pomodoroStatus.textContent = "Готов к запуску";

    renderPomodoro();

});

// Переключение режимов
pomodoroModeButtons.forEach(button => {

    button.addEventListener("click", function () {

        if (pomodoroSessionStarted) return;

        pomodoroMode = button.dataset.mode;

        pomodoroModeButtons.forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        pomodoroMinutes.value =
            pomodoroDurations[pomodoroMode];

        pomodoroStatus.textContent =
            "Готов к запуску";

        preparePomodoro();

    });

});

// Изменение продолжительности
pomodoroMinutes.addEventListener(
    "change",
    preparePomodoro
);

// Обновление после возвращения во вкладку
document.addEventListener(
    "visibilitychange",
    function () {

        if (pomodoroInterval !== null) {
            tickPomodoro();
        }

        renderPomodoroStats();

    }
);

// Первоначальная загрузка
renderPomodoro();
renderPomodoroStats();

// ============================
// РЕГУЛЯРНОСТЬ — ИНТЕРФЕЙС
// ============================

const regularitySection =
    document.createElement("section");

regularitySection.className = "regularity-section";

regularitySection.innerHTML = `

    <h2>Регулярность обучения</h2>

    <div class="regularity-grid">

        <div class="regularity-card">
            <p>Текущая серия</p>
            <h3 id="regularityStreak"
                style="color: #fb923c">0</h3>
        </div>

        <div class="regularity-card">
            <p>Рекордная серия</p>
            <h3 id="regularityRecord"
                style="color: #fbbf24">0</h3>
        </div>

        <div class="regularity-card">
            <p>Соблюдение плана</p>
            <h3 id="regularityPercent"
                style="color: #34d399">0%</h3>
        </div>

        <div class="regularity-card">
            <p>Пропущенные дни</p>
            <h3 id="regularityMissed"
                style="color: #f87171">0</h3>
        </div>

    </div>

    <div class="heatmap-card">

        <div class="heatmap-header">

            <h3>Годовая активность</h3>

            <select id="heatmapYear"></select>

        </div>

        <div class="heatmap-scroll">

            <div id="heatmapMonths"></div>

            <div id="heatmapGrid"></div>

        </div>

        <div class="heatmap-legend">

            <span>Меньше</span>

            <span class="heatmap-day level-0"></span>
            <span class="heatmap-day level-1"></span>
            <span class="heatmap-day level-2"></span>
            <span class="heatmap-day level-3"></span>
            <span class="heatmap-day level-4"></span>

            <span>Больше</span>

            <span class="heatmap-day rest-day"></span>
            <span>Отдых</span>

        </div>

        <div id="heatmapDetails">
            Нажми на любой прошедший или сегодняшний
            день, чтобы посмотреть подробности.
        </div>

    </div>

`;

appPages.analytics.appendChild(regularitySection);

// ============================
// РЕГУЛЯРНОСТЬ — РАСЧЁТЫ
// ============================

function calculateRegularity() {

    const today = formatDate(new Date());
    const start = getStartDate();

    const date = new Date(start + "T12:00:00");

    let currentSeries = 0;
    let longestSeries = 0;

    let plannedDays = 0;
    let fulfilledDays = 0;
    let missedDays = 0;

    while (formatDate(date) <= today) {

        const key = formatDate(date);

        const active = isActiveStudyDay(key);
        const rest = isRestDay(key);

        // Расчёт рекордной серии
        if (active) {

            currentSeries++;

            longestSeries = Math.max(
                longestSeries,
                currentSeries
            );

        } else if (!rest && key < today) {

            currentSeries = 0;

        }

        // Учитываем только завершившиеся
        // запланированные учебные дни
        if (!rest && key < today) {

            plannedDays++;

            if (active) {

                fulfilledDays++;

            } else {

                missedDays++;

            }

        }

        date.setDate(date.getDate() + 1);

    }

    const percent = plannedDays > 0
        ? Math.round(
            fulfilledDays / plannedDays * 100
        )
        : null;

    return {
        longestSeries,
        plannedDays,
        fulfilledDays,
        missedDays,
        percent
    };

}

function renderRegularity() {

    const result = calculateRegularity();

    document.getElementById("regularityStreak")
        .textContent = getCurrentStreak();

    document.getElementById("regularityRecord")
        .textContent = result.longestSeries;

    document.getElementById("regularityPercent")
        .textContent = result.percent === null
            ? "—"
            : `${result.percent}%`;

    document.getElementById("regularityMissed")
        .textContent = result.missedDays;

}

// ============================
// ГОДОВАЯ КАРТА АКТИВНОСТИ
// ============================

const heatmapYear =
    document.getElementById("heatmapYear");

const heatmapGrid =
    document.getElementById("heatmapGrid");

const heatmapMonths =
    document.getElementById("heatmapMonths");

const heatmapDetails =
    document.getElementById("heatmapDetails");

const heatmapMonthNames = [
    "Янв", "Фев", "Мар", "Апр",
    "Май", "Июн", "Июл", "Авг",
    "Сен", "Окт", "Ноя", "Дек"
];

// Заполняем список доступных годов
function loadHeatmapYears() {

    const currentYear = new Date().getFullYear();

    const firstYear = Math.min(
        currentYear,
        Number(getStartDate().slice(0, 4))
    );

    const selectedYear = heatmapYear.value;

    heatmapYear.innerHTML = "";

    for (
        let year = currentYear;
        year >= firstYear;
        year--
    ) {

        const option = document.createElement("option");

        option.value = year;
        option.textContent = year;

        heatmapYear.appendChild(option);

    }

    if (
        Array.from(heatmapYear.options).some(
            option => option.value === selectedYear
        )
    ) {

        heatmapYear.value = selectedYear;

    }

}

// Определяем интенсивность цвета
function getActivityLevel(minutes, active) {

    if (!active) return 0;

    const ratio = minutes / dailyGoal;

    if (ratio < 0.25) return 1;
    if (ratio < 0.50) return 2;
    if (ratio < 1) return 3;

    return 4;

}

// Показываем информацию о выбранном дне
function showHeatmapDetails(key) {

    const data = history[key] || {};

    const date = new Date(key + "T12:00:00");

    const dateText = date.toLocaleDateString(
        "ru-RU",
        {
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );

    heatmapDetails.innerHTML = `

        <strong>${dateText}</strong><br>

        Математика:
        ${formatTime(validMinutes(data.mathTime))}<br>

        JavaScript:
        ${formatTime(validMinutes(data.javascriptTime))}<br>

        Английский:
        ${formatTime(validMinutes(data.englishTime))}<br>

        Всего:
        ${formatTime(getDayMinutes(data))}<br>

        Выполнено задач:
        ${getCompletedTasks(data)} из 3

    `;

}

// Отображаем годовую карту
function renderHeatmap() {

    heatmapGrid.innerHTML = "";
    heatmapMonths.innerHTML = "";

    heatmapDetails.textContent =
        "Выбери день для просмотра подробностей.";

    const year = Number(heatmapYear.value);

    const today = formatDate(new Date());

    const date = new Date(year, 0, 1, 12);

    // Понедельник = 0, воскресенье = 6
    const offset = (date.getDay() + 6) % 7;

    // Пустые клетки до первого января
    for (let i = 0; i < offset; i++) {

        const empty = document.createElement("div");

        empty.className = "heatmap-day empty";

        heatmapGrid.appendChild(empty);

    }

    let dayIndex = offset;

    while (date.getFullYear() === year) {

        const key = formatDate(date);

        const data = history[key] || {};

        const minutes = getDayMinutes(data);

        const active = isActiveStudyDay(key);

        const level = getActivityLevel(
            minutes,
            active
        );

        const cell = document.createElement("div");

        cell.className = "heatmap-day";

        if (key > today) {

            cell.classList.add("future");

        } else if (!active && isRestDay(key)) {

            cell.classList.add("rest-day");

        } else {

            cell.classList.add(`level-${level}`);

        }

        if (key === today) {

            cell.classList.add("today");

        }

        cell.title = key > today
            ? key + " — будущая дата"
            : `${key} — ${formatTime(minutes)}`;

        cell.addEventListener("click", function () {

            if (key <= today) {

                showHeatmapDetails(key);

            }

        });

        // Подписываем начало каждого месяца
        if (date.getDate() === 1) {

            const month = document.createElement("span");

            month.className = "heatmap-month";

            month.textContent =
                heatmapMonthNames[date.getMonth()];

            month.style.gridColumn =
                Math.floor(dayIndex / 7) + 1;

            heatmapMonths.appendChild(month);

        }

        heatmapGrid.appendChild(cell);

        date.setDate(date.getDate() + 1);

        dayIndex++;

    }

}

heatmapYear.addEventListener(
    "change",
    renderHeatmap
);

// Обновление всей статистики регулярности
function refreshRegularity() {

    loadHeatmapYears();

    renderRegularity();

    renderHeatmap();

}

// Обновление при открытии статистики
navigationButtons.forEach(button => {

    button.addEventListener("click", function () {

        if (button.dataset.page === "analytics") {

            refreshRegularity();

        }

    });

});

saveSettingsButton.addEventListener(
    "click",
    refreshRegularity
);

// Первоначальная загрузка
refreshRegularity();

// ============================
// ИНДИВИДУАЛЬНЫЕ ЦЕЛИ
// ============================

const subjectGoalInputs = {
    math: document.getElementById("mathGoal"),
    javascript: document.getElementById("javascriptGoal"),
    english: document.getElementById("englishGoal")
};

const subjectGoalConfig = [
    {
        key: "math",
        checkbox: math,
        timeInput: mathTime,
        color: "#60a5fa"
    },
    {
        key: "javascript",
        checkbox: javascript,
        timeInput: javascriptTime,
        color: "#fbbf24"
    },
    {
        key: "english",
        checkbox: english,
        timeInput: englishTime,
        color: "#34d399"
    }
];

// Распределяем старую общую цель:
// 50% — математика
// 30% — JavaScript
// 20% — английский

function createDefaultSubjectGoals() {

    const mathGoal = Math.round(dailyGoal * 0.5);

    const jsGoal = Math.round(dailyGoal * 0.3);

    return {
        math: mathGoal,
        javascript: jsGoal,
        english: dailyGoal - mathGoal - jsGoal
    };

}

function getSavedSubjectGoals() {

    const saved = settings.subjectGoals;

    if (saved && typeof saved === "object") {

        const values = [
            saved.math,
            saved.javascript,
            saved.english
        ];

        if (
            values.every(value =>
                Number.isInteger(value) &&
                value >= 0 &&
                value <= 1440
            ) &&
            values.reduce((a, b) => a + b, 0) === dailyGoal
        ) {

            return saved;

        }

    }

    return createDefaultSubjectGoals();

}

// Загружаем сохранённые цели
function loadSubjectGoals() {

    const goals = getSavedSubjectGoals();

    Object.entries(subjectGoalInputs).forEach(
        ([key, input]) => {

            input.value = goals[key];

        }
    );

    updateGoalPreview();

}

// Предварительный расчёт общей цели
function updateGoalPreview() {

    const values = Object.values(subjectGoalInputs)
        .map(input => Number(input.value));

    const total = values.reduce(
        (sum, value) => sum + value,
        0
    );

    goalInput.value = total;

    document.getElementById("totalGoalPreview")
        .textContent = formatTime(total);

}

Object.values(subjectGoalInputs).forEach(input => {

    input.addEventListener(
        "input",
        updateGoalPreview
    );

});

// Проверяем значения перед сохранением
saveSettingsButton.addEventListener(
    "click",
    function (event) {

        const inputs = Object.values(subjectGoalInputs);

        const values = inputs.map(
            input => Number(input.value)
        );

        const total = values.reduce(
            (sum, value) => sum + value,
            0
        );

        const valid = inputs.every(input =>
            input.value.trim() !== ""
        ) && values.every(value =>
            Number.isInteger(value) &&
            value >= 0 &&
            value <= 1440
        );

        if (!valid || total < 1 || total > 1440) {

            event.preventDefault();
            event.stopImmediatePropagation();

            showStudyToast(
                "Общая цель должна составлять от 1 до 1440 минут."
            );

            return;

        }

        updateGoalPreview();

    },
    true
);

// Создаём шкалы прогресса
subjectGoalConfig.forEach(subject => {

    const container =
        subject.checkbox.closest(".subject");

    if (!container) return;

    const progress = document.createElement("div");

    progress.className = "subject-daily-progress";

    progress.innerHTML = `

        <div class="subject-progress-info">

            <span id="${subject.key}GoalText"></span>

            <strong id="${subject.key}GoalPercent">
                0%
            </strong>

        </div>

        <div class="subject-progress-track">

            <div class="subject-progress-fill"
                 id="${subject.key}GoalBar"
                 style="background-color: ${subject.color}">
            </div>

        </div>

    `;

    container.appendChild(progress);

});

// Обновляем шкалы прогресса
function renderSubjectGoals() {

    const goals = getSavedSubjectGoals();

    subjectGoalConfig.forEach(subject => {

        const goal = goals[subject.key];

        const minutes = validMinutes(
            subject.timeInput.value
        );

        const percent = goal > 0
            ? Math.round(minutes / goal * 100)
            : 0;

        const text = document.getElementById(
            subject.key + "GoalText"
        );

        const percentText = document.getElementById(
            subject.key + "GoalPercent"
        );

        const bar = document.getElementById(
            subject.key + "GoalBar"
        );

        if (!text || !percentText || !bar) return;

        text.textContent = goal > 0
            ? `${minutes} / ${goal} мин`
            : `${minutes} мин — без цели`;

        percentText.textContent = goal > 0
            ? `${percent}%`
            : "—";

        bar.style.width =
            `${Math.min(100, percent)}%`;

    });

}

// Обновляем шкалы при загрузке другого дня
const originalLoadDay = loadDay;

loadDay = function () {

    originalLoadDay();

    renderSubjectGoals();

};

// Обновляем шкалы при изменении времени
timeInputs.forEach(input => {

    input.addEventListener(
        "input",
        renderSubjectGoals
    );

    input.addEventListener(
        "change",
        renderSubjectGoals
    );

});

// Обновляем после сохранения настроек
saveSettingsButton.addEventListener(
    "click",
    function () {

        loadSubjectGoals();

        renderSubjectGoals();

        showStudyToast("Настройки сохранены");

    }
);

// Первоначальная загрузка
loadSubjectGoals();
renderSubjectGoals();

// Подтверждение сохранения без блокирующего окна
saveButton.addEventListener("click", () => showStudyToast("Данные сохранены"));
