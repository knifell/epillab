(() => {
  const WA = "996554006560";
  const $ = (s, r = document) => r.querySelector(s);

  // Нижняя кнопка — только после первого экрана
  const dock = $(".dock"), hero = $(".hero");
  if (dock && hero && "IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => dock.classList.toggle("show", !e.isIntersecting)).observe(hero);
  } else if (dock) dock.classList.add("show");

  // Вкладки услуг
  document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((x) => { x.classList.toggle("on", x === t); x.setAttribute("aria-selected", x === t); });
    document.querySelectorAll("[data-list]").forEach((l) => (l.hidden = l.dataset.list !== t.dataset.tab));
  }));

  // Дни: сегодня + 6
  const wd = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];
  const daySel = $("[data-days]");
  for (let i = 0; i < 7; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    const label = i === 0 ? "Сегодня" : i === 1 ? "Завтра" : `${wd[d.getDay()]}, ${d.getDate()}.${String(d.getMonth() + 1).padStart(2, "0")}`;
    daySel.add(new Option(label, label));
  }

  // Кнопка «Записаться» у акции выбирает услугу
  const form = $("[data-form]");
  document.querySelectorAll("[data-pick]").forEach((a) => a.addEventListener("click", () => {
    form.service.value = a.dataset.pick;
  }));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    if (!name) { form.name.focus(); return; }
    const msg = `Здравствуйте! Хочу записаться.\nУслуга: ${form.service.value}\nДень: ${form.day.value}, ${form.time.value.toLowerCase()}\nИмя: ${name}`;
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  });
})();
