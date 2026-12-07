(function () {
  "use strict";

  const LEVELS = ["Базовый", "Средний", "Продвинутый"];
  const STORAGE_KEY = "deadline.companies";
  const PROFILE_KEY = "deadline.profile";
  const ACTIVE_KEY = "deadline.active";
  const MAX_COMPANIES = 10;
  const MAX_MEMBERS = 4;

  function $(id) { return document.getElementById(id); }

  const form = $("anketa");
  const nameInput = $("name");
  const subjectInput = $("subject");
  const goalInput = $("goal");
  const levelInput = $("level");
  const timeInput = $("time");
  const resultsEmpty = $("results-empty");
  const results = $("results");
  const resultsTitle = $("results-title");
  const resultsSub = $("results-sub");
  const matchesList = $("matches");
  const sortMode = $("sort-mode");
  const onlyTime = $("only-time");
  const createBtn = $("create-company");
  const pickedCount = $("picked-count");
  const companyCard = $("company-card");
  const myCompanies = $("my-companies");
  const companiesList = $("companies-list");
  const clearBtn = $("clear-companies");
  const exportBtn = $("export-companies");
  const importBtn = $("import-companies");
  const importFile = $("import-file");
  const qrLive = $("qr-live");
  const qrStatic = $("qr-static");
  const navToggle = $("nav-toggle");
  const mobileNav = $("mobile-nav");
  const backToTop = $("back-to-top");

  const inviteBanner = $("invite-banner");
  const cabinetEmpty = $("cabinet-empty");
  const cabinet = $("cabinet-body");
  const cabCode = $("cab-code");
  const cabStatus = $("cab-status");
  const cabTitle = $("cab-title");
  const cabMeta = $("cab-meta");
  const cabMembers = $("cab-members");
  const companySwitch = $("company-switch");
  const inviteBtn = $("invite-btn");
  const inviteBox = $("invite-box");
  const inviteUrl = $("invite-url");
  const copyInvite = $("copy-invite");
  const cdDays = $("cd-days");
  const cdDate = $("cd-date");
  const cdNote = $("cd-note");
  const kpiProgress = $("kpi-progress");
  const kpiProgressBar = $("kpi-progress-bar");
  const kpiTopics = $("kpi-topics");
  const kpiSessions = $("kpi-sessions");
  const kpiMaterials = $("kpi-materials");
  const nextSession = $("next-session");
  const sessionForm = $("session-form");
  const sDate = $("s-date");
  const sTime = $("s-time");
  const sTopic = $("s-topic");
  const sessionsList = $("sessions-list");
  const progressPercent = $("progress-percent");
  const progressBar = $("progress-bar");
  const topicsList = $("topics-list");
  const chatList = $("chat-list");
  const chatForm = $("chat-form");
  const chatInput = $("chat-input");
  const matFilters = $("mat-filters");
  const matFilterLabel = $("mat-filter-label");
  const matGroupHead = $("mat-group-head");
  const materialsList = $("materials-list");
  const ogeFilters = $("oge-subject-filters");
  const ogeTaskFilters = $("oge-task-filters");
  const ogeSubjectTitle = $("oge-subject-title");
  const ogeSubjectCount = $("oge-subject-count");
  const ogeGroupHead = $("oge-group-head");
  const ogeSources = $("oge-sources");
  const ogeMaterials = $("oge-materials");
  const ogeChangesList = $("oge-changes-list");
  const ogeFactSubjects = $("oge-fact-subjects");
  const ogeFactGroups = $("oge-fact-groups");
  const ogeFactMaterials = $("oge-fact-materials");
  const matSources = $("mat-sources");
  const openMaterialsBtn = $("open-materials");
  const tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));

  let user = null;
  let matches = [];
  let picked = new Set();
  let activeCode = "";
  let currentTab = "overview";
  let matFilter = "Все";
  let ogeSubject = "Математика";
  let ogeGroupId = "";
  let cabinetGroupId = "";
  let cabinetCode = "";
  let invite = null;

  try { activeCode = localStorage.getItem(ACTIVE_KEY) || ""; } catch (error) { activeCode = ""; }

  /* ---------- helpers ---------- */

  function initials(name) {
    return String(name || "?")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(function (part) { return part[0].toUpperCase(); })
      .join("");
  }

  function plural(number, one, few, many) {
    const n10 = Math.abs(number) % 10;
    const n100 = Math.abs(number) % 100;
    if (n10 === 1 && n100 !== 11) return one;
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return few;
    return many;
  }

  function goalFamily(goal) {
    return goal === "ЕГЭ" || goal === "ОГЭ" ? "экзамен" : goal;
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

  function pad2(number) { return number < 10 ? "0" + number : String(number); }

  function toISODate(date) {
    return date.getFullYear() + "-" + pad2(date.getMonth() + 1) + "-" + pad2(date.getDate());
  }

  function parseISODate(value) {
    if (!value) return null;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match) return null;
    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    return isNaN(date.getTime()) ? null : date;
  }

  function daysUntil(value) {
    const target = parseISODate(value);
    if (!target) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.round((target.getTime() - today.getTime()) / 86400000);
  }

  function formatDate(value, withWeekday) {
    const date = parseISODate(value);
    if (!date) return "";
    const options = { day: "numeric", month: "long" };
    if (withWeekday) options.weekday = "short";
    return date.toLocaleDateString("ru-RU", options);
  }

  function formatTime(timestamp) {
    const date = new Date(timestamp);
    return pad2(date.getHours()) + ":" + pad2(date.getMinutes());
  }

  function defaultExamDate(goal) {
    const now = new Date();
    if (goal === "Сессия") return toISODate(new Date(now.getTime() + 30 * 86400000));
    if (goal === "Язык") return toISODate(new Date(now.getTime() + 60 * 86400000));
    const year = now.getMonth() > 5 ? now.getFullYear() + 1 : now.getFullYear();
    return year + "-06-01";
  }

  function defaultSessionDate() {
    return toISODate(new Date(Date.now() + 86400000));
  }

  function subjectTopics(subject) {
    return SUBJECT_TOPICS[subject] || [];
  }

  function ogeGroups(subject) {
    return [OGE_DOCS_GROUP].concat(OGE_TASKS[subject] || []);
  }

  function ogeAllMaterials(subject) {
    return ogeGroups(subject).reduce(function (all, group) {
      return all.concat(group.materials);
    }, []);
  }

  function defaultOgeGroupId(groups) {
    const firstTaskGroup = groups.find(function (group) { return group.id !== "docs"; });
    return (firstTaskGroup || groups[0]).id;
  }

  function groupLabel(group) {
    return group.range || group.title;
  }

  function materialsFor(subject, goal) {
    if (goal === "ОГЭ") return ogeAllMaterials(subject);
    return MATERIALS[subject] || [];
  }

  function copyText(text, okMessage) {
    const fallback = function () {
      const field = document.createElement("textarea");
      field.value = text;
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      try {
        document.execCommand("copy");
        toast(okMessage);
      } catch (error) {
        toast(text);
      }
      field.remove();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(okMessage); }, fallback);
    } else {
      fallback();
    }
  }

  /* ---------- storage ---------- */

  function normalizeCompany(raw) {
    if (!raw || typeof raw !== "object" || typeof raw.code !== "string") return null;
    const members = Array.isArray(raw.members)
      ? raw.members.filter(function (name) { return typeof name === "string" && name.trim(); }).slice(0, MAX_MEMBERS)
      : [];
    const sessions = Array.isArray(raw.sessions)
      ? raw.sessions.filter(function (session) { return session && parseISODate(session.date); }).map(function (session) {
        return {
          id: String(session.id || session.date + "-" + session.time),
          date: session.date,
          time: typeof session.time === "string" ? session.time : "18:00",
          topic: typeof session.topic === "string" && session.topic ? session.topic : "Занятие"
        };
      })
      : [];
    const messages = Array.isArray(raw.messages)
      ? raw.messages.filter(function (message) { return message && typeof message.text === "string"; }).slice(-80).map(function (message) {
        return {
          author: String(message.author || "Участник"),
          text: message.text.slice(0, 300),
          ts: Number(message.ts) || Date.now(),
          me: Boolean(message.me)
        };
      })
      : [];
    return {
      code: raw.code,
      subject: typeof raw.subject === "string" ? raw.subject : "Математика",
      goal: typeof raw.goal === "string" ? raw.goal : "ЕГЭ",
      level: typeof raw.level === "string" ? raw.level : "Средний",
      time: typeof raw.time === "string" ? raw.time : "Вечер",
      members: members,
      createdAt: Number(raw.createdAt) || Date.now(),
      examDate: typeof raw.examDate === "string" ? raw.examDate : "",
      sessions: sessions,
      topics: raw.topics && typeof raw.topics === "object" ? raw.topics : {},
      materialsDone: raw.materialsDone && typeof raw.materialsDone === "object" ? raw.materialsDone : {},
      messages: messages,
      joined: Boolean(raw.joined)
    };
  }

  function readCompanies() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(list)) return [];
      return list.map(normalizeCompany).filter(Boolean);
    } catch (error) {
      return [];
    }
  }

  function writeCompanies(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, MAX_COMPANIES)));
    } catch (error) {
      /* приватный режим — просто не сохраняем */
    }
  }

  function updateCompany(code, mutate) {
    const list = readCompanies();
    const index = list.findIndex(function (item) { return item.code === code; });
    if (index === -1) return null;
    const next = normalizeCompany(mutate(list[index]));
    if (!next) return null;
    list[index] = next;
    writeCompanies(list);
    return next;
  }

  function setActive(code) {
    activeCode = code;
    try { localStorage.setItem(ACTIVE_KEY, code); } catch (error) { /* ignore */ }
  }

  function currentCompany() {
    const list = readCompanies();
    if (!list.length) return null;
    let company = list.find(function (item) { return item.code === activeCode; });
    if (!company) {
      company = list[0];
      setActive(company.code);
    }
    return company;
  }

  function readProfile() {
    try {
      const profile = JSON.parse(localStorage.getItem(PROFILE_KEY) || "null");
      return profile && typeof profile === "object" ? profile : null;
    } catch (error) {
      return null;
    }
  }

  function saveProfile(profile) {
    try { localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)); } catch (error) { /* ignore */ }
  }

  /* ---------- compatibility ---------- */

  function scoreParts(userData, student) {
    if (!Array.isArray(student.subjects) || student.subjects.indexOf(userData.subject) === -1) return null;
    const parts = [{ label: "предмет", value: 55 }];
    if (student.goal === userData.goal) parts.push({ label: "цель", value: 15 });
    else if (goalFamily(student.goal) === goalFamily(userData.goal)) parts.push({ label: "близкая цель", value: 6 });

    const a = LEVELS.indexOf(student.level);
    const b = LEVELS.indexOf(userData.level);
    if (a >= 0 && a === b) parts.push({ label: "уровень", value: 12 });
    else if (a >= 0 && Math.abs(a - b) === 1) parts.push({ label: "соседний уровень", value: 6 });

    if (student.slots.indexOf(userData.time) !== -1) parts.push({ label: "удобное время", value: 18 });

    const total = Math.min(99, parts.reduce(function (sum, part) { return sum + part.value; }, 0));
    return { total: total, parts: parts };
  }

  function findMatches(userData) {
    return STUDENTS
      .map(function (student) {
        const scored = scoreParts(userData, student);
        if (!scored) return null;
        return Object.assign({}, student, { score: scored.total, parts: scored.parts });
      })
      .filter(Boolean)
      .sort(function (a, b) { return b.score - a.score; })
      .slice(0, 5);
  }

  /* ---------- matches ---------- */

  function visibleMatches() {
    let list = matches.slice();
    if (onlyTime && onlyTime.checked && user) {
      list = list.filter(function (student) { return student.slots.indexOf(user.time) !== -1; });
    }
    const mode = sortMode ? sortMode.value : "score";
    if (mode === "time" && user) {
      list.sort(function (a, b) {
        const aTime = a.slots.indexOf(user.time) !== -1 ? 0 : 1;
        const bTime = b.slots.indexOf(user.time) !== -1 ? 0 : 1;
        return aTime - bTime || b.score - a.score;
      });
    } else if (mode === "level" && user) {
      const level = LEVELS.indexOf(user.level);
      list.sort(function (a, b) {
        return Math.abs(LEVELS.indexOf(a.level) - level) - Math.abs(LEVELS.indexOf(b.level) - level) || b.score - a.score;
      });
    } else {
      list.sort(function (a, b) { return b.score - a.score; });
    }
    return list;
  }

  function buildMatchItem(student) {
    const item = el("li", "match-item");
    item.dataset.name = student.name;
    if (picked.has(student.name)) item.classList.add("is-picked");

    item.appendChild(el("span", "avatar", initials(student.name)));

    const body = el("div", "match-body");
    body.appendChild(el("p", "match-name", student.name));
    body.appendChild(el("p", "match-meta", student.subjects.join(" · ") + " · " + student.goal + " · " + student.level));

    const tags = el("div", "match-tags");
    student.slots.forEach(function (slot) { tags.appendChild(el("span", "", slot)); });
    body.appendChild(tags);

    const why = el("details", "why");
    const summary = el("summary", "", "Почему " + student.score + "%?");
    const parts = el("ul", "why-list");
    student.parts.forEach(function (part) {
      parts.appendChild(el("li", "", "+" + part.value + " " + part.label));
    });
    why.appendChild(summary);
    why.appendChild(parts);
    body.appendChild(why);

    const side = el("div", "match-score");
    side.appendChild(el("b", "", student.score + "%"));
    side.appendChild(el("span", "", "совместимость"));

    const isPicked = picked.has(student.name);
    const pick = el("button", "match-pick", isPicked ? "В компании" : "Пригласить");
    pick.type = "button";
    pick.setAttribute("aria-pressed", isPicked ? "true" : "false");
    pick.addEventListener("click", function () { togglePick(student, item, pick); });
    side.appendChild(pick);

    item.appendChild(body);
    item.appendChild(side);
    return item;
  }

  function renderMatches() {
    if (!user) return;
    matchesList.innerHTML = "";
    const list = visibleMatches();

    results.hidden = false;
    resultsEmpty.hidden = true;
    companyCard.hidden = true;

    if (!matches.length) {
      resultsTitle.textContent = "Совпадений пока нет";
      resultsSub.textContent = "Попробуйте другой предмет или другое время.";
      updateCompanyButton();
      return;
    }

    if (!list.length) {
      resultsTitle.textContent = "Под фильтром никого";
      resultsSub.textContent = "Снимите фильтр «только в моё время» или поменяйте сортировку.";
      updateCompanyButton();
      return;
    }

    resultsTitle.textContent = "Нашли " + list.length + " " + plural(list.length, "совпадение", "совпадения", "совпадений");
    resultsSub.textContent = "Отметьте 1–3 учеников, чтобы собрать компанию. Нажмите на «Почему N%?», чтобы увидеть расчёт.";

    list.forEach(function (student) {
      matchesList.appendChild(buildMatchItem(student));
    });
    Array.prototype.forEach.call(matchesList.children, function (item, index) {
      item.style.animationDelay = Math.min(index * 45, 180) + "ms";
    });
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
    if (!user) return;
    const members = [user.name].concat(Array.from(picked));
    const code = makeCode();
    const company = normalizeCompany({
      code: code,
      subject: user.subject,
      goal: user.goal,
      level: user.level,
      time: user.time,
      members: members,
      createdAt: Date.now(),
      examDate: defaultExamDate(user.goal),
      sessions: [],
      topics: {},
      materialsDone: {},
      messages: [{
        author: members[1] || "Участник",
        text: "Привет! Давайте договоримся о первом занятии.",
        ts: Date.now() - 60000,
        me: false
      }]
    });
    const list = readCompanies();
    list.unshift(company);
    writeCompanies(list);
    setActive(code);
    renderCompanyCard(company);
    renderCompanies();
    renderCabinet();
    toast("Компания " + code + " создана — материалы по предмету уже в кабинете");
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

    companyCard.appendChild(el("p", "", "Код и ссылка-приглашение уже в кабинете: расписание, трекер тем и чат."));

    const actions = el("div", "company-card__actions");

    const copy = el("button", "btn btn-outline", "Скопировать код");
    copy.type = "button";
    copy.addEventListener("click", function () { copyText(company.code, "Код " + company.code + " скопирован"); });
    actions.appendChild(copy);

    const inviteLink = el("button", "btn btn-outline", "Ссылка-приглашение");
    inviteLink.type = "button";
    inviteLink.addEventListener("click", function () { copyText(buildInviteUrl(company), "Ссылка скопирована"); });
    actions.appendChild(inviteLink);

    const materials = el("button", "btn btn-primary", "Материалы по предмету");
    materials.type = "button";
    materials.addEventListener("click", function () {
      setActive(company.code);
      renderCabinet();
      setTab("materials");
      if (cabinet.scrollIntoView) cabinet.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    actions.appendChild(materials);

    const open = el("a", "btn btn-outline", "Открыть кабинет");
    open.href = "#cabinet";
    open.addEventListener("click", function () {
      setActive(company.code);
      renderCabinet();
    });
    actions.appendChild(open);

    companyCard.appendChild(actions);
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

      const info = el("div", "company-row-main");
      info.appendChild(el("span", "code", company.code));
      info.appendChild(el("span", "members", company.subject + " · " + company.goal + " · " + company.members.join(", ")));
      row.appendChild(info);

      const actions = el("div", "company-row-actions");

      const materials = el("button", "link", "материалы");
      materials.type = "button";
      materials.addEventListener("click", function () {
        setActive(company.code);
        renderCabinet();
        setTab("materials");
        if (cabinet.scrollIntoView) cabinet.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      actions.appendChild(materials);

      const open = el("button", "link", "открыть");
      open.type = "button";
      open.addEventListener("click", function () {
        setActive(company.code);
        renderCabinet();
        if (cabinet.scrollIntoView) cabinet.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      actions.appendChild(open);

      const inviteLink = el("button", "link", "пригласить");
      inviteLink.type = "button";
      inviteLink.addEventListener("click", function () {
        copyText(buildInviteUrl(company), "Ссылка для " + company.code + " скопирована");
      });
      actions.appendChild(inviteLink);

      const remove = el("button", "link", "удалить");
      remove.type = "button";
      remove.addEventListener("click", function () {
        writeCompanies(readCompanies().filter(function (item) { return item.code !== company.code; }));
        if (activeCode === company.code) {
          activeCode = "";
          try { localStorage.removeItem(ACTIVE_KEY); } catch (error) { /* ignore */ }
        }
        companyCard.hidden = true;
        renderCompanies();
        renderCabinet();
        toast("Компания " + company.code + " удалена");
      });
      actions.appendChild(remove);

      row.appendChild(actions);
      companiesList.appendChild(row);
    });
  }

  /* ---------- invite links ---------- */

  function b64urlEncode(text) {
    const bytes = new TextEncoder().encode(text);
    let binary = "";
    for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function b64urlDecode(text) {
    let value = text.replace(/-/g, "+").replace(/_/g, "/");
    while (value.length % 4) value += "=";
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function buildInviteUrl(company) {
    const payload = {
      code: company.code,
      subject: company.subject,
      goal: company.goal,
      level: company.level,
      time: company.time,
      members: company.members,
      createdAt: company.createdAt
    };
    return location.origin + location.pathname + "?invite=" + b64urlEncode(JSON.stringify(payload));
  }

  function parseInvite() {
    try {
      const params = new URLSearchParams(location.search);
      const raw = params.get("invite");
      if (!raw) return null;
      const data = JSON.parse(b64urlDecode(raw));
      return normalizeCompany(data);
    } catch (error) {
      return null;
    }
  }

  function renderInviteBanner() {
    inviteBanner.innerHTML = "";
    if (!invite) {
      inviteBanner.hidden = true;
      return;
    }
    inviteBanner.hidden = false;

    const text = el("div", "invite-banner__text");
    text.appendChild(el("p", "eyebrow eyebrow-light", "Приглашение"));
    text.appendChild(el("h3", "", "Вас пригласили в компанию " + invite.code));
    text.appendChild(el("p", "invite-banner__meta", invite.subject + " · " + invite.goal + " · " + invite.level + " · " + invite.time));
    text.appendChild(el("p", "invite-banner__members", "Участники: " + (invite.members.length ? invite.members.join(", ") : "пока никого")));
    inviteBanner.appendChild(text);

    const actions = el("div", "invite-banner__actions");
    const join = el("button", "btn btn-primary", "Присоединиться");
    join.type = "button";
    join.addEventListener("click", joinInvite);
    actions.appendChild(join);

    const dismiss = el("button", "btn btn-ghost", "Скрыть");
    dismiss.type = "button";
    dismiss.addEventListener("click", function () {
      invite = null;
      renderInviteBanner();
    });
    actions.appendChild(dismiss);
    inviteBanner.appendChild(actions);
  }

  function joinInvite() {
    if (!invite) return;
    const list = readCompanies();
    const existing = list.find(function (item) { return item.code === invite.code; });

    if (existing) {
      setActive(existing.code);
      toast("Вы уже в компании " + existing.code);
    } else {
      const profile = readProfile();
      const me = (user && user.name) || (profile && profile.name) || "";
      const company = normalizeCompany(invite);
      if (me && company.members.indexOf(me) === -1) {
        company.members = company.members.concat(me).slice(0, MAX_MEMBERS);
      }
      company.joined = true;
      company.createdAt = Date.now();
      if (!company.examDate) company.examDate = defaultExamDate(company.goal);
      company.messages = company.messages.concat([{
        author: "Deadline",
        text: "Вы присоединились к компании " + company.code + ". Договоритесь о первом занятии!",
        ts: Date.now(),
        me: false
      }]);
      list.unshift(company);
      writeCompanies(list);
      setActive(company.code);
      toast("Вы присоединились к компании " + company.code);
    }

    invite = null;
    renderInviteBanner();
    try { history.replaceState(null, "", location.pathname + location.hash); } catch (error) { /* ignore */ }
    renderCompanies();
    renderCabinet();
    if (cabinet.scrollIntoView) cabinet.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------- cabinet ---------- */

  function setTab(name) {
    currentTab = name;
    tabs.forEach(function (tab) {
      const active = tab.dataset.tab === name;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
    Array.prototype.forEach.call(document.querySelectorAll(".tab-panel"), function (panel) {
      const active = panel.dataset.panel === name;
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
    });
  }

  function progressOf(company) {
    const topics = subjectTopics(company.subject);
    const done = topics.filter(function (topic) { return company.topics[topic]; }).length;
    return {
      topics: topics,
      total: topics.length,
      done: done,
      percent: topics.length ? Math.round((done / topics.length) * 100) : 0
    };
  }

  function sessionDate(session) {
    const date = parseISODate(session.date);
    if (!date) return null;
    const parts = String(session.time || "18:00").split(":");
    date.setHours(Number(parts[0]) || 0, Number(parts[1]) || 0, 0, 0);
    return date;
  }

  function sortedSessions(company) {
    return company.sessions.slice().sort(function (a, b) {
      const aDate = sessionDate(a);
      const bDate = sessionDate(b);
      return (aDate ? aDate.getTime() : 0) - (bDate ? bDate.getTime() : 0);
    });
  }

  function relativeDays(value) {
    const days = daysUntil(value);
    if (days === null) return "";
    if (days === 0) return "сегодня";
    if (days === 1) return "завтра";
    if (days > 1) return "через " + days + " " + plural(days, "день", "дня", "дней");
    if (days === -1) return "вчера";
    return days + " " + plural(Math.abs(days), "день", "дня", "дней") + " назад";
  }

  function renderCountdown(company) {
    const days = daysUntil(company.examDate);
    cdDate.value = company.examDate || "";
    if (days === null) {
      cdDays.textContent = "—";
      cdNote.textContent = "Укажите дату экзамена — покажем, сколько осталось.";
      cdDays.classList.remove("is-soon");
      return;
    }
    cdDays.textContent = days > 0 ? String(days) : "0";
    if (days < 0) {
      cdNote.textContent = "Дата экзамена уже прошла — выберите следующую.";
    } else if (days === 0) {
      cdNote.textContent = "Экзамен сегодня. Удачи!";
    } else {
      cdNote.textContent = formatDate(company.examDate, true) + " · осталось " + days + " " + plural(days, "день", "дня", "дней");
    }
    cdDays.classList.toggle("is-soon", days >= 0 && days <= 14);
  }

  function renderOverview(company) {
    const progress = progressOf(company);
    kpiProgress.textContent = progress.percent + "%";
    kpiProgressBar.style.width = progress.percent + "%";
    kpiTopics.textContent = progress.done + " / " + progress.total;
    kpiSessions.textContent = String(company.sessions.length);

    const materials = materialsFor(company.subject, company.goal);
    const doneMaterials = materials.filter(function (material) { return company.materialsDone[material.title]; }).length;
    kpiMaterials.textContent = doneMaterials + " / " + materials.length;

    const next = sortedSessions(company).find(function (session) {
      const date = sessionDate(session);
      return date && date.getTime() >= Date.now();
    });

    nextSession.innerHTML = "";
    if (!next) {
      nextSession.appendChild(el("p", "", "Ближайших занятий нет — добавьте первое в разделе «Расписание»."));
      return;
    }
    nextSession.appendChild(el("span", "next-session__label", "Ближайшее занятие"));
    nextSession.appendChild(el("b", "", formatDate(next.date, true) + ", " + next.time + " · " + next.topic));
    nextSession.appendChild(el("span", "next-session__when", relativeDays(next.date)));
  }

  function renderSessions(company) {
    sessionsList.innerHTML = "";
    const list = sortedSessions(company);
    if (!list.length) {
      sessionsList.appendChild(el("li", "session-empty", "Пока нет занятий. Добавьте дату, время и тему — участники увидят расписание."));
      return;
    }
    list.forEach(function (session) {
      const date = sessionDate(session);
      const isPast = date && date.getTime() < Date.now();
      const row = el("li", "session-item" + (isPast ? " is-past" : ""));

      const when = el("div", "session-when");
      when.appendChild(el("b", "", formatDate(session.date, true)));
      when.appendChild(el("span", "", session.time));
      row.appendChild(when);

      const body = el("div", "session-body");
      body.appendChild(el("p", "session-topic", session.topic));
      body.appendChild(el("p", "muted small", isPast ? "занятие прошло" : relativeDays(session.date)));
      row.appendChild(body);

      const remove = el("button", "link session-remove", "удалить");
      remove.type = "button";
      remove.addEventListener("click", function () {
        updateCompany(company.code, function (item) {
          item.sessions = item.sessions.filter(function (entry) { return entry.id !== session.id; });
          return item;
        });
        refreshCompanyViews(["overview", "sessions"]);
        toast("Занятие удалено");
      });
      row.appendChild(remove);

      sessionsList.appendChild(row);
    });
  }

  function fillSessionTopics(company) {
    const previous = sTopic.value;
    sTopic.innerHTML = "";
    subjectTopics(company.subject).forEach(function (topic) {
      const option = document.createElement("option");
      option.value = topic;
      option.textContent = topic;
      sTopic.appendChild(option);
    });
    if (previous) {
      const exists = subjectTopics(company.subject).indexOf(previous) !== -1;
      if (exists) sTopic.value = previous;
    }
    if (!sDate.value) sDate.value = defaultSessionDate();
  }

  function renderProgress(company) {
    const progress = progressOf(company);
    progressPercent.textContent = progress.percent + "%";
    progressBar.style.width = progress.percent + "%";
    topicsList.innerHTML = "";

    if (!progress.topics.length) {
      topicsList.appendChild(el("li", "muted", "Для этого предмета темы пока не добавлены."));
      return;
    }

    progress.topics.forEach(function (topic) {
      const label = el("label", "topic");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.value = topic;
      input.checked = Boolean(company.topics[topic]);
      label.appendChild(input);
      label.appendChild(el("span", "topic-text", topic));
      topicsList.appendChild(label);
    });
  }

  function renderChat(company) {
    chatList.innerHTML = "";
    if (!company.messages.length) {
      chatList.appendChild(el("li", "chat-empty", "Сообщений пока нет — напишите первым."));
    }
    company.messages.slice(-50).forEach(function (message) {
      const item = el("li", "chat-msg" + (message.me ? " is-me" : ""));
      const meta = el("div", "chat-meta");
      meta.appendChild(el("b", "", message.author));
      meta.appendChild(el("time", "", formatTime(message.ts)));
      item.appendChild(meta);
      item.appendChild(el("p", "chat-text", message.text));
      chatList.appendChild(item);
    });
    chatList.scrollTop = chatList.scrollHeight;
  }

  function typeSlug(type) {
    if (type === "Конспект") return "notes";
    if (type === "Видео") return "video";
    if (type === "Документ") return "doc";
    return "tasks";
  }

  function renderGroupHead(container, group, total) {
    container.innerHTML = "";
    if (!group) return;
    const top = el("div", "materials-group-top");
    if (group.range) top.appendChild(el("span", "oge-range", group.range));
    top.appendChild(el("h4", "materials-group-title", group.title));
    container.appendChild(top);

    if (group.topics && group.topics.length) {
      const topics = el("p", "oge-topics");
      topics.appendChild(el("span", "oge-topics__label", "Темы: "));
      topics.appendChild(document.createTextNode(group.topics.join(" · ")));
      container.appendChild(topics);
    }

    if (total !== undefined) {
      container.appendChild(el("p", "muted small", total + " " + plural(total, "материал", "материала", "материалов")));
    }
  }

  function buildMaterialCard(company, material) {
    const done = Boolean(company.materialsDone[material.title]);
    const card = el("li", "material" + (done ? " is-done" : ""));

    const top = el("div", "material-top");
    top.appendChild(el("span", "material-type material-type--" + typeSlug(material.type), material.type));
    top.appendChild(el("span", "material-time", material.minutes + " мин"));
    card.appendChild(top);

    card.appendChild(el("p", "material-title", material.title));
    if (material.note) card.appendChild(el("p", "material-note", material.note));

    if (material.url) {
      const link = el("a", "link material-link", "Открыть на ФИПИ");
      link.href = material.url;
      link.target = "_blank";
      link.rel = "noopener";
      card.appendChild(link);
    }

    const toggle = el("button", "link material-toggle", done ? "Снять отметку" : "Отметить изученным");
    toggle.type = "button";
    toggle.addEventListener("click", function () {
      updateCompany(company.code, function (item) {
        if (item.materialsDone[material.title]) delete item.materialsDone[material.title];
        else item.materialsDone[material.title] = true;
        return item;
      });
      refreshCompanyViews(["overview", "materials"]);
    });
    card.appendChild(toggle);
    return card;
  }

  function renderMaterials(company) {
    materialsList.innerHTML = "";
    materialsList.classList.toggle("materials-list--tasks", company.goal === "ОГЭ");
    matFilters.innerHTML = "";
    matGroupHead.innerHTML = "";
    if (matSources) {
      matSources.innerHTML = "";
      matSources.hidden = true;
    }
    if (matFilterLabel) {
      matFilterLabel.textContent = company.goal === "ОГЭ" ? "Темы заданий" : "Тип материала";
    }

    if (company.goal === "ОГЭ") {
      const groups = ogeGroups(company.subject);
      if (!groups.some(function (group) { return group.id === cabinetGroupId; })) {
        cabinetGroupId = defaultOgeGroupId(groups);
      }
      const group = groups.find(function (item) { return item.id === cabinetGroupId; }) || groups[0];

      groups.forEach(function (item) {
        const active = item.id === group.id;
        const button = el("button", "chip" + (active ? " is-active" : ""), groupLabel(item));
        button.type = "button";
        button.setAttribute("aria-pressed", active ? "true" : "false");
        button.addEventListener("click", function () {
          cabinetGroupId = item.id;
          renderMaterials(company);
        });
        matFilters.appendChild(button);
      });

      renderGroupHead(matGroupHead, group, group.materials.length);
      renderSources(matSources, company.subject, group);
      materialsList.appendChild(el("li", "materials-hint",
        "Подборка ОГЭ-2027 по темам заданий. Отмечайте изученное — прогресс попадёт в обзор."));
      group.materials.forEach(function (material) {
        materialsList.appendChild(buildMaterialCard(company, material));
      });
      return;
    }

    const all = materialsFor(company.subject, company.goal);
    const filters = ["Все"];
    all.forEach(function (material) {
      if (filters.indexOf(material.type) === -1) filters.push(material.type);
    });
    if (filters.indexOf(matFilter) === -1) matFilter = "Все";

    filters.forEach(function (type) {
      const button = el("button", "chip" + (matFilter === type ? " is-active" : ""), type);
      button.type = "button";
      button.addEventListener("click", function () {
        matFilter = type;
        renderMaterials(company);
      });
      matFilters.appendChild(button);
    });

    const list = matFilter === "Все" ? all : all.filter(function (material) { return material.type === matFilter; });
    if (!list.length) {
      materialsList.appendChild(el("li", "muted", "Материалов этого типа пока нет."));
      return;
    }

    list.forEach(function (material) {
      materialsList.appendChild(buildMaterialCard(company, material));
    });
  }

  function refreshCompanyViews(parts) {
    const company = currentCompany();
    if (!company) return;
    const wanted = function (name) { return !parts || parts.indexOf(name) !== -1; };
    if (wanted("overview")) renderOverview(company);
    if (wanted("sessions")) renderSessions(company);
    if (wanted("progress")) renderProgress(company);
    if (wanted("chat")) renderChat(company);
    if (wanted("materials")) renderMaterials(company);
  }

  function renderCabinet() {
    const list = readCompanies();
    if (!list.length) {
      cabinet.hidden = true;
      cabinetEmpty.hidden = false;
      return;
    }

    let company = list.find(function (item) { return item.code === activeCode; });
    if (!company) {
      company = list[0];
      setActive(company.code);
    }

    cabinet.hidden = false;
    cabinetEmpty.hidden = true;

    if (company.code !== cabinetCode) {
      cabinetCode = company.code;
      cabinetGroupId = "";
    }

    cabCode.textContent = company.code;
    cabStatus.textContent = company.joined ? "вы участник" : "организатор";
    cabTitle.textContent = company.subject + " · " + company.goal;
    cabMeta.textContent = company.level + " · " + company.time + " · " + company.members.length + " " +
      plural(company.members.length, "участник", "участника", "участников");

    cabMembers.innerHTML = "";
    company.members.forEach(function (name, index) {
      const chip = el("span", "member-chip");
      chip.appendChild(el("span", "member-avatar", initials(name)));
      const label = (!company.joined && index === 0) ? name + " (вы)" : name;
      chip.appendChild(el("span", "", label));
      cabMembers.appendChild(chip);
    });

    companySwitch.innerHTML = "";
    list.forEach(function (item) {
      const option = document.createElement("option");
      option.value = item.code;
      option.textContent = item.code + " · " + item.subject;
      if (item.code === company.code) option.selected = true;
      companySwitch.appendChild(option);
    });

    renderCountdown(company);
    fillSessionTopics(company);
    inviteUrl.value = buildInviteUrl(company);

    renderOverview(company);
    renderSessions(company);
    renderProgress(company);
    renderChat(company);
    renderMaterials(company);
    setTab(currentTab);
  }

  /* ---------- OGE-2027 materials ---------- */

  function buildOgeCard(material) {
    const card = el("li", "material oge-card");

    const top = el("div", "material-top");
    top.appendChild(el("span", "material-type material-type--" + typeSlug(material.type), material.type));
    top.appendChild(el("span", "material-time", material.minutes + " мин"));
    card.appendChild(top);

    card.appendChild(el("p", "material-title", material.title));
    if (material.note) card.appendChild(el("p", "material-note", material.note));

    if (material.url) {
      const link = el("a", "link", "Открыть на ФИПИ");
      link.href = material.url;
      link.target = "_blank";
      link.rel = "noopener";
      card.appendChild(link);
    } else {
      const link = el("a", "link", "Разобрать в компании");
      link.href = "#app";
      card.appendChild(link);
    }

    return card;
  }

  function renderOgeChanges() {
    if (!ogeChangesList) return;
    ogeChangesList.innerHTML = "";
    OGE_CHANGES.forEach(function (change) {
      const item = el("li", "oge-change");
      item.appendChild(el("b", "", change.subject));
      item.appendChild(el("span", "", change.text));
      ogeChangesList.appendChild(item);
    });
  }

  function groupSources(subject, group) {
    const subjectSources = OGE_SUBJECT_SOURCES[subject] || {};
    const links = [
      { name: "ФИПИ", title: "Открытый банк заданий", url: OGE_SOURCES.fipiBank.url },
      { name: "Решу ОГЭ", title: "Каталог заданий по темам", url: subjectSources.trainer },
      { name: "Умскул", title: "Кодификатор ОГЭ-2027", url: subjectSources.codifier },
      { name: "Умскул", title: "Пробники ОГЭ-2027", url: subjectSources.probniki },
      {
        name: "ИнтернетУрок",
        title: (group && group.lessonsLabel) || subjectSources.lessonsLabel || "Видеоуроки по предмету",
        url: (group && group.lessons) || subjectSources.lessons
      }
    ];
    if (group && group.id === "docs") {
      links.push({ name: "ФИПИ", title: "Демоверсии и кодификаторы", url: OGE_FIPI_URL });
    }
    return links.filter(function (link) { return Boolean(link.url); });
  }

  function renderSources(container, subject, group) {
    if (!container) return;
    container.innerHTML = "";
    const links = groupSources(subject, group);
    container.hidden = !links.length;
    if (!links.length) return;

    container.appendChild(el("p", "sources__label", "Источники по теме задания"));
    const list = el("div", "source-list");
    links.forEach(function (item) {
      const link = el("a", "source-link");
      link.href = item.url;
      link.target = "_blank";
      link.rel = "noopener";
      link.appendChild(el("span", "source-name", item.name));
      link.appendChild(el("span", "source-title", item.title));
      link.appendChild(el("span", "source-arrow", "↗"));
      list.appendChild(link);
    });
    container.appendChild(list);
  }

  function renderOgeFacts() {
    const subjects = Object.keys(OGE_TASKS);
    const taskGroups = subjects.reduce(function (sum, subject) {
      return sum + OGE_TASKS[subject].length;
    }, 0);
    const materials = subjects.reduce(function (sum, subject) {
      return sum + ogeAllMaterials(subject).length;
    }, 0);
    if (ogeFactSubjects) ogeFactSubjects.textContent = String(subjects.length);
    if (ogeFactGroups) ogeFactGroups.textContent = String(taskGroups);
    if (ogeFactMaterials) ogeFactMaterials.textContent = String(materials);
  }

  function renderOgeSection() {
    if (!ogeFilters || !ogeMaterials) return;
    const subjects = Object.keys(OGE_TASKS);
    if (!subjects.length) return;
    if (subjects.indexOf(ogeSubject) === -1) ogeSubject = subjects[0];

    ogeFilters.innerHTML = "";
    subjects.forEach(function (subject) {
      const active = subject === ogeSubject;
      const button = el("button", "chip" + (active ? " is-active" : ""), subject);
      button.type = "button";
      button.setAttribute("aria-pressed", active ? "true" : "false");
      button.addEventListener("click", function () {
        ogeSubject = subject;
        ogeGroupId = "";
        renderOgeSection();
      });
      ogeFilters.appendChild(button);
    });

    const groups = ogeGroups(ogeSubject);
    if (!groups.some(function (group) { return group.id === ogeGroupId; })) {
      ogeGroupId = defaultOgeGroupId(groups);
    }
    const group = groups.find(function (item) { return item.id === ogeGroupId; }) || groups[0];

    ogeTaskFilters.innerHTML = "";
    groups.forEach(function (item) {
      const active = item.id === group.id;
      const button = el("button", "chip chip--task" + (active ? " is-active" : ""), groupLabel(item));
      button.type = "button";
      button.setAttribute("aria-pressed", active ? "true" : "false");
      button.addEventListener("click", function () {
        ogeGroupId = item.id;
        renderOgeSection();
      });
      ogeTaskFilters.appendChild(button);
    });

    const totalMaterials = ogeAllMaterials(ogeSubject).length;
    if (ogeSubjectTitle) ogeSubjectTitle.textContent = ogeSubject + " · ОГЭ-2027";
    if (ogeSubjectCount) {
      ogeSubjectCount.textContent = groups.length + " " + plural(groups.length, "тема", "темы", "тем") +
        " · " + totalMaterials + " " + plural(totalMaterials, "материал", "материала", "материалов");
    }

    renderGroupHead(ogeGroupHead, group, group.materials.length);
    renderSources(ogeSources, ogeSubject, group);

    ogeMaterials.innerHTML = "";
    group.materials.forEach(function (material) {
      ogeMaterials.appendChild(buildOgeCard(material));
    });
  }

  /* ---------- QR (загружается только при подходе к контактам) ---------- */

  let qrLoading = false;

  function renderQr() {
    if (!qrLive || typeof QRCode === "undefined") {
      if (qrStatic) qrStatic.hidden = false;
      return;
    }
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

  function loadQrLibrary() {
    if (typeof QRCode !== "undefined") {
      renderQr();
      return;
    }
    if (qrLoading) return;
    qrLoading = true;
    const script = document.createElement("script");
    script.src = "qrcode.min.js";
    script.async = true;
    script.onload = renderQr;
    script.onerror = function () {
      if (qrStatic) qrStatic.hidden = false;
    };
    document.head.appendChild(script);
  }

  function setupQr() {
    if (!qrLive) return;
    const target = document.getElementById("contacts") || qrLive;
    if (!("IntersectionObserver" in window)) {
      loadQrLibrary();
      return;
    }
    const observer = new IntersectionObserver(function (entries) {
      if (entries.some(function (entry) { return entry.isIntersecting; })) {
        observer.disconnect();
        loadQrLibrary();
      }
    }, { rootMargin: "400px 0px" });
    observer.observe(target);
  }

  /* ---------- export / import ---------- */

  function exportCompanies() {
    const list = readCompanies();
    if (!list.length) {
      toast("Пока нечего экспортировать");
      return;
    }
    const payload = { app: "deadline", version: 1, exportedAt: new Date().toISOString(), companies: list };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "deadline-companies.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    toast("Файл с компаниями скачан");
  }

  function importCompanies(file) {
    const reader = new FileReader();
    reader.onload = function () {
      try {
        const parsed = JSON.parse(String(reader.result));
        const incoming = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.companies) ? parsed.companies : []);
        const existing = readCompanies();
        let added = 0;
        incoming.map(normalizeCompany).filter(Boolean).forEach(function (company) {
          if (existing.some(function (item) { return item.code === company.code; })) return;
          existing.push(company);
          added += 1;
        });
        if (!added) {
          toast("Новых компаний в файле нет");
          return;
        }
        writeCompanies(existing);
        renderCompanies();
        renderCabinet();
        toast("Импортировано компаний: " + added);
      } catch (error) {
        toast("Не удалось прочитать файл");
      } finally {
        importFile.value = "";
      }
    };
    reader.onerror = function () {
      toast("Не удалось прочитать файл");
      importFile.value = "";
    };
    reader.readAsText(file);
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

  function restoreProfile() {
    const profile = readProfile();
    if (!profile) return;
    if (typeof profile.name === "string") nameInput.value = profile.name;
    if (profile.subject) subjectInput.value = profile.subject;
    if (profile.goal) goalInput.value = profile.goal;
    if (profile.level) levelInput.value = profile.level;
    if (profile.time) timeInput.value = profile.time;
  }

  /* ---------- events ---------- */

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const data = {
      name: nameInput.value,
      subject: subjectInput.value,
      goal: goalInput.value,
      level: levelInput.value,
      time: timeInput.value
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
    saveProfile(user);
    picked = new Set();
    matches = findMatches(user);
    renderMatches();
    if (results.scrollIntoView) results.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  if (sortMode) sortMode.addEventListener("change", renderMatches);
  if (onlyTime) {
    onlyTime.addEventListener("change", function () {
      if (!user) return;
      const visible = visibleMatches().map(function (student) { return student.name; });
      picked = new Set(Array.from(picked).filter(function (name) { return visible.indexOf(name) !== -1; }));
      renderMatches();
    });
  }

  createBtn.addEventListener("click", function () {
    if (!user || picked.size < 1) return;
    createCompany();
  });

  clearBtn.addEventListener("click", function () {
    if (!readCompanies().length) return;
    writeCompanies([]);
    activeCode = "";
    try { localStorage.removeItem(ACTIVE_KEY); } catch (error) { /* ignore */ }
    companyCard.hidden = true;
    renderCompanies();
    renderCabinet();
    toast("Список компаний очищен");
  });

  exportBtn.addEventListener("click", exportCompanies);

  importBtn.addEventListener("click", function () { importFile.click(); });

  importFile.addEventListener("change", function () {
    const file = importFile.files && importFile.files[0];
    if (file) importCompanies(file);
  });

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () { setTab(tab.dataset.tab); });
  });

  if (openMaterialsBtn) {
    openMaterialsBtn.addEventListener("click", function () {
      setTab("materials");
      const panel = document.getElementById("panel-materials");
      if (panel && panel.scrollIntoView) panel.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  companySwitch.addEventListener("change", function () {
    setActive(companySwitch.value);
    inviteBox.hidden = true;
    renderCabinet();
  });

  inviteBtn.addEventListener("click", function () {
    const company = currentCompany();
    if (!company) return;
    inviteUrl.value = buildInviteUrl(company);
    inviteBox.hidden = !inviteBox.hidden;
    if (!inviteBox.hidden) inviteUrl.select();
  });

  copyInvite.addEventListener("click", function () {
    copyText(inviteUrl.value, "Ссылка-приглашение скопирована");
  });

  cdDate.addEventListener("change", function () {
    const company = currentCompany();
    if (!company) return;
    updateCompany(company.code, function (item) {
      item.examDate = cdDate.value;
      return item;
    });
    const fresh = currentCompany();
    if (fresh) renderCountdown(fresh);
    toast("Дата экзамена сохранена");
  });

  sessionForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const company = currentCompany();
    if (!company) return;
    if (!parseISODate(sDate.value)) {
      toast("Выберите дату занятия");
      sDate.focus();
      return;
    }
    const session = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      date: sDate.value,
      time: sTime.value || "18:00",
      topic: sTopic.value || "Занятие"
    };
    updateCompany(company.code, function (item) {
      item.sessions.push(session);
      return item;
    });
    refreshCompanyViews(["overview", "sessions"]);
    sDate.value = defaultSessionDate();
    toast("Занятие добавлено: " + formatDate(session.date));
  });

  topicsList.addEventListener("change", function (event) {
    const input = event.target.closest ? event.target.closest('input[type="checkbox"]') : null;
    if (!input) return;
    const company = currentCompany();
    if (!company) return;
    updateCompany(company.code, function (item) {
      if (input.checked) item.topics[input.value] = true;
      else delete item.topics[input.value];
      return item;
    });
    const fresh = currentCompany();
    if (fresh) {
      renderProgress(fresh);
      renderOverview(fresh);
    }
  });

  chatForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const text = chatInput.value.trim();
    if (!text) return;
    const company = currentCompany();
    if (!company) return;
    const profile = readProfile();
    const author = (user && user.name) || (profile && profile.name) || "Вы";
    updateCompany(company.code, function (item) {
      item.messages.push({ author: author, text: text, ts: Date.now(), me: true });
      return item;
    });
    chatInput.value = "";
    const fresh = currentCompany();
    if (fresh) renderChat(fresh);
    toast("Сообщение отправлено");
    scheduleReply(company.code, author);
  });

  function scheduleReply(code, author) {
    const company = readCompanies().find(function (item) { return item.code === code; });
    if (!company) return;
    const others = company.members.filter(function (name) { return name !== author; });
    const responder = others.length ? others[Math.floor(Math.random() * others.length)] : "Участник";
    const text = CHAT_REPLIES[Math.floor(Math.random() * CHAT_REPLIES.length)];
    setTimeout(function () {
      updateCompany(code, function (item) {
        item.messages.push({ author: responder, text: text, ts: Date.now(), me: false });
        return item;
      });
      const active = currentCompany();
      if (active && active.code === code) renderChat(active);
    }, 1100 + Math.random() * 700);
  }

  /* ---------- interface behaviour ---------- */

  function setupNavigation() {
    const header = document.querySelector(".site-header");
    const links = Array.prototype.slice.call(document.querySelectorAll(".nav a, .mobile-nav a"));
    const sections = ["how", "app", "cabinet", "materials", "about", "contacts"]
      .map(function (id) { return document.getElementById(id); })
      .filter(Boolean);

    if (navToggle && mobileNav) {
      const closeMenu = function () {
        navToggle.classList.remove("is-open");
        mobileNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        mobileNav.setAttribute("aria-hidden", "true");
        document.body.classList.remove("menu-open");
      };
      const openMenu = function () {
        navToggle.classList.add("is-open");
        mobileNav.classList.add("is-open");
        navToggle.setAttribute("aria-expanded", "true");
        mobileNav.setAttribute("aria-hidden", "false");
        document.body.classList.add("menu-open");
      };

      navToggle.addEventListener("click", function (event) {
        event.stopPropagation();
        if (mobileNav.classList.contains("is-open")) closeMenu();
        else openMenu();
      });
      mobileNav.addEventListener("click", function (event) {
        if (event.target.closest && event.target.closest("a")) closeMenu();
      });
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") closeMenu();
      });
      document.addEventListener("click", function (event) {
        if (!mobileNav.classList.contains("is-open")) return;
        if (mobileNav.contains(event.target) || navToggle.contains(event.target)) return;
        closeMenu();
      });
      window.addEventListener("resize", function () {
        if (window.innerWidth > 960) closeMenu();
      }, { passive: true });
    }

    let scheduled = false;
    const update = function () {
      const y = window.scrollY || window.pageYOffset || 0;
      if (header) header.classList.toggle("is-scrolled", y > 8);
      if (backToTop) backToTop.classList.toggle("is-visible", y > 640);

      let active = "";
      sections.forEach(function (section) {
        if (section.getBoundingClientRect().top <= 140) active = section.id;
      });
      links.forEach(function (link) {
        const isActive = Boolean(active) && link.getAttribute("href") === "#" + active;
        link.classList.toggle("is-active", isActive);
        if (isActive) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
      scheduled = false;
    };
    const onScroll = function () {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    update();

    if (backToTop) {
      backToTop.addEventListener("click", function () {
        const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      });
    }
  }

  function setupReveal() {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const selectors = [
      ".section-head",
      ".step",
      ".feature",
      ".oge-facts",
      ".oge-changes",
      ".contacts-grid > *",
      ".app-grid > *"
    ];
    const nodes = [];
    selectors.forEach(function (selector) {
      Array.prototype.forEach.call(document.querySelectorAll(selector), function (node) {
        if (nodes.indexOf(node) === -1) nodes.push(node);
      });
    });
    if (!nodes.length) return;

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
        setTimeout(function () { entry.target.style.removeProperty("--reveal-delay"); }, 750);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });

    nodes.forEach(function (node, index) {
      node.classList.add("reveal");
      node.style.setProperty("--reveal-delay", Math.min((index % 4) * 60, 180) + "ms");
      observer.observe(node);
    });
  }

  function animateNumber(node) {
    const target = Number(node.getAttribute("data-count")) || 0;
    const suffix = node.getAttribute("data-suffix") || "";
    const spaced = node.getAttribute("data-format") === "space";
    const duration = 1100;
    const start = performance.now();

    const frame = function (now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(target * eased);
      node.textContent = (spaced ? value.toLocaleString("ru-RU") : String(value)) + suffix;
      if (progress < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  function setupCounters() {
    const nodes = document.querySelectorAll("[data-count]");
    if (!nodes.length || !("IntersectionObserver" in window)) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        animateNumber(entry.target);
      });
    }, { threshold: 0.5 });
    Array.prototype.forEach.call(nodes, function (node) { observer.observe(node); });
  }

  /* ---------- init ---------- */

  invite = parseInvite();
  restoreProfile();
  renderCompanies();
  renderCabinet();
  renderOgeChanges();
  renderOgeFacts();
  renderOgeSection();
  renderInviteBanner();
  setupQr();
  setupNavigation();
  setupReveal();
  setupCounters();
})();
