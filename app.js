(function () {
  "use strict";

  const LEVELS = ["Базовый", "Средний", "Продвинутый"];
  const STORAGE_KEY = "deadline.companies";

  const form = document.getElementById("anketa");
  const resultsEmpty = document.getElementById("results-empty");
  const results = document.getElementById("results");
  const resultsTitle = document.getElementById("results-title");
  const resultsSub = document.getElementById("results-sub");
  const matchesList = document.getElementById("matches");
  const createBtn = document.getElementById("create-company");
  const pickedCount = document.getElementById("picked-count");
  const companyCard = document.getElementById("company-card");
  const myCompanies = document.getElementById("my-companies");
  const companiesList = document.getElementById("companies-list");
  const clearBtn = document.getElementById("clear-companies");
  const qrLive = document.getElementById("qr-live");
  const qrStatic = document.getElementById("qr-static");

  let user = null;
  let matches = [];
  let picked = new Set();

  /* ---------- helpers ---------- */

  function initials(name) {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(function (part) { return part[0].toUpperCase(); })
      .join("");
  }

  function goalFamily(goal) {
    return goal === "ЕГЭ" || goal === "ОГЭ" ? "экзамен" : goal;
  }

  function score(user, student) {
    if (student.subjects.indexOf(user.subject) === -1) return -1;
    let value = 55;
    if (student.goal === user.goal) value += 15;
    else if (goalFamily(student.goal) === goalFamily(user.goal)) value += 6;

    const a = LEVELS.indexOf(student.level);
    const b = LEVELS.indexOf(user.level);
    if (a === b) value += 12;
    else if (Math.abs(a - b) === 1) value += 6;

    if (student.slots.indexOf(user.time) !== -1) value += 18;
    return Math.min(99, value);
  }

  function findMatches(user) {
    return STUDENTS
      .map(function (student) {
        return Object.assign({}, student, { score: score(user, student) });
      })
      .filter(function (student) { return student.score > 0; })
      .sort(function (a, b) { return b.score - a.score; })
      .slice(0, 5);
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function toast(message) {
    const box = el("div", "toast", message);
    document.body.appendChild(box);
    requestAnimationFrame(function () { box.classList.add("is-visible"); });
    setTimeout(function () {
      box.classList.remove("is-visible");
      setTimeout(function () { box.remove(); }, 250);
    }, 2400);
  }

  function makeCode() {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 4; i += 1) {
      code += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    return "DL-" + code;
  }

  function readCompanies() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (error) {
      return [];
    }
  }

  function writeCompanies(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 10)));
    } catch (error) {
      /* приватный режим — просто не сохраняем */
    }
  }

  /* ---------- validation ---------- */

  function fieldError(name, message) {
    const node = document.querySelector('[data-error-for="' + name + '"]');
    if (node) node.textContent = message || "";
  }

  function validate(data) {
    let firstInvalid = null;
    const rules = [
      ["name", data.name.trim().length >= 2, "Напишите имя — хотя бы 2 символа"],
      ["subject", Boolean(data.subject), "Выберите предмет"],
      ["goal", Boolean(data.goal), "Выберите цель"],
      ["level", Boolean(data.level), "Выберите уровень"],
      ["time", Boolean(data.time), "Выберите удобное время"]
    ];
    rules.forEach(function (rule) {
      fieldError(rule[0], rule[1] ? "" : rule[2]);
      if (!rule[1] && !firstInvalid) firstInvalid = rule[0];
    });
    return firstInvalid;
  }

  /* ---------- rendering ---------- */

  function renderMatches() {
    matchesList.innerHTML = "";
    picked = new Set();

    if (!matches.length) {
      resultsTitle.textContent = "Совпадений пока нет";
      resultsSub.textContent = "Попробуйте другой предмет или другое время.";
      results.hidden = false;
      resultsEmpty.hidden = true;
      updateCompanyButton();
      return;
    }

    resultsTitle.textContent = "Нашли " + matches.length + " совпадений";
    resultsSub.textContent = "Отметьте 1–3 учеников, чтобы собрать компанию.";

    matches.forEach(function (student) {
      const item = el("li", "match-item");
      item.dataset.name = student.name;

      const avatar = el("span", "avatar", initials(student.name));

      const body = el("div", "match-body");
      body.appendChild(el("p", "match-name", student.name));
      body.appendChild(el("p", "match-meta", student.subjects.join(" · ") + " · " + student.goal + " · " + student.level));

      const tags = el("div", "match-tags");
      student.slots.forEach(function (slot) { tags.appendChild(el("span", "", slot)); });
      tags.appendChild(el("span", "", "готовые материалы"));
      body.appendChild(tags);

      const side = el("div", "match-score");
      side.appendChild(el("b", "", student.score + "%"));
      side.appendChild(el("span", "", "совместимость"));
      const pick = el("button", "match-pick", "Пригласить");
      pick.type = "button";
      pick.setAttribute("aria-pressed", "false");
      pick.addEventListener("click", function () { togglePick(student, item, pick); });
      side.appendChild(pick);

      item.appendChild(avatar);
      item.appendChild(body);
      item.appendChild(side);
      matchesList.appendChild(item);
    });

    results.hidden = false;
    resultsEmpty.hidden = true;
    companyCard.hidden = true;
    updateCompanyButton();
  }

  function togglePick(student, item, button) {
    if (picked.has(student.name)) {
      picked.delete(student.name);
      item.classList.remove("is-picked");
      button.textContent = "Пригласить";
      button.setAttribute("aria-pressed", "false");
    } else if (picked.size >= 3) {
      toast("В компании максимум 4 ученика — включая вас");
      return;
    } else {
      picked.add(student.name);
      item.classList.add("is-picked");
      button.textContent = "В компании";
      button.setAttribute("aria-pressed", "true");
    }
    updateCompanyButton();
  }

  function updateCompanyButton() {
    const total = picked.size;
    createBtn.disabled = total < 1;
    createBtn.textContent = total ? "Создать компанию (" + total + " + вы)" : "Создать компанию";
    pickedCount.textContent = total ? "Отмечено: " + total : "Отметьте хотя бы одного ученика";
  }

  function createCompany() {
    const members = [user.name].concat(Array.from(picked));
    const company = {
      code: makeCode(),
      subject: user.subject,
      goal: user.goal,
      level: user.level,
      time: user.time,
      members: members,
      createdAt: Date.now()
    };
    const list = readCompanies();
    list.unshift(company);
    writeCompanies(list);
    renderCompanyCard(company);
    renderCompanies();
    toast("Компания " + company.code + " создана");
  }

  function renderCompanyCard(company) {
    companyCard.innerHTML = "";
    companyCard.hidden = false;

    companyCard.appendChild(el("h3", "", "Компания создана"));
    companyCard.appendChild(el("span", "company-code", company.code));
    companyCard.appendChild(el("p", "", company.subject + " · " + company.goal + " · " + company.time));

    const members = el("ul", "company-members");
    company.members.forEach(function (name) {
      members.appendChild(el("li", "", name));
    });
    companyCard.appendChild(members);

    companyCard.appendChild(el("p", "", "Скопируйте код и отправьте его ученикам — так они попадут в вашу компанию."));

    const copy = el("button", "btn btn-outline", "Скопировать код");
    copy.type = "button";
    copy.addEventListener("click", function () {
      const done = function () { toast("Код " + company.code + " скопирован"); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(company.code).then(done, function () { toast("Код: " + company.code); });
      } else {
        toast("Код: " + company.code);
      }
    });
    companyCard.appendChild(copy);
  }

  function renderCompanies() {
    const list = readCompanies();
    companiesList.innerHTML = "";
    if (!list.length) {
      myCompanies.hidden = true;
      return;
    }
    myCompanies.hidden = false;
    list.forEach(function (company) {
      const row = el("li", "");
      row.appendChild(el("span", "code", company.code));
      row.appendChild(el("span", "members", company.subject + " · " + company.members.join(", ")));
      const remove = el("button", "link", "удалить");
      remove.type = "button";
      remove.addEventListener("click", function () {
        writeCompanies(readCompanies().filter(function (item) { return item.code !== company.code; }));
        renderCompanies();
      });
      row.appendChild(remove);
      companiesList.appendChild(row);
    });
  }

  /* ---------- QR ---------- */

  function renderQr() {
    if (!qrLive || typeof QRCode === "undefined") return;
    try {
      qrLive.innerHTML = "";
      new QRCode(qrLive, {
        text: window.location.href,
        width: 200,
        height: 200,
        colorDark: "#1A1D1A",
        colorLight: "#FFFFFF",
        correctLevel: QRCode.CorrectLevel.M
      });
      if (qrStatic) qrStatic.hidden = true;
    } catch (error) {
      if (qrStatic) qrStatic.hidden = false;
    }
  }

  /* ---------- form ---------- */

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const data = {
      name: document.getElementById("name").value,
      subject: document.getElementById("subject").value,
      goal: document.getElementById("goal").value,
      level: document.getElementById("level").value,
      time: document.getElementById("time").value
    };
    const invalid = validate(data);
    if (invalid) {
      const field = document.getElementById(invalid);
      if (field) field.focus();
      return;
    }
    user = {
      name: data.name.trim(),
      subject: data.subject,
      goal: data.goal,
      level: data.level,
      time: data.time
    };
    matches = findMatches(user);
    renderMatches();
    results.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  createBtn.addEventListener("click", function () {
    if (!user || picked.size < 1) return;
    createCompany();
  });

  clearBtn.addEventListener("click", function () {
    if (!readCompanies().length) return;
    writeCompanies([]);
    renderCompanies();
    companyCard.hidden = true;
    toast("Список компаний очищен");
  });

  renderCompanies();
  renderQr();
})();
