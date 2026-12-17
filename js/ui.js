/* =========================================================
   Helpers de interfaz: creación de nodos, campos de formulario
   reutilizables y listas ordenables por arrastre.
   ========================================================= */
(function () {
  "use strict";

  // Iconos de la interfaz (trazos de 16×16, estilo del proyecto anterior).
  const ICONS = {
    grip: '<circle cx="6" cy="4" r="1"/><circle cx="10" cy="4" r="1"/><circle cx="6" cy="8" r="1"/><circle cx="10" cy="8" r="1"/><circle cx="6" cy="12" r="1"/><circle cx="10" cy="12" r="1"/>',
    eye: '<path d="M1.5 8s2.4-4.5 6.5-4.5S14.5 8 14.5 8s-2.4 4.5-6.5 4.5S1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2"/>',
    eyeOff: '<path d="M2 2l12 12M6.6 3.7A6.8 6.8 0 0 1 8 3.5c4.1 0 6.5 4.5 6.5 4.5a11 11 0 0 1-1.9 2.4M4.2 5A11 11 0 0 0 1.5 8s2.4 4.5 6.5 4.5c1 0 1.9-.3 2.7-.7"/>',
    trash: '<path d="M2.5 4h11M6 4V2.5h4V4M4 4l.7 9.5h6.6L12 4"/>',
    up: '<path d="M8 13V3M4 7l4-4 4 4"/>',
    down: '<path d="M8 3v10M4 9l4 4 4-4"/>',
    copy: '<rect x="5" y="5" width="9" height="9" rx="2"/><path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5"/>',
    duplicate: '<rect x="5" y="5" width="9" height="9" rx="2"/><path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5M9.5 7.5v4M7.5 9.5h4"/>',
    code: '<path d="M5.5 4.5L2 8l3.5 3.5M10.5 4.5L14 8l-3.5 3.5"/>',
    plus: '<path d="M8 3v10M3 8h10"/>',
    x: '<path d="M4 4l8 8M12 4l-8 8"/>',
    download: '<path d="M8 2.5v8M4.5 7L8 10.5 11.5 7M2.5 13.5h11"/>',
    upload: '<path d="M8 10.5v-8M4.5 6L8 2.5 11.5 6M2.5 13.5h11"/>',
    arrow: '<path d="M3 8h10M9 4l4 4-4 4"/>',
    search: '<circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/>',
    folder: '<path d="M1.5 4.5A1.5 1.5 0 0 1 3 3h3l1.5 1.5H13A1.5 1.5 0 0 1 14.5 6v6A1.5 1.5 0 0 1 13 13.5H3A1.5 1.5 0 0 1 1.5 12z"/>',
    file: '<path d="M4 1.5h5L12.5 5v9.5h-8.5zM9 1.5V5h3.5"/>',
    image: '<rect x="2" y="2.5" width="12" height="11" rx="1.5"/><circle cx="6" cy="6.5" r="1.2"/><path d="M14 11l-3.5-3.5L4 13.5"/>',
    check: '<path d="M3 8.5l3 3 7-7"/>',
    edit: '<path d="M10.8 2.7l2.5 2.5L5.6 12.9 2.5 13.5l.6-3.1z"/><path d="M9.3 4.2l2.5 2.5"/>',
    expand: '<path d="M9.5 2.5h4v4M13.5 2.5L9.2 6.8M6.5 13.5h-4v-4M2.5 13.5l4.3-4.3"/>',
    collapse: '<path d="M13.5 6.5h-4v-4M9.5 6.5l4-4M2.5 9.5h4v4M6.5 9.5l-4 4"/>',
    github: '',
    // Tipos de sección
    header: '<path d="M3 3v10M10 3v10M3 8h7M13 6.5V13"/>',
    about: '<circle cx="8" cy="5.5" r="2.8"/><path d="M2.5 14c.6-2.8 2.8-4.3 5.5-4.3s4.9 1.5 5.5 4.3"/>',
    tech: '<path d="M8 1.8L14 5 8 8.2 2 5z"/><path d="M2 8l6 3.2L14 8M2 11l6 3.2 6-3.2"/>',
    stats: '<path d="M2 14h12M4 11V8M7 11V4M10 11V6M13 11V2.5"/>',
    socials: '<circle cx="8" cy="8" r="2.6"/><path d="M10.6 8v1.2a1.9 1.9 0 0 0 3.8 0V8A6.4 6.4 0 1 0 11.9 13"/>',
    projects: '<path d="M1.5 4.5A1.5 1.5 0 0 1 3 3h3l1.5 1.5H13A1.5 1.5 0 0 1 14.5 6v6A1.5 1.5 0 0 1 13 13.5H3A1.5 1.5 0 0 1 1.5 12z"/>',
    custom: '<rect x="1.5" y="3" width="13" height="10" rx="1.5"/><path d="M4 10.5v-5l2 2.4 2-2.4v5M11 5.5v5M9.5 9l1.5 1.5L12.5 9"/>',
    divider: '<path d="M2 8h12"/><path d="M5 4.5h6M5 11.5h6" opacity=".5"/>',
    sparkle: '<path d="M8 1.5l1.6 4.9 4.9 1.6-4.9 1.6L8 14.5l-1.6-4.9L1.5 8l4.9-1.6z"/>',
    doc: '<path d="M6.5 4h7M6.5 8h7M6.5 12h4.5"/><circle cx="3" cy="4" r=".7"/><circle cx="3" cy="8" r=".7"/><circle cx="3" cy="12" r=".7"/>',
    badge: '<rect x="1.5" y="5" width="13" height="6" rx="1.5"/><path d="M6.5 5v6"/>',
    alignLeft: '<path d="M2.5 4h11M2.5 8h7M2.5 12h9"/>',
    alignCenter: '<path d="M2.5 4h11M4.5 8h7M3.5 12h9"/>',
    info: '<circle cx="8" cy="8" r="6.5"/><path d="M8 7.2v4M8 4.8v.01"/>',
    bulb: '<path d="M5.5 11.5h5M6.3 14h3.4M8 1.8a4.4 4.4 0 0 0-2.6 8c.4.3.6.8.6 1.3v.4h4v-.4c0-.5.2-1 .6-1.3A4.4 4.4 0 0 0 8 1.8z"/>',
    report: '<rect x="1.8" y="2" width="12.4" height="9.5" rx="1.5"/><path d="M5 11.5V14l3-2.5M8 4.8v3.2M8 9.6v.01"/>',
    alert: '<path d="M8 1.8l6.5 11.4H1.5z"/><path d="M8 6.3v3.2M8 11.3v.01"/>',
    stop: '<path d="M5.3 1.8h5.4l3.8 3.8v5.4l-3.8 3.8H5.3l-3.8-3.8V5.6z"/><path d="M8 5v3.5M8 10.8v.01"/>',
    refresh: '<path d="M13.5 3v3.5H10M2.5 13V9.5H6"/><path d="M3.3 6.5a5 5 0 0 1 9.4-.8M12.7 9.5a5 5 0 0 1-9.4.8"/>',
  };

  function svg(name, size = 14, strokeWidth = 1.6) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
  }

  /** h("div", { class: "x", onclick: fn }, child, "texto") */
  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    if (attrs) {
      for (const [key, value] of Object.entries(attrs)) {
        if (value === undefined || value === null || value === false) continue;
        if (key === "class") el.className = value;
        else if (key === "html") el.innerHTML = value;
        else if (key === "dataset") Object.assign(el.dataset, value);
        else if (key.startsWith("on") && typeof value === "function") el.addEventListener(key.slice(2), value);
        else if (key in el && typeof value !== "string") el[key] = value;
        else el.setAttribute(key, value === true ? "" : value);
      }
    }
    for (const child of children.flat()) {
      if (child === null || child === undefined || child === false) continue;
      el.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
    return el;
  }

  let uid = 0;
  const nextId = (prefix = "f") => `${prefix}-${++uid}`;

  function iconButton(name, title, onClick, extraClass = "") {
    return h("button", {
      type: "button",
      class: `icon-btn ${extraClass}`.trim(),
      title,
      "aria-label": title,
      html: svg(name),
      onclick: (e) => {
        e.stopPropagation();
        onClick(e);
      },
    });
  }

  // ---------- Campos ----------

  function textField({ label, value = "", placeholder = "", multiline = false, rows = 4, maxlength, hint, mono = false, warn, onInput, onBlur }) {
    const id = nextId();
    const input = h(multiline ? "textarea" : "input", {
      id,
      class: mono ? "mono" : null,
      placeholder,
      maxlength,
      rows: multiline ? rows : null,
      spellcheck: multiline ? "true" : "false",
      autocomplete: "off",
    });
    if (!multiline) input.type = "text";
    input.value = value;
    const hintEl = hint ? h("p", { class: "field-hint" }, hint) : null;
    const field = h("div", { class: "text-field" }, label ? h("label", { for: id }, label) : null, input, hintEl);
    const check = () => warn && field.classList.toggle("warn", Boolean(warn(input.value)));
    check();
    input.addEventListener("input", () => {
      check();
      onInput && onInput(input.value);
    });
    if (onBlur) input.addEventListener("blur", () => onBlur(input.value));
    return field;
  }

  function segmented({ label, value, options, onChange, mono = true }) {
    const id = nextId("seg");
    const group = h("div", {
      class: "segmented" + (mono ? "" : " sans"),
      role: "radiogroup",
      "aria-labelledby": label ? id : null,
      style: `grid-template-columns: repeat(${options.length}, minmax(0, 1fr))`,
    });
    const sync = (v) =>
      group.querySelectorAll("button").forEach((b) => {
        const on = b.dataset.value === String(v);
        b.classList.toggle("active", on);
        b.setAttribute("aria-checked", on);
      });
    for (const [v, text, title] of options) {
      group.append(
        h("button", {
          type: "button",
          role: "radio",
          title: title || null,
          dataset: { value: String(v) },
          onclick: () => {
            sync(v);
            onChange(v);
          },
        }, text),
      );
    }
    sync(value);
    return h("div", { class: "text-field" }, label ? h("span", { class: "field-label", id }, label) : null, group);
  }

  function switchField({ label, checked, onChange, boxed = false }) {
    const input = h("input", { type: "checkbox" });
    input.checked = Boolean(checked);
    input.addEventListener("change", () => onChange(input.checked));
    return h("label", { class: "switch" + (boxed ? " boxed" : "") }, input, h("span", null, label));
  }

  function rangeField({ label, value, min, max, step = 1, suffix = "", onInput }) {
    const id = nextId("rng");
    const input = h("input", { type: "range", id, min, max, step });
    input.value = value;
    const out = h("output", { for: id });
    const paint = () => {
      const pct = ((input.value - min) / (max - min)) * 100;
      input.style.setProperty("--fill", `${pct}%`);
      out.textContent = `${input.value}${suffix}`;
    };
    paint();
    input.addEventListener("input", () => {
      paint();
      onInput(Number(input.value));
    });
    return h("div", { class: "range-field" }, h("div", { class: "range-head" }, h("label", { for: id }, label), out), input);
  }

  function chipToggle({ label, checked, onChange }) {
    const input = h("input", { type: "checkbox" });
    input.checked = Boolean(checked);
    input.addEventListener("change", () => onChange(input.checked));
    return h("label", { class: "toggle-chip" }, input, h("span", null, label));
  }

  function subhead(text, aside) {
    return h("div", { class: "subhead" }, h("span", null, text), aside || null);
  }

  // ---------- Listas ordenables (HTML5 drag & drop) ----------

  /**
   * Hace que los hijos [data-sort] de `list` se puedan reordenar arrastrando.
   * Si un hijo tiene un [data-handle], solo se arrastra desde ahí.
   */
  function sortable(list, { axis = "y", onReorder }) {
    let dragging = null;
    let armed = null;

    // Hijo directo de la lista que contiene el objetivo (admite listas anidadas).
    const childOf = (target) => {
      let n = target;
      while (n && n.parentNode !== list) n = n.parentNode;
      return n && n.dataset && n.dataset.sort !== undefined ? n : null;
    };

    list.addEventListener("pointerdown", (e) => {
      const item = childOf(e.target);
      if (!item) return;
      const handle = item.querySelector("[data-handle]");
      armed = !handle || e.target.closest("[data-handle]") ? item : null;
      list.querySelectorAll(":scope > [data-sort]").forEach((it) => (it.draggable = it === armed));
    });

    list.addEventListener("dragstart", (e) => {
      const item = childOf(e.target);
      if (!item || item !== armed || e.target !== item) return;
      dragging = item;
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", item.dataset.sort);
      requestAnimationFrame(() => item.classList.add("dragging"));
    });

    list.addEventListener("dragover", (e) => {
      if (!dragging) return;
      e.preventDefault();
      const over = childOf(e.target);
      if (!over || over === dragging) return;
      const r = over.getBoundingClientRect();
      const after = axis === "x" ? e.clientX > r.left + r.width / 2 : e.clientY > r.top + r.height / 2;
      list.insertBefore(dragging, after ? over.nextSibling : over);
    });

    list.addEventListener("drop", (e) => dragging && e.preventDefault());

    list.addEventListener("dragend", () => {
      if (!dragging) return;
      dragging.classList.remove("dragging");
      dragging.draggable = false;
      dragging = null;
      armed = null;
      const order = [...list.querySelectorAll(":scope > [data-sort]")].map((x) => x.dataset.sort);
      onReorder(order);
    });
  }

  /** Reordena `arr` (de objetos con id) según la lista de ids. */
  function reorderBy(arr, order, key = "id") {
    const map = new Map(arr.map((x) => [String(x[key]), x]));
    return order.map((id) => map.get(id)).filter(Boolean);
  }

  function moveItem(arr, index, delta) {
    const target = index + delta;
    if (target < 0 || target >= arr.length) return false;
    const [item] = arr.splice(index, 1);
    arr.splice(target, 0, item);
    return true;
  }

  function formatBytes(n) {
    if (n < 1024) return `${n} B`;
    return `${(n / 1024).toFixed(n < 10240 ? 1 : 0)} KB`;
  }

  window.RG = window.RG || {};
  window.RG.ui = {
    ICONS,
    svg,
    h,
    nextId,
    iconButton,
    textField,
    segmented,
    switchField,
    rangeField,
    chipToggle,
    subhead,
    sortable,
    reorderBy,
    moveItem,
    formatBytes,
  };
})();
