const express = require("express");
const axios = require("axios");
const path = require("path");

const app = express();
const port = 3000;

// Публічний тестовий ключ TheCocktailDB. Окремий акаунт не потрібен.
// Запит іде з сервера через Axios, тож браузеру не треба самому ходити на чужий сайт.
const API = "https://www.thecocktaildb.com/api/json/v1/1";

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));

// В одному коктейлі інгредієнти лежать окремими полями: strIngredient1, strMeasure1 і так до 15.
function getIngredients(drink) {
  const items = [];

  for (let i = 1; i <= 15; i++) {
    const name = drink["strIngredient" + i];
    const amount = drink["strMeasure" + i];

    if (name && name.trim()) {
      items.push({
        name: name.trim(),
        amount: amount ? amount.trim() : ""
      });
    }
  }

  return items;
}

// Порожній масив — коктейлів немає. null — запит зірвався, сторінку помилки вже показали.
async function loadDrinks(url, res) {
  try {
    const response = await axios.get(url, { timeout: 8000 });
    return response.data.drinks || [];
  } catch (error) {
    console.log("Помилка запиту до API:", error.message);
    res.render("home", {
      error: "Не вдалося отримати дані. Спробуйте ще раз пізніше.",
      query: ""
    });
    return null;
  }
}

app.get("/", function (req, res) {
  res.render("home", { error: "", query: "" });
});

app.get("/search", async function (req, res) {
  const name = (req.query.name || "").trim();

  if (!name) {
    res.render("home", {
      error: "Введіть назву коктейлю.",
      query: ""
    });
    return;
  }

  const drinks = await loadDrinks(
    API + "/search.php?s=" + encodeURIComponent(name),
    res
  );

  if (!drinks) {
    return;
  }

  res.render("results", { name: name, drinks: drinks });
});

// Беремо один випадковий коктейль і одразу відкриваємо його сторінку.
app.get("/random", async function (req, res) {
  const drinks = await loadDrinks(API + "/random.php", res);

  if (!drinks) {
    return;
  }

  if (!drinks[0]) {
    res.render("home", {
      error: "Не вдалося отримати випадковий коктейль. Спробуйте ще раз.",
      query: ""
    });
    return;
  }

  res.redirect("/cocktail/" + drinks[0].idDrink);
});

app.get("/cocktail/:id", async function (req, res) {
  // id у цьому API — лише цифри. Інше одразу відправляємо на головну.
  if (!/^\d+$/.test(req.params.id)) {
    res.redirect("/");
    return;
  }

  const drinks = await loadDrinks(
    API + "/lookup.php?i=" + req.params.id,
    res
  );

  if (!drinks) {
    return;
  }

  if (!drinks[0]) {
    res.redirect("/");
    return;
  }

  res.render("cocktail", {
    drink: drinks[0],
    ingredients: getIngredients(drinks[0])
  });
});

app.listen(port, function () {
  console.log("Сервер запущено: http://localhost:" + port);
});
