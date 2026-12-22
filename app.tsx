import React, { useState as use, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { intent as classify, faq, parse, issues, fee } from "./logic";

const paths = ["bot", "docs", "reports"],
  labels = ["Чат-бот", "PDF в Excel", "Отчёты"],
  initial = 0;
const cases = [
  [
    "Ответьте клиенту",
    "до звонка",
    "Бот мебельной студии подскажет сроки и условия замера. Если ответа нет, сохраните переписку для менеджера.",
    "Бот первой линии, FAQ и передача менеджеру",
    "https://www.upwork.com/freelance-jobs/apply/Receptionist-Chatbot-for-Customer-Questions-and-Lead-Capture_~022129826612570995442/",
    "В заказе требуются ответы по базе знаний, сбор контактов, история и передача диалога сотруднику. В демо можно менять ответы и экспортировать обращения. Для запуска нужны каналы связи, доступ к CRM и правила повторных касаний.",
    "Запрос за пределами базы передаётся человеку с полной историей.",
    "Чат на сайте",
    "Битрикс24",
    "Менеджер отдела продаж",
  ],
  [
    "Перенесите заявки",
    "из PDF в Excel",
    "Загрузите текстовые PDF по образцу или вставьте текст. Проверьте пропуски и повторные номера перед выгрузкой.",
    "Перенос анкет из PDF в таблицу",
    "https://freelance.ru/projects/raspoznavanie-dannih-pdf-anket-i-zapolnenie-excel-tablici-1664326.html",
    "Заказчику нужно находить данные в разных анкетах и сопоставлять их со строками Excel. Здесь приведён упрощённый пример с заявками на услуги. Обработка сканов и обновление существующей таблицы требуют отдельной настройки.",
    "Каждая заявка имеет уникальный номер, город и услугу. Нечитаемые документы выделены для проверки.",
    "Папка с PDF",
    "Реестр Excel",
    "Координатор",
  ],
  [
    "Сведите продажи",
    "за день",
    "Проверьте сделки и рассчитайте комиссию по каждому сотруднику. Пока остаются спорные строки, итоговый файл заблокирован.",
    "Подтверждение продаж и расчёт комиссий",
    "https://www.upwork.com/freelance-jobs/apply/Google-Apps-Scrips-Expert-for-automation-Commission-Tracker-Daily-Reports_~022109738230997630038/",
    "В заказе есть уникальные номера, подтверждение сделок и запрет отправки непроверенного отчёта. В демо один набор строк соответствует одному дню. Для запуска нужны источник продаж и расписание доставки отчёта.",
    "Непроверенные строки не входят в расчёт. При ошибке выгрузка блокируется.",
    "Выгрузка за день",
    "Excel и почта руководителя",
    "Руководитель продаж",
  ],
];
const money = (x) =>
  x.toLocaleString("ru-RU", { maximumFractionDigits: 2 }) + " ₽";
function download(name, txt) {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([txt], { type: "text/plain;charset=utf-8" }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
async function excel(name, table, second = null) {
  let X = await import("xlsx"),
    wb = X.utils.book_new();
  for (let [i, t] of [table, second].entries()) {
    if (!t) continue;
    let ws = X.utils.aoa_to_sheet(t);
    ws["!cols"] = t[0].map((x, j) => ({
      wch: Math.min(68, Math.max(14, ...t.map((r) => String(r[j]).length + 3))),
    }));
    X.utils.book_append_sheet(wb, ws, i ? "Итоги" : "Данные");
  }
  X.writeFile(wb, name + ".xlsx");
}
const fallback =
  "В базе нет точного ответа. Передайте вопрос менеджеру вместе с перепиской.";
function Bot() {
  let [db, edit] = use(faq),
    [msg, type] = use(""),
    [log, logset] = use([["Сколько стоит замер?", faq[0][2], faq[0][0]]]),
    [leads, save] = use([]),
    [status, note] = use(""),
    [contact, set] = use(""),
    [task, taskset] = use("");
  let box = useRef(null);
  useEffect(() => {
    box.current.scrollTop = box.current.scrollHeight;
  }, [log]);
  function send(q) {
    if (!q.trim()) return;
    let j = classify(q, db);
    logset([...log, [q, j < 0 ? fallback : db[j][2], j < 0 ? "" : db[j][0]]]);
    type("");
    note("");
  }
  return (
    <>
      <div className="top">
        <b>Студия кухонь</b>
        <span>Бот первой линии</span>
      </div>
      <div className="chat" ref={box} aria-live="polite">
        {log.map(([q, b, s], i) => (
          <div key={i}>
            <div className="client">{q}</div>
            <div className="reply">
              {b}
              <small>{s ? "База знаний · " + s : "Нужен менеджер"}</small>
            </div>
          </div>
        ))}
      </div>
      <div className="chips">
        {[
          "Сроки изготовления?",
          "Есть скидки?",
          "Как записаться на замер?",
        ].map((q) => (
          <button key={q} onClick={() => send(q)}>
            {q}
          </button>
        ))}
      </div>
      <form
        className="ask"
        onSubmit={(e) => {
          e.preventDefault();
          send(msg);
        }}
      >
        <input
          placeholder="Задайте вопрос о кухне"
          aria-label="Вопрос"
          maxLength={400}
          value={msg}
          onChange={(e) => type(e.target.value)}
        />
        <button aria-label="Отправить вопрос">↑</button>
      </form>
      <details open={log.some((x) => !x[2]) || undefined}>
        <summary>Карточка для менеджера · {leads.length}</summary>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!contact.trim() || !task.trim())
              return note("Заполните контакт и задачу");
            let id = contact.trim().toLowerCase(),
              old = leads.find((l) => l[0] === id);
            let row = [
              id,
              task.trim(),
              log.map(([q, a]) => q + " / " + a).join("\n"),
            ];
            save([row, ...leads.filter((l) => l[0] !== id)]);
            note(
              old
                ? "Карточка обновлена по контакту"
                : "Карточка сохранена в этой вкладке",
            );
          }}
        >
          <label>
            Тестовый контакт
            <input
              required
              value={contact}
              onChange={(e) => set(e.target.value)}
              placeholder="@demo_user"
            />
          </label>
          <label>
            Что требуется и когда
            <input
              required
              value={task}
              onChange={(e) => taskset(e.target.value)}
              placeholder="Замер в субботу"
            />
          </label>
          <button>Сохранить карточку</button>
          <p role="status">{status}</p>
        </form>
        {leads.map((r) => (
          <p key={r[0]}>
            {r[0]} · {r[1]}
          </p>
        ))}
        {!!leads.length && (
          <button
            onClick={() =>
              excel("Leads", [["Контакт", "Задача", "Диалог"], ...leads])
            }
          >
            Скачать обращения ↓
          </button>
        )}
      </details>
      <details>
        <summary>Обучить бота и изменить ответы</summary>
        {db.map(([q, t, b, extra], j) => (
          <div key={j}>
            <label key={j}>
              {q}
              <textarea
                value={b}
                onChange={(e) =>
                  edit(
                    db.map((r, i) =>
                      i === j ? [q, t, e.target.value, extra] : r,
                    ),
                  )
                }
              />
            </label>
            <label>
              Примеры вопросов, по одному в строке
              <textarea
                value={extra || ""}
                placeholder="Добавьте свою формулировку"
                onChange={(e) =>
                  edit(
                    db.map((r, i) => (i === j ? [q, t, b, e.target.value] : r)),
                  )
                }
              />
            </label>
          </div>
        ))}
        <button onClick={() => edit(faq)}>Вернуть ответы</button>
      </details>
      <small>
        Локальный классификатор TF-IDF и словарь. Новые примеры применяются
        сразу. Генеративная модель, Telegram и CRM не подключены.
      </small>
    </>
  );
}
function Brief({ i }) {
  let c = cases[i],
    [a, set] = use([30, 5, 1, 22]),
    hr = Math.round((a[0] * (a[1] - a[2]) * a[3]) / 6) / 10;
  return (
    <section id="brief">
      <div>
        <small>Пилот / {labels[i]}</small>
        <h2>Сколько времени освободится?</h2>
        <p>
          Подставьте свой объём. Из времени ручной работы вычитаем время
          проверки и умножаем разницу на число операций и рабочих дней.
        </p>
        <div className="pair">
          {[
            "Операций в день",
            "Минут на операцию",
            "Минут на проверку",
            "Дней в месяц",
          ].map((n, j) => (
            <label key={j}>
              {n}
              <input
                type="number"
                min="0"
                max={j === 3 ? 31 : 100000}
                step={j === 1 || j === 2 ? 0.1 : 1}
                value={a[j]}
                onChange={(e) =>
                  set(a.map((x, z) => (j === z ? e.target.value : x)))
                }
              />
            </label>
          ))}
        </div>
        <h3>
          {hr < 0 ? "Дополнительное время" : "Возможная экономия"} ·{" "}
          {Math.abs(hr)} ч/мес.
        </h3>
        <small>Оценка по вашим вводным, без времени внедрения.</small>
      </div>
      <form
        className="panel"
        onSubmit={(e) => {
          e.preventDefault();
          download(
            "Brief-" + paths[i] + ".txt",
            [
              "Бриф / " + labels[i],
              ...Array.from(
                new FormData(e.currentTarget),
                ([n, v]) => n + " · " + v,
              ),
              "Операций в день, минут вручную, минут проверки, дней в месяц · " +
                a.join(" / "),
              "Экономия часов в месяц · " + hr,
              "Перед запуском согласовать тестовую выборку, доступы, защиту от повторов, журнал ошибок и способ уведомления.",
            ].join("\n\n"),
          );
        }}
      >
        <h3>Бриф на автоматизацию</h3>
        {[
          "Откуда поступают данные",
          "Куда передать результат",
          "Кто разбирает ошибки",
          "Критерий приёмки",
        ].map((n, j) => (
          <label key={j}>
            {n}
            {j === 3 ? (
              <textarea required name={n} rows={3} defaultValue={c[6]} />
            ) : (
              <input required name={n} defaultValue={c[j + 7]} />
            )}
          </label>
        ))}
        <label>
          Исключения и пожелания
          <textarea
            name="Исключения"
            placeholder="Например, передавать срочные запросы сразу"
          />
        </label>
        <button
          className="solid wide"
          disabled={a.some(
            (x, j) =>
              x === "" ||
              x < 0 ||
              x > (j === 3 ? 31 : 100000) ||
              ((j === 0 || j === 3) && !Number.isInteger(+x)),
          )}
        >
          Скачать бриф ↓
        </button>
      </form>
    </section>
  );
}
function App() {
  const [i, choose] = use(initial),
    c = cases[i];

  return (
    <>
      <header>
        <a href="#root" className="logo">
          <svg width="35" height="32" viewBox="0 0 35 32" fill="#3349ee">
            <path d="M0 2H10L21 30H11ZM17 2H34L24 25Z" />
          </svg>
          VELAR
        </a>
        <a href="#root">Наверх</a>
        <a href="#brief">Составить бриф ↗</a>
      </header>
      <main>
        <section className="show">
          <div className="intro">
            <small>
              <i /> Автоматизация бизнеса / 0{i + 1}
            </small>
            <h1>
              {c[0]} <em>{c[1]}</em>
            </h1>
            <p>{c[2]}</p>
            <a className="solid" href="#demo">
              Попробовать демо ↓
            </a>
            <a className="link" href="#brief">
              Рассчитать экономию
            </a>
            <div className="flow">
              <b>{["01 / Вопрос", "01 / Файл", "01 / Продажи"][i]}</b>
              <span>→</span>
              <b>{["Поиск", "Проверка", "Расчёт"][i]}</b>
              <span>→</span>
              <b>{["Карточка", "Excel", "Сводка"][i]}</b>
            </div>
          </div>
          <div id="demo">
            <div className="panel">
              <Bot />
            </div>
            <small>
              Демо в браузере. Вводите тестовые данные. При перезагрузке они
              сбросятся.
            </small>
          </div>
        </section>
        <Brief key={i} i={i} />
      </main>
      <footer>
        <a href="#root">Наверх</a>
        <a href="#brief">Подготовить бриф</a>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
