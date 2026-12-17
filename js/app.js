/* =========================================================
   readme/generator — aplicación principal
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const { h, svg, iconButton, sortable, reorderBy, moveItem, formatBytes } = RG.ui;
  const { BLOCKS, TEMPLATES, T, createBlock, fromTemplate, esc } = RG.blocks;
  const icons = RG.icons;

  const $ = (id) => document.getElementById(id);
  const $$ = (sel) => [...document.querySelectorAll(sel)];

  const STORE_KEY = "rg:state:v1";
  const USERNAME_RE = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

  // ---------- Elementos ----------
  const el = {
    username: $("username"),
    userForm: $("user-form"),
    goBtn: $("go-btn"),
    status: $("status"),
    previewCard: $("preview-card"),
    previewScroll: $("preview-scroll"),
    mdRoot: $("md-root"),
    codeView: $("code-view"),
    mdCode: $("md-code"),
    viewTabs: $$(".tab[data-view]"),
    bgOpts: $$(".bg-opt"),
    templates: $("templates"),
    langButtons: $$("[data-lang]"),
    blockList: $("block-list"),
    sectionCount: $("section-count"),
    addBtn: $("add-btn"),
    addMenu: $("add-menu"),
    editorPanel: $("editor-panel"),
    editorTitle: $("editor-title"),
    editorIcon: $("editor-icon"),
    drawerExpand: $("drawer-expand"),
    editorActions: $("editor-actions"),
    editorBody: $("editor-body"),
    folderName: $("folder-name"),
    embed: $("embed-icons"),
    embedHint: $("embed-hint"),
    tree: $("file-tree"),
    downloadZip: $("download-zip"),
    topDownload: $("top-download"),
    downloadMd: $("download-md"),
    copyMd: $("copy-md"),
    copyMd2: $("copy-md-2"),
    howtoRepo: $("howto-repo"),
    exportConfig: $("export-config"),
    importConfig: $("import-config"),
    configFile: $("config-file"),
    resetAll: $("reset-all"),
    toast: $("toast"),
    toastText: $("toast-text"),
    toastAction: $("toast-action"),
  };

  // ---------- Estado ----------
  const defaults = () => ({
    v: 1,
    username: "",
    profile: null, // { login, name, avatar }
    lang: "es",
    template: "complete",
    pristine: true,
    blocks: [],
    selectedId: null,
    embed: true,
    folder: "",
    view: "preview",
    bg: "dark",
  });

  let state = defaults();
  const history = [];

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return false;
      const saved = JSON.parse(raw);
      if (!saved || !Array.isArray(saved.blocks)) return false;
      state = { ...defaults(), ...saved };
      state.blocks = state.blocks.filter((b) => BLOCKS[b.type]);
      return true;
    } catch {
      return false;
    }
  }

  let saveTimer;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(state));
      } catch {}
    }, 250);
  }

  const selected = () => state.blocks.find((b) => b.id === state.selectedId) || null;
  const nameCtx = () => ({ username: state.username, name: state.profile?.name?.split(" ")[0] || "" });

  // ---------- Historial (deshacer) ----------
  function pushHistory() {
    history.push(JSON.stringify({ blocks: state.blocks, selectedId: state.selectedId, template: state.template, pristine: state.pristine }));
    if (history.length > 40) history.shift();
  }

  function undo() {
    const snap = history.pop();
    if (!snap) return showToast("Nada que deshacer");
    Object.assign(state, JSON.parse(snap));
    previewCache.clear();
    renderAll();
    showToast("Cambio deshecho");
  }

  // ---------- Toast ----------
  function showToast(message, action) {
    el.toastText.textContent = message;
    el.toastAction.hidden = !action;
    if (action) {
      el.toastAction.textContent = action.label;
      el.toastAction.onclick = () => {
        el.toast.classList.remove("visible");
        action.run();
      };
    }
    el.toast.classList.add("visible");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => el.toast.classList.remove("visible"), action ? 5000 : 2000);
  }
  const undoAction = { label: "Deshacer", run: undo };

  // ---------- Markdown ----------
  const mdCtx = (embed = state.embed) => ({ username: state.username.trim(), embed });

  function blockMarkdown(block, ctx) {
    try {
      return BLOCKS[block.type].md(block.data, ctx) || "";
    } catch (err) {
      console.error(err);
      return "";
    }
  }

  function buildMarkdown(embed = state.embed) {
    const ctx = mdCtx(embed);
    const parts = state.blocks.filter((b) => !b.hidden).map((b) => blockMarkdown(b, ctx)).filter((s) => s.trim());
    return parts.join("\n\n") + "\n";
  }

  /** Archivos de assets/ referenciados por el README (íconos guardados localmente). */
  function referencedAssets(md) {
    const found = new Set();
    for (const m of md.matchAll(/assets\/icons\/([A-Za-z0-9._-]+\.(?:svg|png|webp))/g)) found.add(m[1]);
    return [...found];
  }

  // ---------- Vista previa ----------
  const canRender = typeof window.marked !== "undefined" && typeof window.DOMPurify !== "undefined";
  if (canRender) marked.use({ gfm: true, breaks: false });

  function renderMarkdownHtml(md) {
    if (!canRender) return `<pre>${esc(md)}</pre>`;
    return DOMPurify.sanitize(marked.parse(md), {
      ADD_TAGS: ["picture", "source"],
      ADD_ATTR: ["align", "srcset", "media", "target"],
    });
  }

  function applyImageTheme(root) {
    const dark = state.bg === "dark";
    root.querySelectorAll("img[data-src-light]").forEach((img) => {
      const next = dark && img.dataset.srcDark ? img.dataset.srcDark : img.dataset.srcLight;
      if (img.getAttribute("src") !== next) img.setAttribute("src", next);
    });
  }

  const ALERT_ICONS = { NOTE: "info", TIP: "bulb", IMPORTANT: "report", WARNING: "alert", CAUTION: "stop" };

  function postProcess(root) {
    const localToCdn = (src) => (src && src.startsWith("assets/icons/") ? icons.cdnUrlForFile(src.slice("assets/icons/".length)) : src);

    // <picture> → <img> con las dos fuentes; el selector Oscuro/Claro decide cuál mostrar
    // (prefers-color-scheme seguiría al sistema operativo, no al tema simulado).
    root.querySelectorAll("picture").forEach((pic) => {
      const img = pic.querySelector("img");
      if (!img) return pic.remove();
      const source = pic.querySelector("source[srcset]");
      img.dataset.srcLight = localToCdn(img.getAttribute("src"));
      if (source) img.dataset.srcDark = localToCdn(source.getAttribute("srcset"));
      pic.replaceWith(img);
    });
    root.querySelectorAll("img").forEach((img) => {
      if (!img.dataset.srcLight) img.dataset.srcLight = localToCdn(img.getAttribute("src"));
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("error", () => img.classList.add("is-broken"));
      img.addEventListener("load", () => img.classList.remove("is-broken"));
    });
    // Alertas de GitHub: > [!NOTE], > [!TIP], > [!IMPORTANT], > [!WARNING], > [!CAUTION]
    root.querySelectorAll("blockquote").forEach((bq) => {
      const p = bq.firstElementChild;
      const first = p?.tagName === "P" ? p.firstChild : null;
      const m = first?.nodeType === 3 && first.textContent.match(/^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i);
      if (!m) return;
      const type = m[1].toUpperCase();
      first.textContent = first.textContent.slice(m[0].length);
      if (p.firstChild?.nodeName === "BR") p.firstChild.remove();
      if (!p.textContent.trim() && !p.querySelector("img")) p.remove();
      bq.classList.add("markdown-alert", `markdown-alert-${type.toLowerCase()}`);
      bq.prepend(h("p", { class: "markdown-alert-title", html: `${svg(ALERT_ICONS[type], 16)}${type[0]}${type.slice(1).toLowerCase()}` }));
    });
    root.querySelectorAll("a[href]").forEach((a) => {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    });
    applyImageTheme(root);
  }

  const previewCache = new Map(); // id → { md, node }

  function renderPreview() {
    const ctx = mdCtx();
    const visible = state.blocks.filter((b) => !b.hidden);
    const nodes = [];

    for (const block of visible) {
      const md = blockMarkdown(block, ctx);
      let entry = previewCache.get(block.id);
      if (!entry || entry.md !== md) {
        const node = entry?.node || h("div", { class: "md-block", dataset: { block: block.id } });
        const needsUser = block.type === "stats" && !ctx.username && Object.values(block.data.cards).some(Boolean);
        if (needsUser) {
          // Sin usuario la API responde 404; mejor un aviso que imágenes rotas.
          node.innerHTML = renderMarkdownHtml(RG.blocks.BLOCKS.stats.md({ ...block.data, cards: {} }, ctx));
          node.append(h("p", { class: "md-empty" }, "Escribe tu usuario de GitHub arriba para ver tus tarjetas de estadísticas."));
          node.classList.remove("is-empty");
        } else if (md.trim()) {
          node.innerHTML = renderMarkdownHtml(md);
          node.classList.remove("is-empty");
          postProcess(node);
        } else {
          node.replaceChildren(h("p", { class: "md-empty" }, `${BLOCKS[block.type].label}: sección vacía`));
          node.classList.add("is-empty");
        }
        entry = { md, node };
        previewCache.set(block.id, entry);
      }
      entry.node.classList.toggle("selected", block.id === state.selectedId);
      entry.node.title = `Editar «${BLOCKS[block.type].label}»`;
      nodes.push(entry.node);
    }

    for (const id of previewCache.keys()) if (!visible.some((b) => b.id === id)) previewCache.delete(id);

    const current = [...el.mdRoot.children];
    const same = current.length === nodes.length && current.every((n, i) => n === nodes[i]);
    if (!same) el.mdRoot.replaceChildren(...nodes);

    if (!nodes.length) {
      el.mdRoot.replaceChildren(
        h("div", { class: "empty-state" },
          h("div", { class: "empty-grid", "aria-hidden": "true", html: "<i></i>".repeat(28) }),
          h("p", { class: "empty-title" }, "Tu README está vacío"),
          h("p", { class: "empty-sub" }, "Elige una plantilla o añade una sección para empezar."),
        ),
      );
    }

    if (state.view === "markdown") renderCode();
  }

  function highlightLine(line) {
    const escd = line.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    if (/^#{1,6}\s/.test(line)) return `<span class="t-h">${escd}</span>`;
    return escd.replace(
      /(&lt;\/?[a-zA-Z][a-zA-Z0-9]*|\/?&gt;)|("[^"]*")|(\]\([^)\s]+\))|(\*\*[^*]+\*\*)|(^\s*[-*] |^\|.*)/g,
      (m, tag, str, link, bold, list) => {
        if (tag) return `<span class="t-tag">${tag}</span>`;
        if (str) return `<span class="t-str">${str}</span>`;
        if (link) return `<span class="t-link">${link}</span>`;
        if (bold) return `<span class="t-b">${bold}</span>`;
        if (list) return `<span class="t-list">${list}</span>`;
        return m;
      },
    );
  }

  function renderCode() {
    const md = buildMarkdown();
    el.mdCode.innerHTML = md
      .replace(/\n$/, "")
      .split("\n")
      .map((line) => `<span class="ln">${highlightLine(line) || " "}</span>`)
      .join("");
  }

  let previewTimer;
  function schedulePreview(delay = 120) {
    clearTimeout(previewTimer);
    previewTimer = setTimeout(() => {
      renderPreview();
      renderExport();
    }, delay);
  }

  // ---------- Estado de la barra ----------
  function renderStatus(kind, text) {
    if (kind) {
      el.status.dataset.state = kind;
      el.status.replaceChildren(text);
      return;
    }
    const n = state.blocks.filter((b) => !b.hidden).length;
    const user = state.username.trim();
    el.status.dataset.state = user ? "ok" : "idle";
    const parts = [];
    if (state.profile?.avatar && state.profile.login.toLowerCase() === user.toLowerCase()) {
      parts.push(h("img", { class: "status-avatar", src: `${state.profile.avatar}&s=40`, alt: "", width: 16, height: 16 }));
    }
    parts.push(user ? `@${user}` : "Sin usuario", h("span", { class: "status-sep" }, "·"), `${n} ${n === 1 ? "sección" : "secciones"}`);
    el.status.replaceChildren(...parts);
  }

  // ---------- Plantillas ----------
  const THUMB = {
    header: '<i class="t-title"></i><i class="t-sub"></i>',
    about: '<i class="t-line"></i><i class="t-line s"></i>',
    tech: '<i class="t-dots"><b></b><b></b><b></b><b></b><b></b><b></b></i>',
    stats: '<i class="t-cards"><b></b><b></b></i>',
    projects: '<i class="t-table"></i>',
    socials: '<i class="t-dots sm"><b></b><b></b><b></b><b></b></i>',
    custom: '<i class="t-line s"></i>',
    divider: '<i class="t-rule"></i>',
    doc: '<i class="t-line"></i><i class="t-line s"></i>',
  };

  function renderTemplates() {
    el.templates.replaceChildren(
      ...TEMPLATES.map((tpl) =>
        h("button", {
          type: "button",
          class: "template" + (state.template === tpl.id ? " active" : ""),
          onclick: () => applyTemplate(tpl.id),
          "aria-pressed": String(state.template === tpl.id),
        },
          h("span", { class: "tpl-thumb", "aria-hidden": "true", html: tpl.blocks.slice(0, 5).map(([t]) => THUMB[t] || "").join("") }),
          h("span", { class: "tpl-name" }, tpl.name),
          h("span", { class: "tpl-desc" }, tpl.desc),
        ),
      ),
    );
    el.langButtons.forEach((b) => {
      const on = b.dataset.lang === state.lang;
      b.classList.toggle("active", on);
      b.setAttribute("aria-checked", on);
    });
  }

  function applyTemplate(id, { silent = false } = {}) {
    if (!silent && state.blocks.length) pushHistory();
    state.template = id;
    state.blocks = fromTemplate(id, state.lang, nameCtx());
    state.selectedId = state.blocks[0]?.id || null;
    state.pristine = true;
    previewCache.clear();
    renderAll();
    save();
    if (!silent) {
      const tpl = TEMPLATES.find((t) => t.id === id);
      showToast(`Plantilla «${tpl.name}» aplicada`, history.length ? undoAction : null);
    }
  }

  // ---------- Lista de secciones ----------
  function renderBlockList() {
    el.sectionCount.textContent = String(state.blocks.length);
    el.blockList.replaceChildren(
      ...state.blocks.map((block, index) => {
        const def = BLOCKS[block.type];
        const row = h("div", {
          class: "block-row" + (block.id === state.selectedId ? " selected" : "") + (block.hidden ? " is-hidden" : ""),
          dataset: { sort: block.id },
          tabindex: "0",
          role: "button",
          "aria-pressed": String(block.id === state.selectedId),
          "aria-label": `${def.label}${block.hidden ? " (oculta)" : ""}`,
          onclick: () => openEditor(block.id, { returnFocus: row }),
          onkeydown: (e) => {
            if (e.target !== row) return;
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openEditor(block.id, { returnFocus: row });
            } else if (e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
              e.preventDefault();
              moveBlock(block.id, e.key === "ArrowUp" ? -1 : 1);
              requestAnimationFrame(() => el.blockList.querySelector(`[data-sort="${block.id}"]`)?.focus());
            }
          },
        },
          h("span", { class: "row-handle", "data-handle": "", title: "Arrastra para reordenar (o Alt + ↑/↓)", html: svg("grip") }),
          h("span", { class: "block-icon", html: svg(block.type, 15) }),
          h("span", { class: "block-text" },
            h("b", null, def.label),
            h("small", { dataset: { summary: block.id } }, def.summary(block.data)),
          ),
          iconButton(block.hidden ? "eyeOff" : "eye", block.hidden ? "Mostrar sección" : "Ocultar sección", () => toggleHidden(block.id), "row-eye"),
          iconButton("trash", "Eliminar sección", () => removeBlock(block.id), "danger"),
          iconButton("edit", `Editar ${def.label}`, () => openEditor(block.id, { returnFocus: row }), "row-edit"),
        );
        row.style.setProperty("--i", index);
        return row;
      }),
    );
    if (!state.blocks.length) {
      el.blockList.append(h("p", { class: "empty-inline block-empty" }, "No hay secciones. Añade una o elige una plantilla."));
    }
  }

  function updateSummary(block) {
    const node = el.blockList.querySelector(`[data-summary="${block.id}"]`);
    if (node) node.textContent = BLOCKS[block.type].summary(block.data);
  }

  sortable(el.blockList, {
    onReorder: (order) => {
      pushHistory();
      state.blocks = reorderBy(state.blocks, order);
      markEdited();
      renderBlockList();
      renderPreview();
      renderEditorActions();
      save();
    },
  });

  function select(id, { scroll = true } = {}) {
    const changed = state.selectedId !== id;
    state.selectedId = id;
    el.blockList.querySelectorAll(".block-row").forEach((r) => {
      const on = r.dataset.sort === id;
      r.classList.toggle("selected", on);
      r.setAttribute("aria-pressed", String(on));
    });
    el.mdRoot.querySelectorAll(".md-block").forEach((n) => n.classList.toggle("selected", n.dataset.block === id));
    if (changed) renderEditor();
    if (scroll) {
      const node = el.mdRoot.querySelector(`.md-block[data-block="${id}"]`);
      if (node && state.view === "preview") scrollPreviewTo(node);
    }
    save();
  }

  function scrollPreviewTo(node) {
    const box = el.previewScroll;
    const top = node.offsetTop - 24;
    const visible = node.offsetTop >= box.scrollTop && node.offsetTop + Math.min(node.offsetHeight, 120) <= box.scrollTop + box.clientHeight;
    if (!visible && box.scrollHeight > box.clientHeight) box.scrollTo({ top, behavior: "smooth" });
  }

  function markEdited() {
    state.pristine = false;
  }

  function toggleHidden(id) {
    const block = state.blocks.find((b) => b.id === id);
    if (!block) return;
    block.hidden = !block.hidden;
    markEdited();
    renderBlockList();
    renderPreview();
    renderExport();
    renderStatus();
    save();
  }

  function removeBlock(id) {
    const index = state.blocks.findIndex((b) => b.id === id);
    if (index < 0) return;
    pushHistory();
    const [removed] = state.blocks.splice(index, 1);
    if (state.selectedId === id) {
      state.selectedId = state.blocks[Math.min(index, state.blocks.length - 1)]?.id || null;
      closeEditor({ restoreFocus: false }); // no saltar a editar otra sección sin pedirlo
    }
    markEdited();
    renderAll();
    save();
    showToast(`«${BLOCKS[removed.type].label}» eliminada`, undoAction);
  }

  function moveBlock(id, delta) {
    const index = state.blocks.findIndex((b) => b.id === id);
    if (moveItem(state.blocks, index, delta)) {
      markEdited();
      renderBlockList();
      renderPreview();
      renderEditorActions();
      save();
    }
  }

  function addBlock(type) {
    pushHistory();
    const block = createBlock(type, state.lang, nameCtx());
    const index = state.blocks.findIndex((b) => b.id === state.selectedId);
    state.blocks.splice(index >= 0 ? index + 1 : state.blocks.length, 0, block);
    state.selectedId = block.id;
    markEdited();
    renderAll();
    save();
    requestAnimationFrame(() => openEditor(block.id, { returnFocus: el.addBtn }));
  }

  // ---------- Editor flotante ----------
  let returnFocusTo = null;
  const isEditorOpen = () => el.editorPanel.classList.contains("open");
  const workspace = document.querySelector(".workspace");
  const desktopMq = window.matchMedia("(min-width: 981px)");

  /** En escritorio el editor ocupa exactamente la columna de los paneles (que se ocultan). */
  function placeDrawer() {
    if (!desktopMq.matches) return el.editorPanel.style.removeProperty("--drawer-right");
    const rect = workspace.getBoundingClientRect();
    const padRight = parseFloat(getComputedStyle(workspace).paddingRight) || 0;
    const right = Math.max(16, document.documentElement.clientWidth - (rect.right - padRight));
    el.editorPanel.style.setProperty("--drawer-right", `${right}px`);
  }
  window.addEventListener("resize", () => isEditorOpen() && placeDrawer());

  function openEditor(id, { returnFocus = null, scroll = true } = {}) {
    if (!state.blocks.some((b) => b.id === id)) return;
    const wasOpen = isEditorOpen();
    select(id, { scroll });
    if (returnFocus) returnFocusTo = returnFocus;
    if (!wasOpen) {
      renderEditor();
      placeDrawer();
      el.editorPanel.inert = false;
      el.editorPanel.classList.add("open");
      document.body.classList.add("editing");
      el.editorBody.scrollTop = 0;
      // Alinea la vista previa con el editor (ambos a 16 px del borde superior).
      const top = workspace.getBoundingClientRect().top;
      if (desktopMq.matches && top > 16) window.scrollTo({ top: window.scrollY + top - 16, behavior: "smooth" });
    }
    // El foco va al título (no a un campo) para no abrir el teclado en móvil.
    requestAnimationFrame(() => el.editorTitle.focus({ preventScroll: true }));
  }

  function closeEditor({ restoreFocus = true } = {}) {
    if (!isEditorOpen()) return;
    el.editorPanel.classList.remove("open");
    el.editorPanel.inert = true;
    document.body.classList.remove("editing");
    if (restoreFocus && returnFocusTo?.isConnected) returnFocusTo.focus({ preventScroll: true });
    else if (restoreFocus && state.selectedId) el.blockList.querySelector(`[data-sort="${state.selectedId}"]`)?.focus({ preventScroll: true });
    returnFocusTo = null;
  }

  function setExpanded(on) {
    el.editorPanel.classList.toggle("wide", on);
    document.body.classList.toggle("editor-wide", on);
    el.drawerExpand.setAttribute("aria-pressed", String(on));
    el.drawerExpand.title = on ? "Reducir editor" : "Ampliar editor";
    el.drawerExpand.setAttribute("aria-label", el.drawerExpand.title);
    el.drawerExpand.innerHTML = svg(on ? "collapse" : "expand");
    try { localStorage.setItem("rg:editor-wide", on ? "1" : "0"); } catch {}
  }

  el.editorPanel.querySelectorAll("[data-drawer-close]").forEach((b) => b.addEventListener("click", () => closeEditor()));
  el.drawerExpand.addEventListener("click", () => setExpanded(!el.editorPanel.classList.contains("wide")));
  let wideSaved = false;
  try { wideSaved = localStorage.getItem("rg:editor-wide") === "1"; } catch {}
  setExpanded(wideSaved);

  function duplicateBlock(id) {
    const index = state.blocks.findIndex((b) => b.id === id);
    if (index < 0) return;
    pushHistory();
    const copy = JSON.parse(JSON.stringify(state.blocks[index]));
    copy.id = RG.blocks.uid();
    state.blocks.splice(index + 1, 0, copy);
    state.selectedId = copy.id;
    markEdited();
    renderAll();
    save();
    showToast("Sección duplicada", undoAction);
  }

  function convertToMarkdown(id) {
    const block = state.blocks.find((b) => b.id === id);
    if (!block || block.type === "custom") return;
    pushHistory();
    const text = blockMarkdown(block, mdCtx());
    // Guarda la sección original para poder volver al editor visual.
    block.origin = { type: block.type, data: JSON.parse(JSON.stringify(block.data)), text };
    block.type = "custom";
    block.data = { text };
    previewCache.delete(block.id);
    markEdited();
    renderAll();
    save();
    showToast("Ahora puedes editar el Markdown a mano", undoAction);
  }

  const originIntact = (block) => (block.data.text || "").trim() === (block.origin?.text || "").trim();

  function revertConversion(id) {
    const block = state.blocks.find((b) => b.id === id);
    if (!block?.origin || !BLOCKS[block.origin.type]) return;
    pushHistory();
    const { type, data } = block.origin;
    block.type = type;
    block.data = data;
    delete block.origin;
    previewCache.delete(block.id);
    markEdited();
    renderAll();
    save();
    showToast(`Sección restaurada como «${BLOCKS[type].label}»`, undoAction);
  }

  function revertBanner(block) {
    const label = BLOCKS[block.origin.type].label;
    const text = h("span", { class: "revert-text" });
    const box = h("div", { class: "notice revert-notice" },
      h("span", { class: "block-icon", html: svg(block.origin.type, 15) }),
      text,
      h("button", { type: "button", class: "btn ghost small", onclick: () => revertConversion(block.id) }, h("span", { html: svg("refresh", 14) }), `Volver a ${label}`),
    );
    box.update = () => {
      const intact = originIntact(block);
      box.classList.toggle("warn", !intact);
      text.replaceChildren(
        intact
          ? h("span", null, "Convertida desde ", h("b", null, label), ". Sin cambios: puedes volver sin perder nada.")
          : h("span", null, "Editaste el Markdown. Volver a ", h("b", null, label), " descarta esos cambios."),
      );
    };
    box.update();
    return box;
  }

  // ---------- Menú «Añadir sección» ----------
  function renderAddMenu() {
    el.addMenu.replaceChildren(
      ...Object.entries(BLOCKS).map(([type, def]) =>
        h("button", {
          type: "button",
          class: "add-item",
          role: "menuitem",
          onclick: () => {
            closeAddMenu();
            addBlock(type);
          },
        },
          h("span", { class: "block-icon", html: svg(type, 15) }),
          h("span", { class: "block-text" }, h("b", null, def.label), h("small", null, def.desc)),
        ),
      ),
    );
  }

  function openAddMenu() {
    el.addMenu.hidden = false;
    el.addBtn.setAttribute("aria-expanded", "true");
    el.addMenu.querySelector("button")?.focus();
  }
  function closeAddMenu() {
    el.addMenu.hidden = true;
    el.addBtn.setAttribute("aria-expanded", "false");
  }
  el.addBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    el.addMenu.hidden ? openAddMenu() : closeAddMenu();
  });
  document.addEventListener("click", (e) => {
    if (!el.addMenu.hidden && !el.addMenu.contains(e.target)) closeAddMenu();
  });
  el.addMenu.addEventListener("keydown", (e) => {
    const items = [...el.addMenu.querySelectorAll("button")];
    const i = items.indexOf(document.activeElement);
    if (e.key === "Escape") {
      e.stopPropagation();
      closeAddMenu();
      el.addBtn.focus();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length].focus();
    }
  });

  // ---------- Editor ----------
  const themeCache = new Map();
  function getThemes(api) {
    const base = (api || RG.blocks.DEFAULT_API).replace(/\/+$/, "");
    if (!themeCache.has(base)) {
      themeCache.set(
        base,
        fetch(`${base}/api/themes`)
          .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
          .then((data) => data.details || {})
          .catch(() => {
            themeCache.delete(base);
            return {};
          }),
      );
    }
    return themeCache.get(base);
  }

  async function fetchRepos() {
    const user = state.username.trim();
    if (!user) throw new Error("Escribe tu usuario de GitHub primero");
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(user)}/repos?per_page=100&sort=updated`);
    if (res.status === 404) throw new Error(`No se encontró el usuario «${user}»`);
    if (res.status === 403) throw new Error("Límite de la API de GitHub alcanzado. Inténtalo en unos minutos.");
    if (!res.ok) throw new Error("No se pudieron cargar los repositorios");
    const repos = await res.json();
    return repos
      .filter((r) => !r.fork && !r.archived && r.name.toLowerCase() !== user.toLowerCase())
      .sort((a, b) => b.stargazers_count - a.stargazers_count || new Date(b.pushed_at) - new Date(a.pushed_at));
  }

  function editorCtx(block) {
    return {
      lang: state.lang,
      username: state.username.trim(),
      commit: () => {
        markEdited();
        el.editorBody.querySelector(".revert-notice")?.update();
        updateSummary(block);
        schedulePreview();
        save();
      },
      refresh: () => renderEditor({ keepScroll: true }),
      getThemes,
      fetchRepos,
      toast: showToast,
      checkpoint: pushHistory,
      undoToast: (message) => showToast(message, undoAction),
    };
  }

  function renderEditorActions() {
    const block = selected();
    el.editorActions.replaceChildren();
    if (!block) return;
    const index = state.blocks.indexOf(block);
    const actions = [
      iconButton("up", "Mover arriba", () => moveBlock(block.id, -1), index === 0 ? "is-disabled" : ""),
      iconButton("down", "Mover abajo", () => moveBlock(block.id, 1), index === state.blocks.length - 1 ? "is-disabled" : ""),
      iconButton("duplicate", "Duplicar sección", () => duplicateBlock(block.id)),
      block.type !== "custom" && block.type !== "divider" ? iconButton("code", "Convertir en Markdown editable", () => convertToMarkdown(block.id)) : null,
      block.type === "custom" && block.origin && BLOCKS[block.origin.type]
        ? iconButton("refresh", `Volver a ${BLOCKS[block.origin.type].label}`, () => revertConversion(block.id))
        : null,
      h("span", { class: "spacer" }),
      iconButton(block.hidden ? "eyeOff" : "eye", block.hidden ? "Mostrar sección" : "Ocultar sección", () => {
        toggleHidden(block.id);
        renderEditorActions();
      }),
      iconButton("trash", "Eliminar sección", () => removeBlock(block.id), "danger"),
    ];
    el.editorActions.append(...actions.filter(Boolean));
  }

  function renderEditor({ keepScroll = false } = {}) {
    const block = selected();
    renderEditorActions();
    if (!block) {
      closeEditor({ restoreFocus: false });
      el.editorTitle.textContent = "—";
      el.editorIcon.innerHTML = "";
      el.editorBody.replaceChildren();
      return;
    }
    const focusedIndex = keepScroll ? [...el.editorBody.querySelectorAll("input, textarea")].indexOf(document.activeElement) : -1;
    const scrollTop = el.editorBody.scrollTop;
    el.editorTitle.textContent = BLOCKS[block.type].label;
    el.editorIcon.innerHTML = svg(block.type, 18);
    const nodes = BLOCKS[block.type].editor(block.data, editorCtx(block)).filter(Boolean);
    el.editorBody.replaceChildren(...nodes);
    if (block.type === "custom" && block.origin && BLOCKS[block.origin.type]) el.editorBody.prepend(revertBanner(block));
    if (block.hidden) el.editorBody.prepend(h("div", { class: "notice" }, "Esta sección está oculta y no se incluirá en el README."));
    el.editorBody.scrollTop = keepScroll ? scrollTop : 0;
    if (focusedIndex >= 0) el.editorBody.querySelectorAll("input, textarea")[focusedIndex]?.focus({ preventScroll: true });
  }

  // ---------- Exportar ----------
  const folderName = () => {
    const raw = el.folderName.value.trim() || state.username.trim() || "mi-readme";
    return raw.replace(/[^\w.-]+/g, "-").replace(/^-+|-+$/g, "") || "mi-readme";
  };

  function renderExport() {
    const md = buildMarkdown();
    const assets = referencedAssets(md);
    const bytes = new TextEncoder().encode(md).length;
    const root = folderName();
    el.folderName.placeholder = state.username.trim() || "mi-readme";
    el.howtoRepo.textContent = state.username.trim() || "tu-usuario";
    el.embedHint.textContent = state.embed
      ? "Se guardan en assets/icons/ para que tu README no dependa de ningún CDN."
      : "Los íconos se enlazan al CDN de Dashboard Icons (carpeta más ligera).";

    const row = (icon, name, meta, cls = "") =>
      h("li", { class: cls }, h("span", { class: "tree-icon", html: svg(icon, 13) }), h("span", { class: "tree-name" }, name), meta ? h("span", { class: "tree-meta" }, meta) : null);

    const list = h("ul", null, row("folder", `${root}/`, null, "root"), row("file", "README.md", formatBytes(bytes), "lvl1"));
    if (assets.length) {
      list.append(row("folder", "assets/icons/", `${assets.length} ${assets.length === 1 ? "archivo" : "archivos"}`, "lvl1"));
      const shown = assets.slice(0, 4);
      shown.forEach((f) => list.append(row("image", f, null, "lvl2 dim")));
      if (assets.length > shown.length) list.append(h("li", { class: "lvl2 dim more" }, `y ${assets.length - shown.length} más…`));
    }
    el.tree.replaceChildren(list);
  }

  async function copyMarkdown() {
    try {
      await navigator.clipboard.writeText(buildMarkdown(false));
      showToast("Markdown copiado ✓ (íconos enlazados al CDN)");
    } catch {
      showToast("No se pudo copiar al portapapeles");
    }
  }

  function saveBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = h("a", { href: url, download: filename });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  let downloading = false;
  async function downloadZip() {
    if (downloading) return;
    if (!state.blocks.some((b) => !b.hidden)) return showToast("Añade al menos una sección antes de descargar");
    downloading = true;
    const label = el.downloadZip.querySelector("span");
    const original = label.textContent;
    el.downloadZip.disabled = true;
    el.topDownload.disabled = true;

    try {
      const md = buildMarkdown();
      const root = folderName();
      const files = [{ path: `${root}/README.md`, data: md }];
      const assets = referencedAssets(md);

      let done = 0;
      const queue = [...assets];
      const failed = [];
      const worker = async () => {
        while (queue.length) {
          const file = queue.shift();
          try {
            const res = await fetch(icons.cdnUrlForFile(file));
            if (!res.ok) throw new Error(res.status);
            files.push({ path: `${root}/assets/icons/${file}`, data: new Uint8Array(await res.arrayBuffer()) });
          } catch {
            failed.push(file);
          }
          done++;
          label.textContent = `Descargando íconos ${done}/${assets.length}…`;
        }
      };
      if (assets.length) {
        label.textContent = `Descargando íconos 0/${assets.length}…`;
        await Promise.all(Array.from({ length: Math.min(6, assets.length) }, worker));
      }
      if (failed.length) throw new Error(`No se pudieron descargar ${failed.length} íconos (${failed.slice(0, 3).join(", ")}). Revisa tu conexión o desactiva «Guardar los íconos dentro de la carpeta».`);

      files.sort((a, b) => a.path.localeCompare(b.path));
      saveBlob(RG.createZip(files), `${root}.zip`);
      showToast(`${root}.zip descargado ✓`);
    } catch (err) {
      console.error(err);
      showToast(err.message || "No se pudo generar el .zip");
    } finally {
      label.textContent = original;
      el.downloadZip.disabled = false;
      el.topDownload.disabled = false;
      downloading = false;
    }
  }

  el.downloadZip.addEventListener("click", downloadZip);
  el.topDownload.addEventListener("click", downloadZip);
  el.copyMd.addEventListener("click", copyMarkdown);
  el.copyMd2.addEventListener("click", copyMarkdown);
  el.downloadMd.addEventListener("click", () => {
    saveBlob(new Blob([buildMarkdown(false)], { type: "text/markdown;charset=utf-8" }), "README.md");
    showToast("README.md descargado ✓ (íconos enlazados al CDN)");
  });

  el.embed.addEventListener("change", () => {
    state.embed = el.embed.checked;
    renderPreview();
    renderExport();
    save();
  });
  el.folderName.addEventListener("input", () => {
    state.folder = el.folderName.value;
    renderExport();
    save();
  });

  // Configuración (.json)
  el.exportConfig.addEventListener("click", () => {
    const { blocks, lang, template, embed, folder, username } = state;
    const data = JSON.stringify({ app: "readme-generator", v: 1, username, lang, template, embed, folder, blocks }, null, 2);
    saveBlob(new Blob([data], { type: "application/json" }), `readme-config-${folderName()}.json`);
    showToast("Configuración guardada ✓");
  });
  el.importConfig.addEventListener("click", () => el.configFile.click());
  el.configFile.addEventListener("change", async () => {
    const file = el.configFile.files[0];
    el.configFile.value = "";
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data.app !== "readme-generator" || !Array.isArray(data.blocks)) throw new Error();
      pushHistory();
      Object.assign(state, {
        blocks: data.blocks.filter((b) => b && BLOCKS[b.type] && b.data),
        lang: data.lang === "en" ? "en" : "es",
        template: data.template || state.template,
        embed: data.embed !== false,
        folder: String(data.folder || ""),
        username: String(data.username || state.username),
        pristine: false,
      });
      state.selectedId = state.blocks[0]?.id || null;
      previewCache.clear();
      syncInputs();
      renderAll();
      save();
      showToast("Configuración cargada ✓", undoAction);
    } catch {
      showToast("Ese archivo no es una configuración válida");
    }
  });

  el.resetAll.addEventListener("click", () => {
    pushHistory();
    state.blocks = [];
    applyTemplate(state.template, { silent: true });
    showToast("Plantilla restablecida", undoAction);
  });

  // ---------- Perfil de GitHub ----------
  const GREETING_RE = /^(Hola, soy|Hi, I'm) (.+?) 👋$/;

  function applyProfile(p) {
    const first = (p.name || "").trim().split(/\s+/)[0] || p.login;
    for (const block of state.blocks) {
      const d = block.data;
      if (block.type === "header") {
        const m = (d.greeting || "").match(GREETING_RE);
        if (m) d.greeting = (m[1] === "Hola, soy" ? T.es : T.en).greeting(first);
        if (p.bio && (!d.subtitle || d.subtitle === T.es.subtitle || d.subtitle === T.en.subtitle)) d.subtitle = p.bio.trim();
      }
      if (block.type === "socials") {
        for (const link of d.links) {
          if (link.icon.slug === "github") link.url = p.html_url;
          if (link.icon.slug === "x" && p.twitter_username && RG.blocks.isPlaceholder(link.url)) link.url = `https://x.com/${p.twitter_username}`;
        }
        if (p.twitter_username && !d.links.some((l) => l.icon.slug === "x")) {
          d.links.push({ id: RG.blocks.uid(), icon: icons.preset("x"), label: "X", url: `https://x.com/${p.twitter_username}` });
        }
        if (p.blog) {
          const blog = /^https?:\/\//i.test(p.blog) ? p.blog : `https://${p.blog}`;
          const web = d.links.find((l) => l.icon.slug === "globe");
          if (web && RG.blocks.isPlaceholder(web.url)) web.url = blog;
          else if (!web) d.links.push({ id: RG.blocks.uid(), icon: icons.preset("globe"), label: "Web", url: blog });
        }
      }
      if (block.type === "projects") {
        for (const item of d.items) item.url = item.url.replace(/github\.com\/(tu-usuario|your-username)\//i, `github.com/${p.login}/`);
      }
    }
  }

  async function loadProfile() {
    const user = el.username.value.trim().replace(/^@/, "").replace(/^https?:\/\/github\.com\//i, "").replace(/\/.*$/, "");
    el.username.value = user;
    if (!user) {
      el.username.focus();
      return showToast("Escribe tu usuario de GitHub");
    }
    if (!USERNAME_RE.test(user)) return showToast("Ese nombre de usuario no es válido en GitHub");

    state.username = user;
    el.goBtn.disabled = true;
    renderStatus("loading", "Buscando perfil…");
    try {
      const res = await fetch(`https://api.github.com/users/${encodeURIComponent(user)}`);
      if (res.status === 404) throw new Error(`No se encontró el usuario «${user}»`);
      if (res.status === 403) throw new Error("Límite de la API de GitHub alcanzado. Las tarjetas funcionan igual.");
      if (!res.ok) throw new Error("No se pudo consultar GitHub");
      const p = await res.json();
      pushHistory();
      state.profile = { login: p.login, name: p.name || "", avatar: p.avatar_url };
      state.username = p.login;
      el.username.value = p.login;
      applyProfile(p);
      markEdited();
      previewCache.clear();
      renderAll();
      save();
      showToast(`Perfil de ${p.name || p.login} aplicado ✓`, undoAction);
    } catch (err) {
      renderStatus();
      renderPreview();
      renderExport();
      save();
      showToast(err.message || "No se pudo cargar el perfil");
    } finally {
      el.goBtn.disabled = false;
    }
  }

  el.userForm.addEventListener("submit", (e) => {
    e.preventDefault();
    loadProfile();
  });

  let userTimer;
  el.username.addEventListener("input", () => {
    clearTimeout(userTimer);
    userTimer = setTimeout(() => {
      const value = el.username.value.trim();
      if (value && !USERNAME_RE.test(value)) return;
      state.username = value;
      renderStatus();
      renderPreview();
      renderExport();
      if (["stats", "projects"].includes(selected()?.type)) renderEditor({ keepScroll: true });
      save();
    }, 500);
  });

  // ---------- Vista y fondo ----------
  function setView(view) {
    state.view = view;
    el.viewTabs.forEach((t) => {
      const on = t.dataset.view === view;
      t.classList.toggle("active", on);
      t.setAttribute("aria-selected", on);
    });
    el.previewScroll.hidden = view !== "preview";
    el.codeView.hidden = view !== "markdown";
    if (view === "markdown") renderCode();
    save();
  }

  function setBg(bg) {
    state.bg = bg;
    el.previewCard.dataset.bg = bg;
    el.bgOpts.forEach((b) => b.classList.toggle("active", b.dataset.bg === bg));
    applyImageTheme(el.mdRoot);
    save();
  }

  el.viewTabs.forEach((t) => t.addEventListener("click", () => setView(t.dataset.view)));
  el.bgOpts.forEach((b) => b.addEventListener("click", () => setBg(b.dataset.bg)));

  el.langButtons.forEach((b) =>
    b.addEventListener("click", () => {
      if (state.lang === b.dataset.lang) return;
      state.lang = b.dataset.lang;
      if (state.pristine) {
        applyTemplate(state.template, { silent: true });
        showToast(state.lang === "es" ? "Textos de ejemplo en español" : "Example texts in English");
      } else {
        renderTemplates();
        showToast(state.lang === "es" ? "Las nuevas secciones usarán textos en español" : "New sections will use English texts");
      }
      save();
    }),
  );

  // Clic en la vista previa → editar esa sección
  el.mdRoot.addEventListener("click", (e) => {
    const node = e.target.closest(".md-block");
    if (!node) return;
    const link = e.target.closest("a");
    if (link && !(e.ctrlKey || e.metaKey)) e.preventDefault();
    if (link && (e.ctrlKey || e.metaKey)) return;
    openEditor(node.dataset.block, { scroll: false });
  });

  // Atajos
  document.addEventListener("keydown", (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
    // Esc cierra el editor (el selector de íconos y el menú gestionan su propio Esc).
    if (e.key === "Escape" && isEditorOpen() && !document.querySelector("dialog[open]") && el.addMenu.hidden) {
      e.preventDefault();
      closeEditor();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !e.shiftKey && !typing && !document.querySelector("dialog[open]")) {
      e.preventDefault();
      undo();
    }
  });

  // ---------- Render general ----------
  function syncInputs() {
    el.username.value = state.username;
    el.embed.checked = state.embed;
    el.folderName.value = state.folder;
  }

  function renderAll() {
    renderTemplates();
    renderBlockList();
    renderEditor();
    renderPreview();
    renderExport();
    renderStatus();
  }

  // ---------- Inicio ----------
  renderAddMenu();
  const restored = load();
  syncInputs();
  setView(state.view);
  setBg(state.bg);
  if (!restored || !state.blocks.length) applyTemplate(state.template || "complete", { silent: true });
  else renderAll();

  if (!canRender) showToast("No se pudo cargar el renderizador de Markdown; la vista previa muestra el texto plano.");

  // Precarga discreta del catálogo de íconos para que el selector abra al instante.
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1500));
  idle(() => icons.loadCatalog().catch(() => {}));
});
