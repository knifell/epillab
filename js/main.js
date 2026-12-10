(() => {
  const WA = "996554006560";
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const money = (n) => n.toLocaleString("ru-RU") + " сом";

  // Прайс салона (фото прайса от 15.12.2025, прислали 10.12.2026).
  const LASER_COMBOS = [
    ["Подмышки + бикини (глубокое)", 1500],
    ["Ноги до колен + подмышки + бикини (глубокое)", 2900],
    ["Глубокое бикини + ноги полностью", 3000],
    ["Руки до локтя + ноги до колен + бикини + подмышки", 3900]
  ];
  const LASER = [
    ["Подмышки", 700], ["Бикини (глубокое)", 1700], ["Ноги до колен", 1800], ["Ноги полностью", 3000],
    ["Руки до локтя", 1100], ["Руки полностью", 1800], ["Лицо", 1400], ["Усики", 700], ["Бакенбарды", 700],
    ["Шея спереди", 800], ["Шея сзади", 1000], ["Ареолы", 700], ["Живот половина", 1500], ["Живот", 2500],
    ["Спина половина", 1500], ["Спина", 3000], ["Ягодицы", 2000]
  ];
  const SUGAR = [
    ["Подмышки", 200], ["Бикини", 600], ["Ноги до колен", 699], ["Ноги полностью", 899], ["Руки до локтя", 350],
    ["Руки полностью", 500], ["Лицо", 799], ["Усики", 200], ["Бакенбарды", 399], ["Живот полоска", 200], ["Живот", 599],
    ["Грудь", 399], ["Спина половина", 300], ["Спина", 599], ["Ягодицы", 599], ["Затылок", 599]
  ];
  const OTHER = ["Восковая эпиляция", "Косметология", "Аппаратный массаж", "Консультация"];

  // Мастера (фото прислал салон). name/role/services — заполнить, когда салон напишет имена и кто что делает.
  // services: начала названий услуг из формы, например ["Лазер"], ["Шугаринг"], ["Косметология"].
  const MASTERS = [
    { name: "", role: "", photo: "assets/masters/m1.jpg" },
    { name: "", role: "", photo: "assets/masters/m2.jpg" },
    { name: "", role: "", photo: "assets/masters/m3.jpg" },
    { name: "", role: "", photo: "assets/masters/m4.jpg" },
    { name: "", role: "", photo: "assets/masters/m5.jpg" },
    { name: "", role: "", photo: "assets/masters/m6.jpg" }
  ];

  // --- прайс на странице ---
  const row = ([n, p]) => `<li><span>${esc(n)}</span><b>${money(p)}</b></li>`;
  $('[data-list="laser"]').innerHTML = LASER.map(row).join("");
  $('[data-list="sugar"]').innerHTML = SUGAR.map(row).join("");
  document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((x) => { x.classList.toggle("on", x === t); x.setAttribute("aria-selected", x === t); });
    document.querySelectorAll("[data-list]").forEach((l) => (l.hidden = l.dataset.list !== t.dataset.tab));
  }));

  // --- список услуг в форме ---
  const form = $("[data-form]");
  const sel = $("[data-services]");
  const group = (label, items) => {
    const g = document.createElement("optgroup"); g.label = label;
    items.forEach((v) => g.append(new Option(v, v))); sel.append(g);
  };
  group("Лазер: комплексы", LASER_COMBOS.map(([n, p]) => `Лазер: ${n.toLowerCase()} — ${money(p)}`));
  group("Лазерная эпиляция", LASER.map(([n, p]) => `Лазер: ${n.toLowerCase()} — ${money(p)}`));
  group("Шугаринг", SUGAR.map(([n, p]) => `Шугаринг: ${n.toLowerCase()} — ${money(p)}`));
  group("Другое", OTHER);

  // --- мастера ---
  const named = MASTERS.filter((m) => m.name);
  const does = (m, service) => !m.services || m.services.some((s) => service.startsWith(s));
  function fillMasters(keep) {
    const list = named.filter((m) => does(m, form.service.value));
    form.master.innerHTML = "";
    form.master.add(new Option("Любой свободный", "Любой свободный"));
    list.forEach((m) => form.master.add(new Option(m.name, m.name)));
    if (keep && list.some((m) => m.name === keep)) form.master.value = keep;
  }
  if (MASTERS.length) {
    $("#masters").hidden = false;
    $("[data-masters-link]").hidden = false;
    $("[data-masters]").innerHTML = MASTERS.map((m) => `
      <article class="master">
        <img src="${esc(m.photo)}" alt="${esc(m.name || "Мастер Epillab")}" loading="lazy" width="640" height="800">
        ${m.name ? `<h3>${esc(m.name)}</h3>` : ""}
        ${m.role ? `<p>${esc(m.role)}</p>` : ""}
        ${m.name ? `<a class="link" href="#book" data-master="${esc(m.name)}">Записаться к мастеру</a>` : ""}
      </article>`).join("");
  }
  if (named.length) {
    $("[data-master-field]").hidden = false;
    fillMasters();
    form.service.addEventListener("change", () => fillMasters(form.master.value));
    document.querySelectorAll("[data-master]").forEach((a) => a.addEventListener("click", () => {
      const m = named.find((x) => x.name === a.dataset.master);
      if (m && !does(m, form.service.value)) {
        const opt = [...form.service.options].find((o) => does(m, o.value));
        if (opt) form.service.value = opt.value;
      }
      fillMasters(a.dataset.master);
    }));
  }

  // «Записаться» у комплекса выбирает его в форме
  document.querySelectorAll("[data-pick]").forEach((a) => a.addEventListener("click", () => {
    const opt = [...form.service.options].find((o) => o.value.toLowerCase().startsWith(a.dataset.pick.toLowerCase()));
    if (opt) form.service.value = opt.value;
    if (named.length) fillMasters(form.master.value);
  }));

  // Нижняя кнопка — только после первого экрана
  const dock = $(".dock"), hero = $(".hero");
  if (dock && hero && "IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => dock.classList.toggle("show", !e.isIntersecting)).observe(hero);
  } else if (dock) dock.classList.add("show");

  // Дни: сегодня + 6
  const wd = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];
  const daySel = $("[data-days]");
  for (let i = 0; i < 7; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    const label = i === 0 ? "Сегодня" : i === 1 ? "Завтра" : `${wd[d.getDay()]}, ${d.getDate()}.${String(d.getMonth() + 1).padStart(2, "0")}`;
    daySel.add(new Option(label, label));
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    if (!name) { form.name.focus(); return; }
    const master = named.length ? `\nМастер: ${form.master.value}` : "";
    const msg = `Здравствуйте! Хочу записаться.\nУслуга: ${form.service.value}${master}\nДень: ${form.day.value}, ${form.time.value.toLowerCase()}\nИмя: ${name}`;
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  });
})();
