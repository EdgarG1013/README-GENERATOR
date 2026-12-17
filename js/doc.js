/* =========================================================
   Sección «Bloques»: un editor por líneas al estilo de ClickUp/Notion.
   Cada línea es un elemento (texto, título, lista, imagen, íconos…)
   que se puede arrastrar, convertir, sangrar o insertar con «/».
   ========================================================= */
(function () {
  "use strict";

  const { h, svg, sortable, reorderBy, moveItem } = RG.ui;
  const { BLOCKS, uid, esc } = RG.blocks;
  const { iconTag, iconChips } = RG.blocks.helpers;
  const icons = RG.icons;

  // ---------------------------------------------------------------------------
  // Tipos de elemento
  // ---------------------------------------------------------------------------

  const KINDS = {
    p: { label: "Texto", desc: "Párrafo con Markdown", glyph: "T", group: "basic", text: true, align: true, keys: "texto parrafo paragraph text", ph: "Escribe algo o pulsa «/» para insertar…" },
    h1: { label: "Título 1", desc: "Título grande", glyph: "H1", group: "basic", text: true, align: true, keys: "titulo heading encabezado h1", ph: "Título 1" },
    h2: { label: "Título 2", desc: "Título de sección", glyph: "H2", group: "basic", text: true, align: true, keys: "titulo heading encabezado h2", ph: "Título 2" },
    h3: { label: "Título 3", desc: "Subtítulo", glyph: "H3", group: "basic", text: true, align: true, keys: "titulo heading subtitulo h3", ph: "Título 3" },
    bullet: { label: "Lista", desc: "Lista con viñetas", glyph: "•", group: "basic", text: true, list: true, keys: "lista viñetas bullet ul", ph: "Elemento de la lista" },
    number: { label: "Lista numerada", desc: "1, 2, 3…", glyph: "1.", group: "basic", text: true, list: true, keys: "lista numerada numero ordered ol", ph: "Elemento de la lista" },
    todo: { label: "Tareas", desc: "Lista con casillas", glyph: "☑", group: "basic", text: true, list: true, keys: "tareas checklist todo casilla", ph: "Tarea" },
    quote: { label: "Cita", desc: "Texto destacado con borde", glyph: "❝", group: "basic", text: true, keys: "cita quote blockquote", ph: "Cita" },
    callout: { label: "Aviso", desc: "Nota, consejo o advertencia de GitHub", glyph: "!", group: "basic", text: true, keys: "aviso alerta nota callout tip warning", ph: "Texto del aviso" },
    code: { label: "Código", desc: "Bloque con resaltado", glyph: "</>", group: "basic", text: true, multiline: true, keys: "codigo code snippet", ph: "// tu código" },
    details: { label: "Desplegable", desc: "Contenido que se abre al hacer clic", glyph: "▸", group: "basic", text: true, multiline: true, keys: "desplegable details toggle acordeon", ph: "Contenido al desplegar (admite Markdown)" },
    image: { label: "Imagen", desc: "Imagen, GIF o banner por URL", icon: "image", group: "media", align: true, keys: "imagen image gif banner foto" },
    icons: { label: "Íconos", desc: "Fila de íconos de Dashboard Icons", icon: "tech", group: "media", align: true, keys: "iconos icons tecnologias stack" },
    badge: { label: "Insignia", desc: "Badge de shields.io", icon: "badge", group: "media", align: true, keys: "insignia badge shields boton" },
    divider: { label: "Separador", desc: "Línea horizontal", icon: "divider", group: "media", keys: "separador divider linea hr" },
  };

  const DEFAULTS = {
    bullet: { level: 0 },
    number: { level: 0 },
    todo: { level: 0, checked: false },
    callout: { variant: "NOTE" },
    code: { lang: "" },
    details: { summary: "Ver más" },
    image: { src: "", alt: "", width: "", href: "" },
    icons: { icons: [], size: 40 },
    badge: { label: "GitHub", color: "181717", logo: "github", href: "", style: "for-the-badge" },
  };

  const ALERTS = [["NOTE", "Nota"], ["TIP", "Consejo"], ["IMPORTANT", "Importante"], ["WARNING", "Advertencia"], ["CAUTION", "Precaución"]];
  const BADGE_COLORS = ["181717", "2563eb", "16a34a", "b6f36a", "8b5cf6", "ec4899", "ef4444", "f97316", "eab308", "6b7280"];
  const IMG_WIDTHS = [["", "Auto"], ["100%", "100%"], ["75%", "75%"], ["50%", "50%"], ["25%", "25%"]];
  const ICON_SIZES = [32, 40, 48, 64];
  const BULLETS = ["•", "◦", "▪"];

  function withDefaults(it) {
    for (const [k, v] of Object.entries(DEFAULTS[it.kind] || {})) {
      if (!(k in it)) it[k] = Array.isArray(v) ? [...v] : v;
    }
    if (it.text === undefined) it.text = "";
    return it;
  }
  const newItem = (kind, extra = {}) => withDefaults({ id: uid(), kind, text: "", ...extra });

  // ---------------------------------------------------------------------------
  // Markdown
  // ---------------------------------------------------------------------------

  const shield = (s) => encodeURIComponent(String(s).replace(/-/g, "--").replace(/_/g, "__"));

  function badgeUrl(b) {
    const label = (b.label || "").trim();
    if (!label) return "";
    const color = (b.color || "555555").replace(/^#/, "");
    let url = `https://img.shields.io/badge/${shield(label)}-${encodeURIComponent(color)}?style=${b.style || "for-the-badge"}`;
    if ((b.logo || "").trim()) url += `&logo=${encodeURIComponent(b.logo.trim().toLowerCase())}&logoColor=white`;
    return url;
  }

  function badgeTag(b) {
    const url = badgeUrl(b);
    if (!url) return "";
    const img = `<img src="${esc(url)}" alt="${esc(b.label.trim())}" />`;
    return b.href?.trim() ? `<a href="${esc(b.href.trim())}">${img}</a>` : img;
  }

  const lines = (t) => (t || "").replace(/\s+$/, "").replace(/^\n+/, "");

  function itemMd(it, ctx) {
    const text = lines(it.text);
    switch (it.kind) {
      case "p":
        return text.split("\n").join("<br>\n");
      case "h1":
      case "h2":
      case "h3": {
        const t = text.replace(/\s*\n\s*/g, " ").trim();
        return t ? `${"#".repeat(Number(it.kind[1]))} ${t}` : "";
      }
      case "quote":
        return text ? `> ${text.split("\n").join("<br>\n> ")}` : "";
      case "callout":
        return text ? `> [!${it.variant || "NOTE"}]\n> ${text.split("\n").join("<br>\n> ")}` : "";
      case "code": {
        if (!text) return "";
        const fence = text.includes("```") ? "~~~~" : "```";
        return `${fence}${(it.lang || "").trim()}\n${text}\n${fence}`;
      }
      case "details": {
        const summary = `<summary>${esc((it.summary || "").trim() || "Detalles")}</summary>`;
        return text ? `<details>\n${summary}\n\n${text}\n\n</details>` : `<details>\n${summary}\n</details>`;
      }
      case "image": {
        const src = (it.src || "").trim();
        if (!src) return "";
        const img = `<img src="${esc(src)}" alt="${esc(it.alt || "")}"${it.width ? ` width="${esc(it.width)}"` : ""} />`;
        return it.href?.trim() ? `<a href="${esc(it.href.trim())}">${img}</a>` : img;
      }
      case "icons":
        return (it.icons || []).map((i) => iconTag(i, { size: it.size || 40, embed: ctx.embed })).join("\n");
      case "divider":
        return "---";
      default:
        return "";
    }
  }

  /**
   * Agrupa los elementos: las listas consecutivas forman una sola lista (con sangría),
   * las insignias consecutivas van en la misma línea y los elementos centrados contiguos
   * comparten un <div align="center">.
   */
  function docMd(d, ctx) {
    const items = d.items || [];
    const chunks = [];
    let i = 0;
    while (i < items.length) {
      const it = items[i];
      const K = KINDS[it.kind];
      if (!K) { i++; continue; }

      if (K.list) {
        const out = [];
        const counters = [];
        const kinds = [];
        let prev = -1;
        while (i < items.length && KINDS[items[i].kind]?.list) {
          const li = items[i++];
          const text = lines(li.text).replace(/\n/g, "<br>");
          if (!text.trim()) continue;
          const lvl = Math.max(0, Math.min(li.level || 0, prev + 1));
          counters.length = kinds.length = lvl + 1;
          if (kinds[lvl] !== li.kind) counters[lvl] = 0;
          kinds[lvl] = li.kind;
          counters[lvl] = (counters[lvl] || 0) + 1;
          const marker = li.kind === "number" ? `${counters[lvl]}.` : li.kind === "todo" ? `- [${li.checked ? "x" : " "}]` : "-";
          out.push(`${"    ".repeat(lvl)}${marker} ${text}`);
          prev = lvl;
        }
        if (out.length) chunks.push({ md: out.join("\n"), align: "left" });
        continue;
      }

      if (it.kind === "badge") {
        const align = it.align || "left";
        const tags = [];
        while (i < items.length && items[i].kind === "badge" && (items[i].align || "left") === align) {
          const tag = badgeTag(items[i++]);
          if (tag) tags.push(tag);
        }
        if (tags.length) chunks.push({ md: tags.join("\n"), align });
        continue;
      }

      const md = itemMd(it, ctx);
      if (md.trim()) chunks.push({ md, align: K.align && it.align === "center" ? "center" : "left" });
      i++;
    }

    const out = [];
    for (let j = 0; j < chunks.length; ) {
      const align = chunks[j].align;
      const group = [];
      while (j < chunks.length && chunks[j].align === align) group.push(chunks[j++].md);
      out.push(align === "center" ? `<div align="center">\n\n${group.join("\n\n")}\n\n</div>` : group.join("\n\n"));
    }
    return out.join("\n\n");
  }

  // ---------------------------------------------------------------------------
  // Editor
  // ---------------------------------------------------------------------------

  const fold = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  function docEditor(d, ctx) {
    if (!Array.isArray(d.items)) d.items = [];
    d.items.forEach(withDefaults);

    const root = h("div", { class: "doc-editor" });
    const list = h("div", { class: "doc-lines" });
    const menu = h("div", { class: "doc-menu", role: "menu", hidden: true });
    let menuState = null;

    const index = (it) => d.items.indexOf(it);
    const rowOf = (it) => list.querySelector(`:scope > [data-sort="${it.id}"]`);
    const commit = () => ctx.commit();

    // ---------- Altura automática de los textarea ----------
    function autosize(el) {
      if (!el.isConnected) return;
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    }
    const autosizeAll = () => list.querySelectorAll("textarea").forEach(autosize);
    let lastWidth = 0;
    const ro = new ResizeObserver(([entry]) => {
      if (!list.isConnected) return ro.disconnect();
      const w = Math.round(entry.contentRect.width);
      if (w && w !== lastWidth) {
        lastWidth = w;
        autosizeAll();
      }
    });
    ro.observe(list);

    // ---------- Foco ----------
    function focusLine(it, caret = "end", field = null) {
      const row = it && rowOf(it);
      if (!row) return;
      const target = (field && row.querySelector(`[data-field="${field}"]`)) || row.querySelector("[data-primary]");
      if (!target) return;
      target.focus({ preventScroll: true });
      if (target.tagName === "TEXTAREA") {
        const pos = caret === "end" ? target.value.length : caret === "start" ? 0 : Math.min(caret, target.value.length);
        target.setSelectionRange(pos, pos);
      }
      row.scrollIntoView({ block: "nearest" });
    }

    function render(focus) {
      closeMenu();
      if (!d.items.length) d.items.push(newItem("p"));
      // Numeración y niveles efectivos (igual que en el Markdown).
      const info = new Map();
      let prev = -1;
      const counters = [];
      const kinds = [];
      for (const it of d.items) {
        if (!KINDS[it.kind]?.list) {
          prev = -1;
          counters.length = kinds.length = 0;
          continue;
        }
        const lvl = Math.max(0, Math.min(it.level || 0, prev + 1));
        counters.length = kinds.length = lvl + 1;
        if (kinds[lvl] !== it.kind) counters[lvl] = 0;
        kinds[lvl] = it.kind;
        counters[lvl] = (counters[lvl] || 0) + 1;
        info.set(it, { lvl, n: counters[lvl] });
        prev = lvl;
      }
      list.replaceChildren(...d.items.map((it) => lineNode(it, info.get(it))));
      // Foco síncrono: si se esperara un frame, las teclas escritas justo después se perderían.
      if (list.isConnected) {
        autosizeAll();
        if (focus) focusLine(focus.item, focus.caret, focus.field);
      } else {
        requestAnimationFrame(() => {
          autosizeAll();
          if (focus) focusLine(focus.item, focus.caret, focus.field);
        });
      }
    }

    function structural(focus) {
      commit();
      render(focus);
    }

    // ---------- Operaciones ----------
    function setKind(it, kind) {
      it.kind = kind;
      withDefaults(it);
    }

    function insertAfter(ref, item) {
      const i = ref ? index(ref) : d.items.length - 1;
      d.items.splice(i + 1, 0, item);
      return item;
    }

    function removeLine(it, { focusPrev = true } = {}) {
      const i = index(it);
      if (i < 0) return;
      d.items.splice(i, 1);
      const target = d.items[focusPrev ? Math.max(0, i - 1) : Math.min(i, d.items.length - 1)];
      structural(target ? { item: target, caret: "end" } : null);
    }

    function moveLine(it, delta, caret = "end") {
      if (moveItem(d.items, index(it), delta)) structural({ item: it, caret });
    }

    function duplicateLine(it) {
      const copy = JSON.parse(JSON.stringify(it));
      copy.id = uid();
      insertAfter(it, copy);
      structural({ item: copy });
    }

    function indent(it, delta) {
      const i = index(it);
      const prevItem = d.items[i - 1];
      const max = prevItem && KINDS[prevItem.kind]?.list ? (prevItem.level || 0) + 1 : 0;
      const next = Math.max(0, Math.min(Math.min(max, 4), (it.level || 0) + delta));
      if (next === (it.level || 0)) return false;
      it.level = next;
      return true;
    }

    /** Tras crear o convertir un elemento: acciones propias de cada tipo. */
    function afterKind(it) {
      if (it.kind === "divider") {
        const next = d.items[index(it) + 1];
        const p = next && next.kind === "p" && !next.text ? next : insertAfter(it, newItem("p"));
        structural({ item: p, caret: "start" });
      } else if (it.kind === "image" && !it.src) {
        structural({ item: it, field: "src" });
      } else if (it.kind === "badge") {
        structural({ item: it, field: "label" });
      } else if (it.kind === "icons" && !it.icons.length) {
        structural(null);
        pickIcons(it);
      } else {
        structural({ item: it, caret: "end" });
      }
    }

    function pickIcons(it) {
      icons.open({
        mode: "multi",
        selected: it.icons,
        title: "Íconos de la línea",
        onDone: (items) => {
          it.icons.splice(0, it.icons.length, ...items);
          structural({ item: it });
        },
      });
    }

    // ---------- Atajos de Markdown al escribir ----------
    const SHORTCUTS = [
      [/^###\s/, "h3"],
      [/^##\s/, "h2"],
      [/^#\s/, "h1"],
      [/^\[\s?\]\s/, "todo"],
      [/^[-*]\s\[\s?\]\s/, "todo"],
      [/^[-*+]\s/, "bullet"],
      [/^1[.)]\s/, "number"],
      [/^>\s/, "quote"],
      [/^```$/, "code"],
      [/^(---|\*\*\*)$/, "divider"],
    ];

    function onTextInput(it, el) {
      if (it.kind === "p" || it.kind === "bullet") {
        for (const [re, kind] of SHORTCUTS) {
          if (it.kind === "bullet" && kind !== "todo") continue;
          const m = el.value.match(re);
          if (!m) continue;
          it.text = el.value.slice(m[0].length);
          setKind(it, kind);
          if (kind === "divider") return afterKind(it);
          return structural({ item: it, caret: "start" });
        }
      }
      // Menú «/»: solo en una línea de texto vacía.
      if (KINDS[it.kind].text && !KINDS[it.kind].multiline && /^\/[^\s/]{0,24}$/u.test(el.value)) {
        openMenu({ mode: "slash", item: it, anchor: rowOf(it), query: el.value.slice(1) });
      } else if (menuState?.mode === "slash") {
        closeMenu();
      }
    }

    function wrapSelection(el, it, before, after = before) {
      const { selectionStart: s, selectionEnd: e, value } = el;
      const selected = value.slice(s, e) || (after === "](https://)" ? "texto" : "");
      el.setRangeText(before + selected + after, s, e, "end");
      if (!value.slice(s, e)) el.setSelectionRange(s + before.length, s + before.length + selected.length);
      it.text = el.value;
      autosize(el);
      commit();
    }

    function caretOnFirstRow(el) {
      if (el.selectionStart !== el.selectionEnd) return false;
      if (el.selectionStart === 0) return true;
      const lh = parseFloat(getComputedStyle(el).lineHeight) || 20;
      return !el.value.includes("\n") && el.scrollHeight < lh * 1.8;
    }
    function caretOnLastRow(el) {
      if (el.selectionStart !== el.selectionEnd) return false;
      if (el.selectionEnd === el.value.length) return true;
      const lh = parseFloat(getComputedStyle(el).lineHeight) || 20;
      return !el.value.includes("\n") && el.scrollHeight < lh * 1.8;
    }

    /** Atajos comunes a cualquier línea (texto o tarjeta). Devuelve true si consumió la tecla. */
    function lineShortcuts(e, it) {
      const mod = e.ctrlKey || e.metaKey;
      if ((e.key === "ArrowUp" || e.key === "ArrowDown") && ((mod && e.shiftKey) || (e.altKey && !mod))) {
        e.preventDefault();
        const el = e.target;
        moveLine(it, e.key === "ArrowUp" ? -1 : 1, el.tagName === "TEXTAREA" ? el.selectionStart : "end");
        return true;
      }
      if (mod && e.key.toLowerCase() === "d") {
        e.preventDefault();
        duplicateLine(it);
        return true;
      }
      return false;
    }

    function onTextKey(e, it, el) {
      // El menú «/» captura la navegación mientras está abierto.
      if (menuState?.mode === "slash" && !menu.hidden) {
        if (["ArrowDown", "ArrowUp", "Enter", "Escape", "Tab"].includes(e.key)) {
          const matches = menuMatches();
          if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            closeMenu();
            return;
          }
          if (matches.length) {
            e.preventDefault();
            e.stopPropagation();
            if (e.key === "Enter" || e.key === "Tab") return chooseKind(matches[menuState.active][0]);
            menuState.active = (menuState.active + (e.key === "ArrowDown" ? 1 : -1) + matches.length) % matches.length;
            return renderMenu();
          }
          closeMenu();
        }
      }
      if (lineShortcuts(e, it)) return;

      const K = KINDS[it.kind];
      const mod = e.ctrlKey || e.metaKey;
      const collapsed = el.selectionStart === el.selectionEnd;

      if (mod && !e.shiftKey && !e.altKey && it.kind !== "code") {
        const k = e.key.toLowerCase();
        const wrap = { b: ["**"], i: ["_"], e: ["`"], k: ["[", "](https://)"] }[k];
        if (wrap) {
          e.preventDefault();
          return wrapSelection(el, it, ...wrap);
        }
      }

      if (e.key === "Enter" && !e.shiftKey) {
        if (K.multiline && !mod) return; // código y desplegable: salto de línea normal
        e.preventDefault();
        if (K.multiline) {
          const p = insertAfter(it, newItem("p"));
          return structural({ item: p, caret: "start" });
        }
        if ((K.list || it.kind === "quote" || it.kind === "callout") && !el.value.trim()) {
          if (K.list && it.level) it.level--;
          else setKind(it, "p");
          return structural({ item: it, caret: "start" });
        }
        const pos = el.selectionStart;
        const before = el.value.slice(0, pos);
        const after = el.value.slice(el.selectionEnd);
        if (pos === 0 && after) {
          // Enter al inicio: abre una línea vacía encima.
          d.items.splice(index(it), 0, newItem("p", K.align && it.align ? { align: it.align } : {}));
          return structural({ item: it, caret: "start" });
        }
        it.text = before;
        const kind = K.list ? it.kind : "p";
        const extra = { text: after };
        if (K.list) extra.level = it.level || 0;
        if (K.align && it.align) extra.align = it.align;
        const next = insertAfter(it, newItem(kind, extra));
        return structural({ item: next, caret: "start" });
      }

      if (e.key === "Backspace" && collapsed && el.selectionStart === 0) {
        if (K.list && it.level) {
          e.preventDefault();
          it.level--;
          return structural({ item: it, caret: "start" });
        }
        if (it.kind !== "p" && (!K.multiline || !el.value)) {
          e.preventDefault();
          setKind(it, "p");
          return structural({ item: it, caret: "start" });
        }
        if (it.kind === "p") {
          const prev = d.items[index(it) - 1];
          if (!prev) return;
          const PK = KINDS[prev.kind];
          if (PK.text && !PK.multiline) {
            e.preventDefault();
            const caret = (prev.text || "").length;
            prev.text = (prev.text || "") + el.value;
            d.items.splice(index(it), 1);
            return structural({ item: prev, caret });
          }
          if (!el.value) {
            e.preventDefault();
            d.items.splice(index(it), 1);
            return structural({ item: prev, caret: "end" });
          }
        }
        return;
      }

      if (e.key === "Delete" && collapsed && el.selectionEnd === el.value.length && !K.multiline) {
        const next = d.items[index(it) + 1];
        if (next && KINDS[next.kind].text && !KINDS[next.kind].multiline) {
          e.preventDefault();
          const caret = el.value.length;
          it.text = el.value + (next.text || "");
          d.items.splice(index(next), 1);
          return structural({ item: it, caret });
        }
      }

      if (e.key === "Tab" && K.list) {
        e.preventDefault();
        if (indent(it, e.shiftKey ? -1 : 1)) structural({ item: it, caret: el.selectionStart });
        return;
      }

      if (e.key === "ArrowUp" && !e.shiftKey && caretOnFirstRow(el)) {
        const prev = d.items[index(it) - 1];
        if (prev) {
          e.preventDefault();
          focusLine(prev, "end");
        }
      } else if (e.key === "ArrowDown" && !e.shiftKey && caretOnLastRow(el)) {
        const next = d.items[index(it) + 1];
        if (next) {
          e.preventDefault();
          focusLine(next, "start");
        }
      }
    }

    /** Tarjetas (imagen, íconos, insignia, separador): Enter, Supr y flechas sobre la tarjeta. */
    function onCardKey(e, it) {
      if (e.target !== e.currentTarget) return;
      if (lineShortcuts(e, it)) return;
      const i = index(it);
      if (e.key === "Enter") {
        e.preventDefault();
        structural({ item: insertAfter(it, newItem("p")), caret: "start" });
      } else if (e.key === "Backspace" || e.key === "Delete") {
        e.preventDefault();
        ctx.checkpoint?.();
        removeLine(it);
      } else if (e.key === "ArrowUp" && d.items[i - 1]) {
        e.preventDefault();
        focusLine(d.items[i - 1], "end");
      } else if (e.key === "ArrowDown" && d.items[i + 1]) {
        e.preventDefault();
        focusLine(d.items[i + 1], "start");
      }
    }

    // ---------- Controles ----------
    function textArea(it, { field = "text", primary = true, placeholder, mono = false } = {}) {
      const K = KINDS[it.kind];
      const el = h("textarea", {
        class: `line-input${mono ? " mono" : ""}`,
        rows: 1,
        spellcheck: mono ? "false" : "true",
        placeholder: placeholder ?? K.ph,
        "aria-label": K.label,
        "data-primary": primary ? "" : null,
      });
      el.value = it[field] || "";
      el.addEventListener("input", () => {
        it[field] = el.value;
        autosize(el);
        commit();
        if (field === "text") onTextInput(it, el);
      });
      el.addEventListener("keydown", (e) => onTextKey(e, it, el));
      return el;
    }

    function input(it, field, { placeholder, label, mono = false, cls = "", onChange } = {}) {
      return h("input", {
        class: `card-input${mono ? " mono" : ""} ${cls}`.trim(),
        value: it[field] ?? "",
        placeholder,
        "aria-label": label || placeholder,
        "data-field": field,
        spellcheck: "false",
        oninput: (e) => {
          it[field] = e.target.value;
          commit();
          onChange?.(e.target.value);
        },
        onkeydown: (e) => lineShortcuts(e, it),
      });
    }

    function chips(options, value, onPick, { cls = "" } = {}) {
      const wrap = h("div", { class: `card-chips ${cls}`.trim(), role: "group" });
      const draw = (current) =>
        wrap.replaceChildren(
          ...options.map(([v, label, title]) =>
            h("button", {
              type: "button",
              class: "card-chip" + (String(v) === String(current) ? " active" : ""),
              title: title || null,
              "aria-pressed": String(String(v) === String(current)),
              onclick: () => {
                onPick(v);
                draw(v);
              },
            }, label),
          ),
        );
      draw(value);
      return wrap;
    }

    function card(it, cls, ...children) {
      return h("div", {
        class: `line-card ${cls}`,
        tabindex: 0,
        "data-primary": "",
        "aria-label": KINDS[it.kind].label,
        onkeydown: (e) => onCardKey(e, it),
      }, ...children);
    }

    function lineContent(it, meta) {
      const K = KINDS[it.kind];
      switch (it.kind) {
        case "bullet":
          return [h("span", { class: "line-marker", "aria-hidden": "true" }, BULLETS[(meta?.lvl || 0) % 3]), textArea(it)];
        case "number":
          return [h("span", { class: "line-marker num", "aria-hidden": "true" }, `${meta?.n || 1}.`), textArea(it)];
        case "todo":
          return [
            h("input", {
              type: "checkbox",
              class: "line-check",
              checked: !!it.checked,
              "aria-label": "Completada",
              onchange: (e) => {
                it.checked = e.target.checked;
                e.target.closest(".doc-line").classList.toggle("is-done", it.checked);
                commit();
              },
            }),
            textArea(it),
          ];
        case "callout": {
          const select = h("select", {
            class: "callout-select",
            "aria-label": "Tipo de aviso",
            onchange: (e) => {
              it.variant = e.target.value;
              e.target.closest(".callout-box").dataset.variant = it.variant;
              commit();
            },
          }, ALERTS.map(([v, label]) => h("option", { value: v, selected: v === it.variant }, label)));
          return [h("div", { class: "callout-box", dataset: { variant: it.variant } }, select, textArea(it))];
        }
        case "code":
          return [
            h("div", { class: "code-box" },
              input(it, "lang", { placeholder: "lenguaje (js, py, bash…)", label: "Lenguaje", mono: true, cls: "code-lang" }),
              textArea(it, { mono: true }),
            ),
          ];
        case "details":
          return [
            h("div", { class: "details-box" },
              h("div", { class: "details-head" },
                h("span", { class: "line-marker", "aria-hidden": "true" }, "▸"),
                h("input", {
                  class: "card-input summary-input",
                  value: it.summary || "",
                  placeholder: "Título del desplegable",
                  "aria-label": "Título del desplegable",
                  "data-primary": "",
                  oninput: (e) => ((it.summary = e.target.value), commit()),
                  onkeydown: (e) => {
                    if (lineShortcuts(e, it)) return;
                    if (e.key === "Enter") {
                      e.preventDefault();
                      e.target.closest(".details-box").querySelector("textarea").focus();
                    }
                  },
                }),
              ),
              textArea(it, { primary: false }),
            ),
          ];
        case "image": {
          const thumb = h("div", { class: "img-thumb" });
          const drawThumb = () => {
            const src = (it.src || "").trim();
            thumb.replaceChildren(src ? h("img", { src, alt: "", onerror: (e) => e.target.replaceWith(h("span", null, "No se pudo cargar")) }) : h("span", { html: `${svg("image", 18)}<small>Sin imagen</small>` }));
          };
          drawThumb();
          let t;
          return [
            card(it, "img-card",
              thumb,
              h("div", { class: "card-fields" },
                input(it, "src", { placeholder: "URL de la imagen (https://…)", label: "URL de la imagen", mono: true, onChange: () => (clearTimeout(t), (t = setTimeout(drawThumb, 400))) }),
                input(it, "alt", { placeholder: "Texto alternativo", label: "Texto alternativo" }),
                input(it, "href", { placeholder: "Enlace al hacer clic (opcional)", label: "Enlace", mono: true }),
                h("div", { class: "card-row" }, h("span", { class: "card-label" }, "Ancho"), chips(IMG_WIDTHS, it.width || "", (v) => ((it.width = v), commit()))),
              ),
            ),
          ];
        }
        case "icons":
          return [
            card(it, "icons-card",
              iconChips(it.icons, ctx, { onChange: commit, emptyText: "Sin íconos todavía" }),
              h("div", { class: "card-row" },
                h("button", { type: "button", class: "btn ghost tiny", html: `${svg("search", 12)} Elegir íconos`, onclick: () => pickIcons(it) }),
                h("span", { class: "card-label push" }, "Tamaño"),
                chips(ICON_SIZES.map((s) => [s, String(s)]), it.size || 40, (v) => ((it.size = v), commit())),
              ),
            ),
          ];
        case "badge": {
          const preview = h("img", { class: "badge-preview", alt: "Vista previa de la insignia" });
          let t;
          const drawPreview = () => {
            const url = badgeUrl(it);
            preview.hidden = !url;
            if (url) preview.src = url;
          };
          const later = () => (clearTimeout(t), (t = setTimeout(drawPreview, 450)));
          drawPreview();
          const hex = input(it, "color", { placeholder: "hex", label: "Color hexadecimal", mono: true, cls: "hex-input", onChange: later });
          return [
            card(it, "badge-card",
              h("div", { class: "badge-stage", title: "Clic para editar la insignia" }, preview, h("span", { class: "badge-edit", html: svg("edit", 12) })),
              h("div", { class: "card-fields two" },
                input(it, "label", { placeholder: "Texto", label: "Texto de la insignia", onChange: later }),
                input(it, "logo", { placeholder: "Logo de simpleicons.org (github, linkedin…)", label: "Logo", mono: true, onChange: later }),
              ),
              input(it, "href", { placeholder: "Enlace (opcional)", label: "Enlace", mono: true }),
              h("div", { class: "card-row" },
                h("div", { class: "swatches", role: "group", "aria-label": "Color" },
                  BADGE_COLORS.map((c) =>
                    h("button", {
                      type: "button",
                      class: "swatch" + (c === it.color ? " active" : ""),
                      style: `--sw:#${c}`,
                      title: `#${c}`,
                      "aria-label": `Color #${c}`,
                      onclick: (e) => {
                        it.color = c;
                        hex.value = c;
                        e.target.parentNode.querySelectorAll(".swatch").forEach((s) => s.classList.toggle("active", s === e.target));
                        commit();
                        drawPreview();
                      },
                    }),
                  ),
                ),
                hex,
              ),
              h("div", { class: "card-row" },
                h("span", { class: "card-label" }, "Estilo"),
                chips([["for-the-badge", "Grande"], ["flat", "Plano"], ["flat-square", "Cuadrado"], ["plastic", "Plástico"]], it.style, (v) => ((it.style = v), commit(), drawPreview())),
              ),
            ),
          ];
        }
        case "divider":
          return [card(it, "divider-card", h("hr"))];
        default:
          return [textArea(it)];
      }
    }

    function lineNode(it, meta) {
      const K = KINDS[it.kind];
      const row = h("div", {
        class: `doc-line k-${it.kind}${K.align && it.align === "center" ? " is-center" : ""}${it.kind === "todo" && it.checked ? " is-done" : ""}`,
        dataset: { sort: it.id },
        style: meta ? `--lvl:${meta.lvl}` : null,
      });
      row.append(
        h("div", { class: "line-gutter" },
          h("button", {
            type: "button",
            class: "line-btn",
            title: "Insertar debajo",
            "aria-label": "Insertar elemento debajo",
            html: svg("plus", 13),
            onclick: () => openMenu({ mode: "insert", item: it, anchor: row }),
          }),
          h("button", {
            type: "button",
            class: "line-btn line-handle",
            "data-handle": "",
            title: "Arrastra para mover · clic para opciones",
            "aria-label": `Opciones de «${K.label}»`,
            html: svg("grip", 13),
            onclick: () => openMenu({ mode: "line", item: it, anchor: row }),
          }),
        ),
        h("div", { class: "line-body" }, lineContent(it, meta)),
      );
      return row;
    }

    // ---------- Menús ----------
    function menuMatches() {
      const q = fold(menuState?.query || "");
      return Object.entries(KINDS).filter(([k, K]) => !q || fold(`${K.label} ${K.keys} ${k}`).includes(q));
    }

    const glyph = (K) => h("span", { class: "kind-glyph", html: K.icon ? svg(K.icon, 14) : null }, K.icon ? null : K.glyph);

    function kindItem([kind, K], i) {
      return h("button", {
        type: "button",
        class: "menu-item" + (menuState.mode === "slash" && i === menuState.active ? " active" : ""),
        role: "menuitem",
        onmousedown: (e) => e.preventDefault(), // mantiene el foco en el textarea
        onclick: () => chooseKind(kind),
      }, glyph(K), h("span", { class: "menu-text" }, h("b", null, K.label), h("small", null, K.desc)));
    }

    function renderMenu() {
      const { mode, item } = menuState;
      const nodes = [];
      if (mode === "line") {
        const K = KINDS[item.kind];
        nodes.push(h("p", { class: "menu-label" }, "Convertir en"));
        nodes.push(
          h("div", { class: "menu-kinds" },
            Object.entries(KINDS).map(([kind, KK]) =>
              h("button", {
                type: "button",
                class: "kind-btn" + (kind === item.kind ? " active" : ""),
                title: KK.label,
                "aria-label": `Convertir en ${KK.label}`,
                onclick: () => chooseKind(kind),
              }, glyph(KK)),
            ),
          ),
        );
        if (K.align) {
          nodes.push(h("p", { class: "menu-label" }, "Alineación"));
          nodes.push(
            h("div", { class: "menu-kinds" },
              [["left", "alignLeft", "Izquierda"], ["center", "alignCenter", "Centro"]].map(([v, icon, label]) =>
                h("button", {
                  type: "button",
                  class: "kind-btn wide" + ((item.align || "left") === v ? " active" : ""),
                  onclick: () => {
                    item.align = v;
                    structural({ item });
                  },
                }, h("span", { class: "kind-glyph", html: svg(icon, 14) }), label),
              ),
            ),
          );
        }
        nodes.push(h("div", { class: "menu-sep" }));
        const i = index(item);
        const action = (icon, label, run, cls = "", disabled = false) =>
          h("button", { type: "button", class: `menu-item compact ${cls}`.trim(), role: "menuitem", disabled, onclick: run },
            h("span", { class: "kind-glyph", html: svg(icon, 14) }), h("span", { class: "menu-text" }, h("b", null, label)));
        nodes.push(
          action("duplicate", "Duplicar", () => duplicateLine(item)),
          action("up", "Mover arriba", () => moveLine(item, -1), "", i === 0),
          action("down", "Mover abajo", () => moveLine(item, 1), "", i === d.items.length - 1),
          action("trash", "Eliminar", () => {
            ctx.checkpoint?.();
            removeLine(item);
            ctx.undoToast?.("Línea eliminada");
          }, "danger"),
        );
      } else {
        const matches = menuMatches();
        if (mode === "slash") menuState.active = Math.min(menuState.active, Math.max(0, matches.length - 1));
        if (!matches.length) nodes.push(h("p", { class: "menu-empty" }, "Sin resultados"));
        let group = null;
        matches.forEach((entry, i) => {
          if (!menuState.query && entry[1].group !== group) {
            group = entry[1].group;
            nodes.push(h("p", { class: "menu-label" }, group === "basic" ? "Básicos" : "Multimedia"));
          }
          nodes.push(kindItem(entry, i));
        });
      }
      menu.replaceChildren(...nodes);
      menu.querySelector(".menu-item.active")?.scrollIntoView({ block: "nearest" });
    }

    function positionMenu(anchor) {
      const rootRect = root.getBoundingClientRect();
      const a = anchor.getBoundingClientRect();
      menu.style.left = `${menuState.mode === "line" ? 4 : 30}px`;
      let top = a.bottom - rootRect.top + 4;
      const scroller = root.closest(".editor-body");
      if (scroller) {
        const s = scroller.getBoundingClientRect();
        const below = s.bottom - a.bottom;
        const above = a.top - s.top;
        if (below < menu.offsetHeight + 12 && above > below) top = a.top - rootRect.top - menu.offsetHeight - 4;
      }
      menu.style.top = `${top}px`;
    }

    function onOutside(e) {
      if (!menu.contains(e.target) && !e.target.closest?.(".line-btn, .doc-add")) closeMenu();
    }

    function openMenu({ mode, item, anchor, query = "" }) {
      const reopen = menuState && menuState.mode === mode && menuState.item === item && mode === "slash";
      menuState = { mode, item, anchor, query, active: reopen ? menuState.active : 0 };
      menu.hidden = false;
      renderMenu();
      positionMenu(anchor);
      document.addEventListener("pointerdown", onOutside, true);
      if (mode !== "slash") menu.querySelector("button:not(:disabled)")?.focus({ preventScroll: true });
    }

    function closeMenu() {
      if (!menuState) return;
      menuState = null;
      menu.hidden = true;
      document.removeEventListener("pointerdown", onOutside, true);
    }

    function chooseKind(kind) {
      const { mode, item } = menuState;
      closeMenu();
      if (mode === "slash") {
        item.text = "";
        setKind(item, kind);
        return afterKind(item);
      }
      if (mode === "line") {
        const lossy = KINDS[item.kind].text && !KINDS[kind].text && item.text;
        if (lossy) ctx.checkpoint?.();
        setKind(item, kind);
        return afterKind(item);
      }
      // insert: debajo de la línea (o al final si viene del botón inferior)
      const extra = KINDS[kind].list && item && KINDS[item.kind].list ? { level: item.level || 0 } : {};
      return afterKind(insertAfter(item, newItem(kind, extra)));
    }

    menu.addEventListener("keydown", (e) => {
      const buttons = [...menu.querySelectorAll("button:not(:disabled)")];
      const i = buttons.indexOf(document.activeElement);
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        const item = menuState?.item;
        closeMenu();
        if (item) focusLine(item);
      } else if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1;
        buttons[(i + step + buttons.length) % buttons.length]?.focus();
      }
    });

    // ---------- Arrastrar para reordenar ----------
    sortable(list, {
      onReorder: (order) => {
        d.items.splice(0, d.items.length, ...reorderBy(d.items, order));
        structural(null);
      },
    });

    // ---------- Final del documento ----------
    const addBtn = h("button", {
      type: "button",
      class: "doc-add",
      html: `${svg("plus", 13)} Añadir elemento`,
      onclick: () => openMenu({ mode: "insert", item: d.items[d.items.length - 1] || null, anchor: addBtn }),
    });
    const tail = h("div", {
      class: "doc-tail",
      title: "Clic para escribir al final",
      onclick: (e) => {
        if (e.target !== tail) return;
        const last = d.items[d.items.length - 1];
        if (last && last.kind === "p" && !last.text) return focusLine(last);
        structural({ item: insertAfter(last, newItem("p")), caret: "start" });
      },
    }, addBtn);

    root.append(list, tail, menu);
    render(null);

    const hint = h("p", {
      class: "field-hint doc-hint",
      html: "<kbd>/</kbd> insertar · <kbd>Enter</kbd> nueva línea · <kbd>Tab</kbd> sublista · <kbd>Alt</kbd>+<kbd>↑</kbd><kbd>↓</kbd> mover · arrastra <b>⋮⋮</b> o haz clic en él para más opciones · <kbd>Ctrl</kbd>+<kbd>B</kbd>/<kbd>I</kbd>/<kbd>K</kbd> formato",
    });
    return [root, hint];
  }

  // ---------------------------------------------------------------------------
  // Registro de la sección
  // ---------------------------------------------------------------------------

  const START = {
    es: [
      ["h2", "Nueva sección"],
      ["p", "Escribe aquí. Pulsa **/** en una línea vacía para insertar títulos, listas, imágenes, íconos, insignias y más."],
      ["bullet", "Arrastra ⋮⋮ para mover una línea"],
      ["bullet", "Pulsa Tab para crear una sublista"],
    ],
    en: [
      ["h2", "New section"],
      ["p", "Write here. Press **/** on an empty line to insert headings, lists, images, icons, badges and more."],
      ["bullet", "Drag ⋮⋮ to move a line"],
      ["bullet", "Press Tab to nest a list item"],
    ],
  };

  const doc = {
    label: "Bloques",
    desc: "Escribe línea a línea con elementos y reordénalos",
    create: (lang) => ({ items: (START[lang] || START.es).map(([kind, text]) => newItem(kind, { text })) }),
    summary: (d) => {
      const first = (d.items || []).find((i) => KINDS[i.kind]?.text && (i.text || "").trim());
      if (first) return first.text.split("\n")[0].replace(/[*_`#>]/g, "").trim().slice(0, 48);
      const n = (d.items || []).length;
      return n ? `${n} ${n === 1 ? "elemento" : "elementos"}` : "Vacío";
    },
    md: docMd,
    editor: docEditor,
  };

  // Se inserta justo después de «Markdown libre» en el menú «Añadir sección».
  const rest = {};
  let after = false;
  for (const key of Object.keys(BLOCKS)) {
    if (after) {
      rest[key] = BLOCKS[key];
      delete BLOCKS[key];
    }
    if (key === "custom") after = true;
  }
  BLOCKS.doc = doc;
  Object.assign(BLOCKS, rest);

  RG.doc = { KINDS, docMd, badgeUrl };
})();
