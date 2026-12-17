(() => {
  const WA = "996554006560";
  const OPEN = 9, CLOSE = 22; // часы работы, время Оша
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const money = (n) => n.toLocaleString("ru-RU") + " сом";
  const plural = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 10 || h >= 20) ? b : c; };

  // Прайс салона (фото прайса от 15.12.2025, прислали 10.12.2026).
  const L = (n) => "laser|" + n;
  const CATS = [
    { id: "combo", title: "Комплексы", prefix: "Лазер", items: [
      ["Подмышки + бикини (глубокое)", 1500, [L("Подмышки"), L("Бикини (глубокое)")]],
      ["Ноги до колен + подмышки + бикини (глубокое)", 2900, [L("Ноги до колен"), L("Подмышки"), L("Бикини (глубокое)")]],
      ["Глубокое бикини + ноги полностью", 3000, [L("Бикини (глубокое)"), L("Ноги полностью")]],
      ["Подмышки + бикини + ноги полностью", 3500, [L("Подмышки"), L("Бикини (глубокое)"), L("Ноги полностью")]],
      ["Руки до локтя + ноги до колен + бикини + подмышки", 3900, [L("Руки до локтя"), L("Ноги до колен"), L("Бикини (глубокое)"), L("Подмышки")]],
      ["Ноги полностью + руки полностью + бикини + подмышки", 4500, [L("Ноги полностью"), L("Руки полностью"), L("Бикини (глубокое)"), L("Подмышки")]]] },
    { id: "laser", title: "Лазер", prefix: "Лазер", items: [
      ["Подмышки", 700], ["Бикини (глубокое)", 1700], ["Ноги до колен", 1800], ["Ноги полностью", 3000],
      ["Руки до локтя", 1100], ["Руки полностью", 1800], ["Лицо", 1400], ["Усики", 700], ["Бакенбарды", 700],
      ["Шея спереди", 800], ["Шея сзади", 1000], ["Ареолы", 700], ["Живот половина", 1500], ["Живот", 2500],
      ["Спина половина", 1500], ["Спина", 3000], ["Ягодицы", 2000]] },
    { id: "sugar", title: "Шугаринг", prefix: "Шугаринг", items: [
      ["Подмышки", 200], ["Бикини", 600], ["Ноги до колен", 699], ["Ноги полностью", 899], ["Руки до локтя", 350],
      ["Руки полностью", 500], ["Лицо", 799], ["Усики", 200], ["Бакенбарды", 399], ["Живот полоска", 200], ["Живот", 599],
      ["Грудь", 399], ["Спина половина", 300], ["Спина", 599], ["Ягодицы", 599], ["Затылок", 599]] },
    { id: "other", title: "Другое", prefix: "", items: [
      ["Восковая эпиляция", 0], ["Косметология", 0], ["Аппаратный массаж", 0], ["Консультация", 0]] }
  ];
  const key = (cat, name) => cat + "|" + name;
  const ITEMS = new Map();
  CATS.forEach((c) => c.items.forEach(([n, p, parts]) => ITEMS.set(key(c.id, n), {
    k: key(c.id, n), cat: c.id, name: n, price: p, parts: parts || [],
    label: c.prefix ? c.prefix + ": " + n.charAt(0).toLowerCase() + n.slice(1) : n })));
  const COMBOS = [...ITEMS.values()].filter((x) => x.parts.length);

  // Длительность лазера в минутах (прислал салон 16.12): эти зоны — по списку, любой комплекс — 25 мин,
  // остальные зоны лазера — по 25 мин. Шугаринг и «Другое» — время не показываем.
  const MIN = { "Бикини (глубокое)": 10, "Подмышки": 5, "Руки полностью": 15, "Ноги до колен": 15,
    "Живот": 15, "Спина": 15, "Ягодицы": 15, "Лицо": 15, "Бакенбарды": 5 };
  function minsOf(x) {
    if (x.parts.length) return 25;
    if (x.cat === "laser") return MIN[x.name] ?? 25;
    return null;
  }
  function duration() { // сумма, если время известно для всех выбранных
    const list = [...state.picked].map((k) => ITEMS.get(k));
    if (!list.length) return null;
    let s = 0; for (const x of list) { const m = minsOf(x); if (m === null) return null; s += m; }
    return s;
  }

  // Мастера (фото прислал салон). name/role/services — заполнить, когда салон напишет имена.
  // services: id категорий из CATS: "combo", "laser", "sugar", "other". Без services — мастер для всех услуг.
  // График от салона 16.12. from/to — часы (16.5 = 16:30), days — дни недели (0 = вс), без days — каждый день.
  // photo — когда салон подпишет, кто на каком фото (assets/masters/m1…m6). Без фото — буква имени.
  const MASTERS = [
    { name: "Айнагуль", branch: "Анар, Анар 15в", from: 9, to: 16, photo: "assets/masters/ainagul.jpg" },
    { name: "Айнура", branch: "Анар, Анар 15в", from: 16, to: 22, photo: "assets/masters/m3.jpg" },
    { name: "Сезим", branch: "Анар, Анар 15в", from: 9, to: 22, photo: "assets/masters/sezim.jpg" },
    { name: "Зыйнат", branch: "Шекер, Заднепровская 15", from: 9, to: 22, days: [0, 1, 2, 3, 6], photo: "assets/masters/m1.jpg" },
    { name: "Арина", branch: "Шекер, Заднепровская 15", from: 9, to: 16, photo: "assets/masters/m2.jpg" },
    { name: "Бактыгуль", branch: "Шекер, Заднепровская 15", sched: { 5: [17, 22], 6: [9, 22], 0: [9, 22] },
      note: "пт 17:00–22:00, сб–вс 9:00–22:00", photo: "assets/masters/m4.jpg" },
    { name: "Айзирек", branch: "Шекер, Заднепровская 15", from: 10, to: 18, photo: "assets/masters/m5.jpg" },
    { name: "Каныкей", branch: "Шекер, Заднепровская 15", from: 16.5, to: 22, days: [1, 4, 6], photo: "assets/masters/m6.jpg" }
  ];
  const hm = (x) => `${Math.floor(x)}:${x % 1 ? "30" : "00"}`;
  const DAYN = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];
  // sched — разные часы по дням {день: [с, до]}; иначе from/to + days. Дни Зыйнат — «кроме чт и пт».
  MASTERS.forEach((m) => {
    if (!m.sched) { m.sched = {}; for (let d = 0; d < 7; d++) if (!m.days || m.days.includes(d)) m.sched[d] = [m.from, m.to]; }
    const dd = m.days && m.days.length === 5 ? "кроме " + [0, 1, 2, 3, 4, 5, 6].filter((d) => !m.days.includes(d)).map((d) => DAYN[d]).join(" и ")
      : m.days ? m.days.map((d) => DAYN[d]).join(", ") : "";
    m.role = `Филиал ${m.branch} · ` + (m.note || `${hm(m.from)}–${hm(m.to)}${dd ? " (" + dd + ")" : ""}`);
  });
  const named = MASTERS.filter((m) => m.name);
  const ava = (m, cls) => m.photo ? `<img class="${cls}" src="${esc(m.photo)}" alt="" width="40" height="40">` : `<span class="${cls} any">${esc(m.name[0])}</span>`;

  // ---------- время Оша ----------
  const oshNow = () => new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Bishkek" }));
  const WD = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];
  const days = Array.from({ length: 14 }, (_, i) => { const d = oshNow(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); return d; });
  const dateStr = (d) => `${d.getDate()}.${String(d.getMonth() + 1).padStart(2, "0")}`;
  const dayLabel = (i) => i === 0 ? "Сегодня" : i === 1 ? "Завтра" : WD[days[i].getDay()];
  function slotsFor(i) {
    const limit = new Date(oshNow().getTime() + 60 * 60000), out = [];
    const m = typeof state !== "undefined" && named.find((x) => x.name === state.master);
    const wh = m && m.sched[days[i].getDay()];
    if (m && !wh) return out;
    const end = wh ? wh[1] : CLOSE, dur = (typeof state !== "undefined" && duration()) || 30; // процедура должна закончиться до конца смены
    for (let h = OPEN; h < CLOSE; h += 0.5) { // шаг 30 минут (просьба салона 16.12)
      if (wh && h < wh[0]) continue;
      if (h + dur / 60 > end) continue;
      const hh = Math.floor(h), mm = h % 1 ? 30 : 0;
      const t = new Date(days[i]); t.setHours(hh, mm, 0, 0);
      out.push({ t: String(hh).padStart(2, "0") + ":" + (mm ? "30" : "00"), off: t < limit });
    }
    return out;
  }

  // ---------- состояние ----------
  const state = { picked: new Set(), cat: "combo", master: "Любой", day: null, time: null, note: "" };
  state.day = days.findIndex((_, i) => slotsFor(i).some((s) => !s.off));
  const form = $("[data-form]");
  const total = () => [...state.picked].reduce((s, k) => s + (ITEMS.get(k)?.price || 0), 0);

  // ---------- выбор услуг с учётом комплексов ----------
  // Зоны лазера: у комплекса — его зоны, у отдельной зоны — она сама. «До колен» входит в «ноги полностью», «до локтя» — в «руки полностью».
  const SUPER = { [L("Ноги до колен")]: L("Ноги полностью"), [L("Руки до локтя")]: L("Руки полностью") };
  const zonesOf = (k) => { const it = ITEMS.get(k); return it.parts.length ? it.parts : it.cat === "laser" ? [k] : []; };
  const zOverlap = (a, b) => a === b || SUPER[a] === b || SUPER[b] === a;
  const covers = (zs, z) => zs.some((x) => x === z || SUPER[z] === x); // набор zs уже включает зону z
  function add(k) {
    const it = ITEMS.get(k), nz = zonesOf(k);
    state.note = "";
    if (nz.length) {
      // всё уже входит в один выбранный пункт (например, зона в комплексе) — не добавлять
      const holder = [...state.picked].find((p) => p !== k && nz.every((z) => covers(zonesOf(p), z)));
      if (holder) { state.note = `«${it.name}» уже входит в «${ITEMS.get(holder).name}».`; return; }
      // пересекается с выбранными — убрать их, а их непересекающиеся зоны оставить по отдельности
      for (const p of [...state.picked]) {
        const pz = zonesOf(p);
        if (!pz.some((a) => nz.some((b) => zOverlap(a, b)))) continue;
        state.picked.delete(p);
        if (pz.length > 1) pz.filter((z) => !covers(nz, z) && !nz.some((b) => zOverlap(z, b))).forEach((z) => state.picked.add(z));
      }
    }
    state.picked.add(k);
  }
  function toggle(k, force) {
    const on = force ?? !state.picked.has(k);
    on ? add(k) : (state.picked.delete(k), state.note = "");
    clearError();
    renderAll(); fixDay();
  }
  function suggestion() { // самый дешёвый набор (комплексы + отдельные зоны) для тех же зон лазера
    const laser = [...state.picked].filter((k) => zonesOf(k).length);
    const Z = [...new Set(laser.flatMap(zonesOf))];
    if (!Z.length) return null;
    const now = laser.reduce((s, k) => s + ITEMS.get(k).price, 0);
    let best = null;
    for (let mask = 0; mask < 1 << COMBOS.length; mask++) {
      const cs = COMBOS.filter((_, i) => mask & (1 << i)), used = cs.flatMap((c) => c.parts);
      if (new Set(used).size !== used.length || !used.every((z) => Z.includes(z))) continue;
      const rest = Z.filter((z) => !used.includes(z));
      const cost = cs.reduce((s, c) => s + c.price, 0) + rest.reduce((s, z) => s + ITEMS.get(z).price, 0);
      if (!best || cost < best.cost) best = { cost, items: [...cs.map((c) => c.k), ...rest] };
    }
    if (!best || best.cost >= now) return null;
    const cs = best.items.filter((k) => ITEMS.get(k).parts.length);
    return { items: best.items, save: now - best.cost, name: cs.map((k) => ITEMS.get(k).name).join(" + ") };
  }
  function applySuggestion() {
    const s = suggestion(); if (!s) return;
    [...state.picked].filter((k) => zonesOf(k).length).forEach((k) => state.picked.delete(k));
    s.items.forEach((k) => state.picked.add(k));
    state.note = ""; renderAll(); fixDay();
  }

  // ---------- отрисовка ----------
  function renderPriceLists() {
    const row = (catId) => ([n, p]) => {
      const k = key(catId, n), on = state.picked.has(k);
      return `<li><span>${esc(n)}</span><b>${money(p)}</b>
        <button type="button" class="add${on ? " on" : ""}" data-add="${esc(k)}" aria-pressed="${on}" aria-label="${on ? "Убрать из записи" : "Добавить в запись"}: ${esc(n)}">${on ? "✓" : "+"}</button></li>`;
    };
    $('[data-list="laser"]').innerHTML = CATS[1].items.map(row("laser")).join("");
    $('[data-list="sugar"]').innerHTML = CATS[2].items.map(row("sugar")).join("");
  }
  function renderCats() {
    $("[data-cats]").innerHTML = CATS.map((c) => {
      const n = [...state.picked].filter((k) => k.startsWith(c.id + "|")).length;
      return `<button type="button" class="seg-btn${c.id === state.cat ? " on" : ""}" aria-pressed="${c.id === state.cat}" data-cat="${c.id}">${c.title}${n ? ` <i aria-label="выбрано ${n}">${n}</i>` : ""}</button>`;
    }).join("");
  }
  function renderZones() {
    const c = CATS.find((x) => x.id === state.cat);
    $("[data-zones]").innerHTML = c.items.map(([n, p]) => {
      const k = key(c.id, n), on = state.picked.has(k);
      return `<button type="button" class="opt${c.id === "combo" ? " wide" : ""}" aria-pressed="${on}" data-zone="${esc(k)}">
        <span>${esc(n)}</span><small>${p ? money(p) : "цена в WhatsApp"}</small></button>`;
    }).join("");
  }
  const doesAll = (m) => !m.services || [...state.picked].every((k) => m.services.includes(k.split("|")[0]));
  function renderMasters() {
    if (!named.length) return;
    const list = named.filter(doesAll);
    if (state.master !== "Любой" && !list.some((m) => m.name === state.master)) state.master = "Любой";
    $("[data-master-chips]").innerHTML = [`<button type="button" class="opt person" aria-pressed="${state.master === "Любой"}" data-master-pick="Любой"><span class="ava any">★</span><span>Любой свободный</span></button>`]
      .concat(list.map((m) => `<button type="button" class="opt person" aria-pressed="${state.master === m.name}" data-master-pick="${esc(m.name)}">
        ${ava(m, "ava")}<span>${esc(m.name)}${m.role ? `<small>${esc(m.role)}</small>` : ""}</span></button>`)).join("");
  }
  function fixDay() { // после смены мастера: если в выбранный день он не работает — первый его рабочий день
    if (state.day === null || state.day < 0 || !slotsFor(state.day).some((s) => !s.off))
      state.day = days.findIndex((_, i) => slotsFor(i).some((s) => !s.off));
    renderDays(); renderTimes();
  }
  function renderDays() {
    $("[data-days]").innerHTML = days.map((d, i) => {
      const full = slotsFor(i).every((s) => s.off);
      return `<button type="button" class="opt day" aria-pressed="${state.day === i}" data-day="${i}" ${full ? "disabled" : ""} aria-label="${dayLabel(i)}, ${dateStr(d)}"><small>${dayLabel(i)}</small><span>${dateStr(d)}</span></button>`;
    }).join("");
  }
  function renderTimes() {
    const box = $("[data-times]");
    if (state.day < 0 || state.day === null) { box.innerHTML = `<p class="hint">Выберите день</p>`; return; }
    const free = slotsFor(state.day).filter((s) => !s.off);
    if (state.time && !free.some((s) => s.t === state.time)) state.time = null;
    box.innerHTML = free.length
      ? free.map((s) => `<button type="button" class="opt time" aria-pressed="${state.time === s.t}" data-time="${s.t}">${s.t}</button>`).join("")
      : `<p class="hint">На этот день мест нет — выберите другой</p>`;
  }
  function renderSummary() {
    const box = $("[data-summary]"), list = [...state.picked].map((k) => ITEMS.get(k));
    const sug = suggestion(), sum = total(), free = list.some((x) => !x.price);
    box.innerHTML = `<p class="sum-title">Ваша запись</p>` + (list.length
      ? `<ul>${list.map((x) => `<li><span>${esc(x.label)}</span><b>${x.price ? money(x.price) : "—"}</b><button type="button" class="x" data-remove="${esc(x.k)}" aria-label="Убрать: ${esc(x.label)}">×</button></li>`).join("")}</ul>`
        + (state.note ? `<p class="note-in">${esc(state.note)}</p>` : "")
        + (sug ? `<div class="tip"><span>${sug.name ? `Комплексом «${esc(sug.name)}»` : "По отдельности"} дешевле на ${money(sug.save)}</span><button type="button" class="btn btn-sm" data-swap="1">Заменить</button></div>` : "")
        + `<p class="sum"><span>Итого</span><b>${sum ? money(sum) : "подскажем в WhatsApp"}</b></p>`
        + (duration() ? `<p class="hint small">Займёт примерно ${duration()} мин</p>` : "")
        + (sum && free ? `<p class="hint small">Цену остальных услуг подскажем в WhatsApp.</p>` : "")
      : (state.note ? `<p class="note-in">${esc(state.note)}</p>` : "") + `<p class="hint">Пока ничего не выбрано — выберите процедуры.</p>`);
    updateDock();
  }
  const dock = $(".dock"), toast = $("[data-toast]");
  function updateDock() {
    if (!dock) return;
    const n = state.picked.size, sum = total();
    dock.textContent = n ? `Записаться · ${n} ${plural(n, "услуга", "услуги", "услуг")}${sum ? " · " + money(sum) : ""}` : "Записаться";
  }
  let toastT;
  function showToast(text) {
    if (!toast) return;
    toast.textContent = text; toast.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => (toast.hidden = true), 2600);
  }
  function renderAll() { renderCats(); renderZones(); renderMasters(); renderPriceLists(); renderSummary(); }

  // ---------- ошибки ----------
  const errBox = $("[data-error]");
  function clearError() { errBox.textContent = ""; errBox.hidden = true; $$(".step.need").forEach((s) => s.classList.remove("need")); }
  function fail(msg, el) {
    clearError();
    const step = el.closest(".step");
    step.classList.add("need");
    step.append(errBox); errBox.textContent = msg; errBox.hidden = false;
    step.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // ---------- события (фокус сохраняется после перерисовки) ----------
  const ATTRS = ["cat", "zone", "add", "masterPick", "day", "time"];
  const attrName = (a) => "data-" + a.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
  document.addEventListener("click", (e) => {
    const t = e.target.closest("button, a");
    if (!t) return;
    const d = t.dataset;
    const keep = ATTRS.find((a) => d[a] !== undefined);
    const keepSel = keep ? `[${attrName(keep)}="${CSS.escape(d[keep])}"]` : null;
    if (d.tab) {
      $$(".tab").forEach((x) => { x.classList.toggle("on", x === t); x.setAttribute("aria-pressed", x === t); });
      $$("[data-list]").forEach((l) => (l.hidden = l.dataset.list !== d.tab));
    }
    else if (d.cat) { state.cat = d.cat; renderCats(); renderZones(); }
    else if (d.zone) toggle(d.zone);
    else if (d.remove) { toggle(d.remove, false); $("[data-summary] .x, [data-zones] .opt")?.focus(); }
    else if (d.swap) { applySuggestion(); showToast("Заменили на выгодный вариант"); }
    else if (d.add) {
      const was = state.picked.has(d.add); toggle(d.add);
      const now = state.picked.has(d.add);
      if (now) { state.cat = d.add.split("|")[0]; renderCats(); renderZones(); }
      const n = state.picked.size, sum = total();
      showToast(now ? `Добавлено · ${n} ${plural(n, "услуга", "услуги", "услуг")}${sum ? " · " + money(sum) : ""}` : was && !now ? "Убрано из записи" : state.note);
    }
    else if (d.masterPick) { state.master = d.masterPick; renderMasters(); fixDay(); }
    else if (d.day !== undefined) { state.day = +d.day; clearError(); renderDays(); renderTimes(); }
    else if (d.time) { state.time = d.time; clearError(); renderTimes(); }
    else if (d.pick) { const k = key("combo", d.pick); if (ITEMS.has(k)) { toggle(k, true); state.cat = "combo"; renderCats(); renderZones(); } }
    else if (d.masterBook) { state.master = d.masterBook; renderMasters(); fixDay(); }
    if (keepSel && document.activeElement === document.body) $(keepSel)?.focus({ preventScroll: true });
  });
  form.name.addEventListener("input", clearError);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    if (!state.picked.size) return fail("Выберите хотя бы одну процедуру.", $("[data-zones]"));
    if (state.day === null || state.day < 0) return fail("Выберите день.", $("[data-days]"));
    if (!state.time) return fail("Выберите время.", $("[data-times]"));
    if (slotsFor(state.day).find((s) => s.t === state.time)?.off) { state.time = null; renderDays(); renderTimes(); return fail("Это время уже прошло — выберите другое.", $("[data-times]")); }
    if (!name) { fail("Напишите ваше имя.", form.name); form.name.focus(); return; }
    clearError();
    const list = [...state.picked].map((k) => ITEMS.get(k)), d = days[state.day], sum = total();
    const msg = [
      "Здравствуйте! Хочу записаться в Epillab.", "",
      ...list.map((x) => `• ${x.label}${x.price ? " — " + money(x.price) : ""}`),
      ...(sum ? [`Итого: ${money(sum)}`] : []),
      ...(duration() ? [`Примерно: ${duration()} мин`] : []), "",
      ...(named.length && state.master === "Любой" ? ["Мастер: любой свободный (подскажите филиал)"] : []),
      ...(named.length && state.master !== "Любой" ? [`Мастер: ${state.master}${(named.find((x) => x.name === state.master) || {}).branch ? " (филиал " + named.find((x) => x.name === state.master).branch + ")" : ""}`] : []),
      `Когда: ${WD[d.getDay()]}, ${dateStr(d)}, ${state.time}`,
      `Имя: ${name}`
    ].join("\n");
    const url = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
    const w = window.open(url, "_blank");
    if (w) w.opener = null; else location.href = url;
    $("[data-ok]").hidden = false;
  });

  // ---------- мастера на странице ----------
  if (MASTERS.length) {
    $("#masters").hidden = false;
    $("[data-masters-link]").hidden = false;
    $("[data-masters]").innerHTML = MASTERS.map((m) => `
      <article class="master">
        ${m.photo ? `<img src="${esc(m.photo)}" alt="${esc(m.name || "Мастер Epillab")}" loading="lazy" width="640" height="800">` : `<div class="master-ph" aria-hidden="true">${esc(m.name[0])}</div>`}
        ${m.name ? `<h3>${esc(m.name)}</h3>` : ""}
        ${m.role ? `<p>${esc(m.role)}</p>` : ""}
        ${m.name ? `<a class="link" href="#book" data-master-book="${esc(m.name)}">Записаться к мастеру</a>` : ""}
      </article>`).join("");
  }
  if (named.length) {
    $("[data-master-step]").hidden = false;
    $("[data-step-num]").textContent = "3";
    $("[data-step-num2]").textContent = "4";
  }

  // Нижняя кнопка — после первого экрана и пока не видна форма
  const hero = $(".hero");
  if (dock && hero && "IntersectionObserver" in window) {
    let heroIn = true, bookIn = false;
    const sync = () => dock.classList.toggle("show", !heroIn && !bookIn);
    new IntersectionObserver(([e]) => { heroIn = e.isIntersecting; sync(); }).observe(hero);
    new IntersectionObserver(([e]) => { bookIn = e.isIntersecting; sync(); }, { threshold: 0.15 }).observe($("#book"));
  } else if (dock) dock.classList.add("show");

  renderAll(); renderDays(); renderTimes();
})();
