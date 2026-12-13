/* =========================================================
   Íconos de Dashboard Icons (https://dashboardicons.com)
   - Catálogo: metadata.json + tree.json del repo homarr-labs/dashboard-icons
   - Archivos: https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/<fmt>/<name>.<fmt>
   ========================================================= */
(function () {
  "use strict";

  const CDN = "https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons";
  const SITE = "https://dashboardicons.com";

  /*
   * Un ícono guardado en un bloque tiene esta forma (así el README se puede generar
   * sin haber descargado el catálogo):
   *   { slug, label, file, f, light?, l? }
   *   file  → nombre del archivo por defecto (fondos claros)
   *   light → variante clara, pensada para fondos oscuros
   *   f / l → formatos disponibles: s = svg, p = png, w = webp
   */
  const PRESETS = {"javascript":{"slug":"javascript","label":"JavaScript","file":"javascript","f":"spw","light":"javascript-light","l":"spw"},"typescript":{"slug":"typescript","label":"TypeScript","file":"typescript","f":"spw"},"python":{"slug":"python","label":"Python","file":"python","f":"spw"},"nodejs":{"slug":"nodejs","label":"Node.js","file":"nodejs","f":"spw"},"reactjs":{"slug":"reactjs","label":"React","file":"reactjs","f":"spw"},"vue-js":{"slug":"vue-js","label":"Vue.js","file":"vue-js","f":"spw"},"angular":{"slug":"angular","label":"Angular","file":"angular","f":"spw"},"svelte":{"slug":"svelte","label":"Svelte","file":"svelte","f":"spw"},"nextjs":{"slug":"nextjs","label":"Next.js","file":"nextjs","f":"spw","light":"nextjs-light","l":"spw"},"html":{"slug":"html","label":"HTML","file":"html","f":"spw","light":"html-light","l":"spw"},"css":{"slug":"css","label":"CSS","file":"css","f":"spw","light":"css-light","l":"spw"},"tailwind":{"slug":"tailwind","label":"Tailwind CSS","file":"tailwind","f":"spw"},"java":{"slug":"java","label":"Java","file":"java","f":"spw"},"kotlin":{"slug":"kotlin","label":"Kotlin","file":"kotlin","f":"spw"},"go":{"slug":"go","label":"Go","file":"go","f":"spw"},"rust":{"slug":"rust","label":"Rust","file":"rust","f":"spw"},"cpp":{"slug":"cpp","label":"C++","file":"cpp","f":"spw"},"csharp":{"slug":"csharp","label":"C#","file":"csharp","f":"spw"},"php":{"slug":"php","label":"PHP","file":"php","f":"spw","light":"php-light","l":"spw"},"dart":{"slug":"dart","label":"Dart","file":"dart","f":"spw"},"flutter":{"slug":"flutter","label":"Flutter","file":"flutter","f":"spw"},"swift":{"slug":"swift","label":"Swift","file":"swift","f":"spw"},"django":{"slug":"django","label":"Django","file":"django","f":"spw","light":"django-light","l":"spw"},"mysql":{"slug":"mysql","label":"MySQL","file":"mysql","f":"spw"},"postgresql":{"slug":"postgresql","label":"PostgreSQL","file":"postgresql","f":"spw"},"mongodb":{"slug":"mongodb","label":"MongoDB","file":"mongodb","f":"spw"},"redis":{"slug":"redis","label":"Redis","file":"redis","f":"spw"},"firebase":{"slug":"firebase","label":"Firebase","file":"firebase","f":"spw"},"docker":{"slug":"docker","label":"Docker","file":"docker","f":"spw","light":"docker-light","l":"spw"},"kubernetes":{"slug":"kubernetes","label":"Kubernetes","file":"kubernetes","f":"spw"},"git":{"slug":"git","label":"Git","file":"git","f":"spw"},"github":{"slug":"github","label":"GitHub","file":"github","f":"spw","light":"github-light","l":"spw"},"gitlab":{"slug":"gitlab","label":"GitLab","file":"gitlab","f":"spw"},"vscode":{"slug":"vscode","label":"VS Code","file":"vscode","f":"spw"},"figma":{"slug":"figma","label":"Figma","file":"figma","f":"spw"},"linux":{"slug":"linux","label":"Linux","file":"linux","f":"spw"},"nginx":{"slug":"nginx","label":"Nginx","file":"nginx","f":"spw"},"aws":{"slug":"aws","label":"AWS","file":"aws","f":"spw","light":"aws-light","l":"spw"},"azure":{"slug":"azure","label":"Azure","file":"azure","f":"spw"},"google-cloud":{"slug":"google-cloud","label":"Google Cloud","file":"google-cloud","f":"spw","light":"google-cloud-light","l":"spw"},"vercel":{"slug":"vercel","label":"Vercel","file":"vercel","f":"spw","light":"vercel-light","l":"spw"},"netlify":{"slug":"netlify","label":"Netlify","file":"netlify","f":"spw"},"npm":{"slug":"npm","label":"npm","file":"npm","f":"spw"},"vite":{"slug":"vite","label":"Vite","file":"vite","f":"spw"},"deno":{"slug":"deno","label":"Deno","file":"deno","f":"spw","light":"deno-light","l":"spw"},"android":{"slug":"android","label":"Android","file":"android","f":"spw"},"notion":{"slug":"notion","label":"Notion","file":"notion","f":"spw","light":"notion-light","l":"spw"},"obsidian":{"slug":"obsidian","label":"Obsidian","file":"obsidian","f":"spw"},"linkedin":{"slug":"linkedin","label":"LinkedIn","file":"linkedin","f":"spw"},"x":{"slug":"x","label":"X","file":"x","f":"spw","light":"x-light","l":"spw"},"instagram":{"slug":"instagram","label":"Instagram","file":"instagram","f":"spw"},"youtube":{"slug":"youtube","label":"YouTube","file":"youtube","f":"spw"},"discord":{"slug":"discord","label":"Discord","file":"discord","f":"spw"},"gmail":{"slug":"gmail","label":"Gmail","file":"gmail","f":"spw"},"telegram":{"slug":"telegram","label":"Telegram","file":"telegram","f":"spw"},"twitch":{"slug":"twitch","label":"Twitch","file":"twitch","f":"spw"},"tiktok":{"slug":"tiktok","label":"TikTok","file":"tiktok","f":"spw","light":"tiktok-light","l":"spw"},"reddit":{"slug":"reddit","label":"Reddit","file":"reddit","f":"spw"},"facebook":{"slug":"facebook","label":"Facebook","file":"facebook","f":"spw"},"medium":{"slug":"medium","label":"Medium","file":"medium","f":"spw","light":"medium-light","l":"spw"},"mastodon":{"slug":"mastodon","label":"Mastodon","file":"mastodon","f":"spw"},"bluesky":{"slug":"bluesky","label":"Bluesky","file":"bluesky","f":"spw"},"threads":{"slug":"threads","label":"Threads","file":"threads","f":"spw","light":"threads-light","l":"spw"},"leetcode":{"slug":"leetcode","label":"LeetCode","file":"leetcode","f":"spw"},"spotify":{"slug":"spotify","label":"Spotify","file":"spotify","f":"spw","light":"spotify-light","l":"spw"},"globe":{"slug":"globe","label":"Sitio web","file":"globe-dark","f":"spw","light":"globe-light","l":"spw"},"behance":{"slug":"behance","label":"Behance","file":"behance","f":"spw"},"whatsapp":{"slug":"whatsapp","label":"WhatsApp","file":"whatsapp","f":"spw"},"ko-fi":{"slug":"ko-fi","label":"Ko-fi","file":"ko-fi","f":"spw"},"patreon":{"slug":"patreon","label":"Patreon","file":"patreon","f":"spw","light":"patreon-light","l":"spw"},"paypal":{"slug":"paypal","label":"PayPal","file":"paypal","f":"spw"},"wordpress":{"slug":"wordpress","label":"WordPress","file":"wordpress","f":"spw"},"blogger":{"slug":"blogger","label":"Blogger","file":"blogger","f":"spw"},"codeberg":{"slug":"codeberg","label":"Codeberg","file":"codeberg","f":"spw"}};

  const POPULAR = Object.keys(PRESETS);

  const CATEGORIES = [
    { id: "popular", label: "Populares" },
    { id: "all", label: "Todos" },
    { id: "dev", label: "Desarrollo", test: /develop|program|database|code|devops|git/ },
    { id: "cloud", label: "Cloud", test: /cloud|hosting|server|deploy|infra/ },
    { id: "social", label: "Social", test: /social|communication|chat|messag|forum/ },
    { id: "media", label: "Multimedia", test: /media|music|video|entertain|stream|photo/ },
    { id: "ai", label: "IA", test: /\bai\b|artificial|llm|machine/ },
  ];

  const FORMAT_LETTER = { svg: "s", png: "p", webp: "w" };

  const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
  const prettify = (slug) =>
    slug
      .split("-")
      .map((w) => (w.length <= 2 && !/\d/.test(w) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
      .join(" ");

  /**
   * Devuelve el archivo concreto a usar para un ícono.
   * @param {object} item     ícono guardado
   * @param {string} format   formato preferido (svg | png | webp)
   * @param {boolean} light   true → variante para fondos oscuros (si existe)
   */
  function resolve(item, format = "svg", light = false) {
    const useLight = light && item.light;
    const name = useLight ? item.light : item.file;
    const avail = (useLight ? item.l : item.f) || "spw";
    let ext = format;
    if (!avail.includes(FORMAT_LETTER[format])) {
      ext = avail.includes("s") ? "svg" : avail.includes("p") ? "png" : "webp";
    }
    const file = `${name}.${ext}`;
    return { name, ext, file, url: `${CDN}/${ext}/${file}` };
  }

  const cdnUrlForFile = (file) => {
    const ext = file.split(".").pop();
    return `${CDN}/${ext}/${file}`;
  };

  // ---------------------------------------------------------------------------
  // Catálogo
  // ---------------------------------------------------------------------------

  let catalog = null; // [{ ...item, search, cats }]
  let loading = null;

  function loadCatalog() {
    if (catalog) return Promise.resolve(catalog);
    if (loading) return loading;
    loading = Promise.all([
      fetch(`${CDN}/metadata.json`).then((r) => {
        if (!r.ok) throw new Error(`metadata.json → HTTP ${r.status}`);
        return r.json();
      }),
      // tree.json se actualiza con menos frecuencia: si falla seguimos solo con los metadatos.
      fetch(`${CDN}/tree.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
    ])
      .then(([meta, tree]) => {
        const formats = new Map();
        for (const [fmt, files] of Object.entries(tree || {})) {
          const letter = FORMAT_LETTER[fmt];
          if (!letter || !Array.isArray(files)) continue;
          for (const f of files) {
            const name = f.replace(/\.[^.]+$/, "");
            formats.set(name, (formats.get(name) || "") + letter);
          }
        }
        const sortLetters = (s) => ["s", "p", "w"].filter((c) => s.includes(c)).join("");
        const fmtFor = (name, base) =>
          formats.has(name) ? sortLetters(formats.get(name)) : base === "png" ? "pw" : "spw";

        catalog = Object.entries(meta).map(([slug, info]) => {
          const colors = info.colors || {};
          const file = formats.has(slug) || !(colors.dark || colors.light) ? slug : colors.dark || colors.light;
          let light = colors.light || (formats.has(`${slug}-light`) ? `${slug}-light` : null);
          if (light === file) light = null;
          const preset = PRESETS[slug];
          const item = {
            slug,
            label: preset ? preset.label : prettify(slug),
            file,
            f: fmtFor(file, info.base),
          };
          if (light) {
            item.light = light;
            item.l = fmtFor(light, info.base);
          }
          const aliases = info.aliases || [];
          const cats = (info.categories || []).map((c) => String(c).toLowerCase());
          return {
            ...item,
            _key: norm(slug),
            _aliases: aliases.map(norm),
            _cats: cats.join(" "),
            _popular: POPULAR.indexOf(slug),
          };
        });
        catalog.sort((a, b) => a.slug.localeCompare(b.slug));
        return catalog;
      })
      .catch((err) => {
        loading = null;
        throw err;
      });
    return loading;
  }

  const strip = (entry) => {
    const { slug, label, file, f, light, l } = entry;
    return light ? { slug, label, file, f, light, l } : { slug, label, file, f };
  };

  function search(query, category) {
    if (!catalog) return [];
    const q = norm(query);
    let pool = catalog;

    if (!q && category === "popular") {
      return POPULAR.map((slug) => catalog.find((c) => c.slug === slug) || PRESETS[slug]).filter(Boolean);
    }
    const cat = CATEGORIES.find((c) => c.id === category);
    if (cat && cat.test) pool = pool.filter((c) => cat.test.test(c._cats));

    if (!q) return pool;

    const scored = [];
    for (const c of pool) {
      let score = 0;
      if (c._key === q) score = 100;
      else if (c._key.startsWith(q)) score = 80 - Math.min(c._key.length - q.length, 30) * 0.5;
      else if (c._aliases.some((a) => a === q)) score = 70;
      else if (c._aliases.some((a) => a.startsWith(q))) score = 55;
      else if (c._key.includes(q)) score = 40;
      else if (c._aliases.some((a) => a.includes(q))) score = 25;
      else if (c._cats.includes(query.toLowerCase().trim())) score = 10;
      if (score) {
        if (c._popular >= 0) score += 15;
        scored.push([score, c]);
      }
    }
    scored.sort((a, b) => b[0] - a[0] || a[1].slug.localeCompare(b[1].slug));
    return scored.map((s) => s[1]);
  }

  // ---------------------------------------------------------------------------
  // Selector (diálogo)
  // ---------------------------------------------------------------------------

  const PAGE = 120;
  let dialog, grid, searchInput, catsEl, countEl, doneBtn, clearBtn, footEl, titleEl;
  let session = null; // { mode, selected: Map<slug,item>, onDone }
  let results = [];
  let rendered = 0;
  let category = "popular";
  let observer;
  let sentinel;
  let searchTimer;

  function initPicker() {
    dialog = document.getElementById("icon-picker");
    grid = document.getElementById("picker-grid");
    searchInput = document.getElementById("picker-search");
    catsEl = document.getElementById("picker-cats");
    countEl = document.getElementById("picker-count");
    doneBtn = document.getElementById("picker-done");
    clearBtn = document.getElementById("picker-clear");
    footEl = document.getElementById("picker-foot");
    titleEl = document.getElementById("picker-title");

    catsEl.replaceChildren(
      ...CATEGORIES.map((c) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "picker-cat";
        b.dataset.cat = c.id;
        b.textContent = c.label;
        b.addEventListener("click", () => {
          category = c.id;
          syncCats();
          runSearch();
        });
        return b;
      }),
    );

    searchInput.addEventListener("input", () => {
      // «Populares» es una lista corta: al buscar se busca en todo el catálogo.
      if (category === "popular" && searchInput.value.trim()) {
        category = "all";
        syncCats();
      }
      clearTimeout(searchTimer);
      searchTimer = setTimeout(runSearch, 90);
    });
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const first = grid.querySelector(".icon-tile");
        if (first) first.click();
      }
    });

    dialog.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => closePicker(false)));
    dialog.addEventListener("cancel", (e) => {
      e.preventDefault();
      closePicker(false);
    });
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) closePicker(false); // clic en el fondo
    });
    doneBtn.addEventListener("click", () => closePicker(true));
    clearBtn.addEventListener("click", () => {
      session.selected.clear();
      grid.querySelectorAll(".icon-tile.selected").forEach((t) => t.classList.remove("selected"));
      syncCount();
    });

    sentinel = document.createElement("div");
    sentinel.className = "picker-sentinel";
    observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) renderMore();
    }, { root: grid, rootMargin: "200px" });
  }

  function syncCats() {
    catsEl.querySelectorAll(".picker-cat").forEach((b) => b.classList.toggle("active", b.dataset.cat === category));
  }

  function syncCount() {
    if (!session || session.mode !== "multi") return;
    const n = session.selected.size;
    countEl.textContent = n === 1 ? "1 seleccionado" : `${n} seleccionados`;
  }

  function tile(entry) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "icon-tile";
    btn.title = entry.label;
    btn.dataset.slug = entry.slug;
    if (session.selected.has(entry.slug)) btn.classList.add("selected");
    const img = document.createElement("img");
    img.loading = "lazy";
    img.decoding = "async";
    img.alt = "";
    img.width = 32;
    img.height = 32;
    img.src = resolve(entry, "svg", true).url; // la interfaz es oscura → variante clara
    img.addEventListener("error", () => {
      // Si la variante clara no existe, se intenta con el archivo por defecto en PNG.
      const fallback = resolve(entry, "png", false).url;
      if (img.src !== fallback) img.src = fallback;
      else btn.classList.add("broken");
    });
    const name = document.createElement("span");
    name.textContent = entry.label;
    btn.append(img, name);
    btn.addEventListener("click", () => toggle(entry, btn));
    return btn;
  }

  function toggle(entry, btn) {
    if (session.mode === "single") {
      session.selected.clear();
      session.selected.set(entry.slug, strip(entry));
      closePicker(true);
      return;
    }
    if (session.selected.has(entry.slug)) {
      session.selected.delete(entry.slug);
      btn.classList.remove("selected");
    } else {
      session.selected.set(entry.slug, strip(entry));
      btn.classList.add("selected");
    }
    syncCount();
  }

  function renderMore() {
    if (rendered >= results.length) return;
    const slice = results.slice(rendered, rendered + PAGE);
    rendered += slice.length;
    sentinel.remove();
    grid.append(...slice.map(tile));
    if (rendered < results.length) {
      grid.append(sentinel);
      observer.observe(sentinel);
    }
  }

  function message(text, retry) {
    const box = document.createElement("div");
    box.className = "picker-msg";
    const p = document.createElement("p");
    p.textContent = text;
    box.append(p);
    if (retry) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn small ghost";
      b.textContent = "Reintentar";
      b.addEventListener("click", start);
      box.append(b);
    }
    grid.replaceChildren(box);
  }

  function runSearch() {
    observer.disconnect();
    results = search(searchInput.value, category);
    rendered = 0;
    grid.replaceChildren();
    grid.scrollTop = 0;
    if (!results.length) {
      message(`Sin resultados para “${searchInput.value.trim()}”. Prueba con otro nombre o alias.`);
      return;
    }
    renderMore();
  }

  function start() {
    grid.replaceChildren(
      ...Array.from({ length: 24 }, () => Object.assign(document.createElement("div"), { className: "icon-tile skeleton-tile" })),
    );
    loadCatalog()
      .then((list) => {
        document.getElementById("picker-total").textContent = list.length.toLocaleString("es");
        runSearch();
      })
      .catch((err) => {
        console.error(err);
        message("No se pudo cargar el catálogo de Dashboard Icons. Revisa tu conexión.", true);
      });
  }

  /**
   * Abre el selector.
   * @param {{mode?: "multi"|"single", selected?: object[], title?: string, onDone: (items: object[]) => void}} opts
   */
  function openPicker(opts) {
    if (!dialog) initPicker();
    session = {
      mode: opts.mode || "multi",
      selected: new Map((opts.selected || []).map((i) => [i.slug, i])),
      onDone: opts.onDone,
    };
    titleEl.textContent = opts.title || (session.mode === "single" ? "Elegir ícono" : "Elegir íconos");
    footEl.hidden = session.mode !== "multi";
    dialog.dataset.mode = session.mode;
    searchInput.value = opts.query || "";
    category = opts.query ? "all" : "popular";
    syncCats();
    syncCount();
    dialog.showModal();
    searchInput.focus();
    start();
  }

  function closePicker(apply) {
    if (!session) return;
    const { onDone, selected } = session;
    observer.disconnect();
    dialog.close();
    session = null;
    if (apply && onDone) onDone([...selected.values()]);
  }

  window.RG = window.RG || {};
  window.RG.icons = {
    CDN,
    SITE,
    PRESETS,
    preset: (slug) => ({ ...PRESETS[slug] }),
    resolve,
    cdnUrlForFile,
    loadCatalog,
    open: openPicker,
  };
})();
