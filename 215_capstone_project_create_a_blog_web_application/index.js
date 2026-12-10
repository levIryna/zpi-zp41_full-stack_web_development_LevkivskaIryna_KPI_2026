const express = require("express");
const path = require("path");

const app = express();
const port = 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

let nextId = 3;

// Записи живуть лише в цьому масиві. Після зупинки сервера вони зникають.
let posts = [
  {
    id: 1,
    title: "Вітаю в моєму блозі",
    content:
      "Це невеликий блог на Node.js, Express і EJS. Тут можна написати новий запис, відкрити його, змінити або видалити. Бази даних немає, тож після перезапуску сервера знову з’являться лише ці початкові записи.",
    date: formatDate(new Date())
  },
  {
    id: 2,
    title: "Коротка нотатка",
    content:
      "На головній сторінці видно всі записи. Відкрийте запис, щоб прочитати його повністю. Кнопка «Редагувати» змінює заголовок і текст, а «Видалити» прибирає запис зі списку.",
    date: formatDate(new Date())
  }
];

function formatDate(date) {
  return date.toLocaleDateString("uk-UA", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

function findPost(id) {
  return posts.find(function (post) {
    return post.id === Number(id);
  });
}

app.get("/", function (req, res) {
  res.render("home", { posts: posts });
});

app.get("/compose", function (req, res) {
  res.render("compose", { error: "" });
});

app.post("/compose", function (req, res) {
  const title = req.body.title.trim();
  const content = req.body.content.trim();

  if (!title || !content) {
    res.render("compose", {
      error: "Заповніть і заголовок, і текст."
    });
    return;
  }

  posts.unshift({
    id: nextId,
    title: title,
    content: content,
    date: formatDate(new Date())
  });
  nextId += 1;

  res.redirect("/");
});

app.get("/posts/:id", function (req, res) {
  const post = findPost(req.params.id);

  if (!post) {
    res.redirect("/");
    return;
  }

  res.render("post", { post: post });
});

app.get("/edit/:id", function (req, res) {
  const post = findPost(req.params.id);

  if (!post) {
    res.redirect("/");
    return;
  }

  res.render("edit", { post: post, error: "" });
});

app.post("/edit/:id", function (req, res) {
  const post = findPost(req.params.id);

  if (!post) {
    res.redirect("/");
    return;
  }

  const title = req.body.title.trim();
  const content = req.body.content.trim();

  if (!title || !content) {
    res.render("edit", {
      post: post,
      error: "Заповніть і заголовок, і текст."
    });
    return;
  }

  post.title = title;
  post.content = content;

  res.redirect("/posts/" + post.id);
});

app.post("/delete/:id", function (req, res) {
  const id = Number(req.params.id);
  posts = posts.filter(function (post) {
    return post.id !== id;
  });
  res.redirect("/");
});

app.listen(port, function () {
  console.log("Сервер запущено: http://localhost:" + port);
});
