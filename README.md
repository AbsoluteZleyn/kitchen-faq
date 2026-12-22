# Кухни / FAQ | Furniture studio assistant

[Live demo / Открыть демо](https://velar-trio-lab.vshu2025.chatgpt.site/bot/)



Answer routine questions and escalate the rest to a specialist.

**Try it**  Ask about lead time, then discounts. Add a training example and save the conversation.

**Scope**  Local retrieval only. No LLM or CRM connection. 

**Built with**  React · TypeScript · TF-IDF · TypeScript · Excel

## Run locally

Node.js 24 and Python 3.11+. The demo uses Russian UI and fictional data.

```sh
npm ci
npm run build
npm test
python -m http.server 8080 --directory dist
```

Open http://localhost:8080. Publish the contents of dist on a static host. Keep private credentials outside the web build.

## Бот для мебельной студии

На однотипные вопросы можно ответить сразу, а сложные передать мастеру.

Спросите про сроки, затем про скидку. Добавьте пример вопроса в базу и сохраните диалог в карточке.

Локальный подбор ответов. Без генеративной модели и отправки в CRM. Данные демонстрационные. Для локального запуска выполните команды выше.
