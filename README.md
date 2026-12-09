# Прикладне програмування. Практичні роботи № 2–10

Кожну роботу можна запустити зі своєї папки. Для прикладів використано Node.js 24. У роботах із залежностями спочатку виконайте `npm ci`.

| Робота | Тема | Запуск |
| --- | --- | --- |
| [02](lab-02) | Менеджер бібліотеки на JavaScript | `node index.js` |
| [03](lab-03) | Модулі та JSONPlaceholder | `npm start` і [сторінка](http://127.0.0.1:3003). Для CommonJS виконайте `npm run demo` |
| [04](lab-04) | Express, EventEmitter і Chalk | `npm start`, окремо `npm run events` |
| [05](lab-05) | Список справ на Express і Pug | `npm start` і [сторінка](http://127.0.0.1:3000/tasks) |
| [06](lab-06) | Валідація Joi та сповіщення Notyf | `npm start` і [сторінка](http://127.0.0.1:3000/tasks) |
| [07](lab-07) | Драйвер MongoDB, колекції та Mongoose | `npm start`, потім `npm run check` |
| [08](lab-08) | CRUD, populate та підрахунок справ | `npm start` і [демо на GitHub Pages](https://lyco44.github.io/applied-programming-labs/) |
| [09](lab-09) | Реєстрація, логін і особисті справи з JWT | `npm start` і [сторінка](http://127.0.0.1:3009) |
| [10](lab-10) | Чат на WebSocket | `npm start` і [сторінка](http://127.0.0.1:3010). У сусідньому терміналі `npm run demo` |

## Перевірка

- У № 3 браузерні модулі та консольний приклад завантажують дані з JSONPlaceholder. Місто можна передати командою `npm run demo -- Gwenborough`.
- У № 4 відкрийте `/` та `/info`. Шляхи `/missing` і `/demo-error` показують жовтий і червоний рівні логування.
- У № 5, 6 і 9 імпортуйте `postman.json` у Postman або виконайте `postman collection run postman.json`, поки сервер працює. Роботи № 4–6 за замовчуванням використовують порт 3000, тому запускайте їх по черзі або задайте `PORT` і виправте `baseUrl` у колекції.
- У № 10 відкрийте чат у двох вкладках, приєднайтеся з різними іменами та надішліть повідомлення з кожної.

## MongoDB

Для № 7–9 запустіть MongoDB на `127.0.0.1:27017`. Робота № 7 використовує навчальну базу `student_db`. Роботи № 8–9 мають шаблони `.env.example`. Скопіюйте потрібний шаблон у `.env`. Для MongoDB Atlas вкажіть у `DB_URI` рядок `mongodb+srv://` з іменем своєї навчальної бази.

Для № 9 окремо згенеруйте секрет командою нижче і впишіть його після `JWT_SECRET=` у `.env`.

```text
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```
