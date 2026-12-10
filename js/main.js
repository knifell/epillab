(() => {
  const WA = "996554006560";
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // Мастера: добавлять сюда, когда салон пришлёт фото и имена (фото — в assets/masters/).
  // Пример: { name: "Айгерим", role: "Лазерная эпиляция", photo: "assets/masters/aigerim.jpg" }
  const MASTERS = [];

  const form = $("[data-form]");
  if (MASTERS.length) {
    $("#masters").hidden = false;
    $("[data-masters-link]").hidden = false;
    $("[data-masters]").innerHTML = MASTERS.map((m) => `
      <article class="master">
        <img src="${esc(m.photo)}" alt="${esc(m.name)}" loading="lazy">
        <h3>${esc(m.name)}</h3>
        <p>${esc(m.role)}</p>
        <a class="link" href="#book" data-master="${esc(m.name)}">Записаться к мастеру</a>
      </article>`).join("");
    const field = $("[data-master-field]");
    field.hidden = false;
    form.master.add(new Option("Любой свободный", "Любой свободный"));
    MASTERS.forEach((m) => form.master.add(new Option(m.name, m.name)));
    document.querySelectorAll("[data-master]").forEach((a) => a.addEventListener("click", () => { form.master.value = a.dataset.master; }));
  }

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

  // «Записаться» у акции выбирает услугу
  document.querySelectorAll("[data-pick]").forEach((a) => a.addEventListener("click", () => { form.service.value = a.dataset.pick; }));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    if (!name) { form.name.focus(); return; }
    const master = MASTERS.length ? `\nМастер: ${form.master.value}` : "";
    const msg = `Здравствуйте! Хочу записаться.\nУслуга: ${form.service.value}${master}\nДень: ${form.day.value}, ${form.time.value.toLowerCase()}\nИмя: ${name}`;
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  });
})();
