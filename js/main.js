(() => {
  const WA = "996554006560";
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // Мастера: добавлять сюда, когда салон пришлёт фото и имена (фото — в assets/masters/).
  // services — какие пункты из списка «Услуга» в форме делает мастер (по началу названия: "Лазер", "Акция", "Шугаринг", "Косметология"...).
  // Пример: { name: "Айгерим", role: "Лазерная эпиляция", photo: "assets/masters/aigerim.jpg", services: ["Лазер", "Акция"] }
  const MASTERS = [];

  const form = $("[data-form]");
  const does = (m, service) => !m.services || m.services.some((s) => service.startsWith(s));
  function fillMasters(keep) {
    const list = MASTERS.filter((m) => does(m, form.service.value));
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
        <img src="${esc(m.photo)}" alt="${esc(m.name)}" loading="lazy">
        <h3>${esc(m.name)}</h3>
        <p>${esc(m.role)}</p>
        <a class="link" href="#book" data-master="${esc(m.name)}">Записаться к мастеру</a>
      </article>`).join("");
    $("[data-master-field]").hidden = false;
    fillMasters();
    form.service.addEventListener("change", () => fillMasters(form.master.value));
    document.querySelectorAll("[data-master]").forEach((a) => a.addEventListener("click", () => {
      const m = MASTERS.find((x) => x.name === a.dataset.master);
      // выбрать первую услугу, которую делает мастер, затем его самого
      if (m && !does(m, form.service.value)) {
        const opt = [...form.service.options].find((o) => does(m, o.value));
        if (opt) form.service.value = opt.value;
      }
      fillMasters(a.dataset.master);
    }));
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
  document.querySelectorAll("[data-pick]").forEach((a) => a.addEventListener("click", () => {
    form.service.value = a.dataset.pick;
    if (MASTERS.length) fillMasters(form.master.value);
  }));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    if (!name) { form.name.focus(); return; }
    const master = MASTERS.length ? `\nМастер: ${form.master.value}` : "";
    const msg = `Здравствуйте! Хочу записаться.\nУслуга: ${form.service.value}${master}\nДень: ${form.day.value}, ${form.time.value.toLowerCase()}\nИмя: ${name}`;
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  });
})();
