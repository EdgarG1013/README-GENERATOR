/* =========================================================
   Secciones del README.
   Cada tipo define:
     create(lang, ctx)  → datos iniciales
     summary(data)      → texto corto para la lista de secciones
     md(data, ctx)      → Markdown/HTML compatible con GitHub
     editor(data, ctx)  → formulario de edición
   Solo se usa HTML que GitHub permite en un README (align, img,
   picture, a, table, h1-h6, p, br…), nunca estilos en línea.
   ========================================================= */
(function () {
  "use strict";

  const { h, textField, segmented, switchField, rangeField, chipToggle, subhead, iconButton, sortable, reorderBy, moveItem, svg } = RG.ui;
  const icons = RG.icons;

  const DEFAULT_API = "https://readme-stats-two-rouge.vercel.app";
  const STATS_REPO = "https://github.com/EdgarG1013/README-STATS";
  const DEFAULT_THEME = "dracula";

  const uid = () => Math.random().toString(36).slice(2, 9);
  const esc = (s) =>
    String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const cell = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\n+/g, " ").trim();
  const isPlaceholder = (v) => /tu-usuario|tu-canal|tu-correo|tu-sitio|your-username|your-email|your-site|tu-invitacion/i.test(v || "");

  // ---------------------------------------------------------------------------
  // Textos por defecto
  // ---------------------------------------------------------------------------

  const T = {
    es: {
      name: "Tu Nombre",
      greeting: (n) => `Hola, soy ${n} 👋`,
      subtitle: "Desarrollador de software · Construyo cosas para la web",
      aboutTitle: "Sobre mí",
      aboutText:
        "Me apasiona crear productos útiles y bien diseñados. Aquí encontrarás mis proyectos, lo que estoy aprendiendo y cómo contactarme.",
      aboutItems: [
        ["🔭", "Actualmente trabajo en **un proyecto increíble**"],
        ["🌱", "Estoy aprendiendo **TypeScript** y **Docker**"],
        ["💬", "Pregúntame sobre **JavaScript**, **Python** y **bases de datos**"],
        ["⚡", "Dato curioso: me encanta el café ☕"],
      ],
      techTitle: "Tecnologías",
      techGroups: ["Lenguajes y frameworks", "Herramientas"],
      statsTitle: "Estadísticas de GitHub",
      projectsTitle: "Proyectos destacados",
      projectHeads: ["Proyecto", "Descripción", "Tecnologías"],
      sampleProjects: [
        ["mi-proyecto", "Una breve descripción de lo que hace y por qué es útil.", "JavaScript · Node.js"],
        ["otro-proyecto", "Otra idea interesante en la que he trabajado.", "Python"],
      ],
      socialsTitle: "Conecta conmigo",
      customText: "## Nueva sección\n\nEscribe aquí en **Markdown**. Puedes usar listas, enlaces, tablas, imágenes o HTML compatible con GitHub.",
      footerText: '<p align="center">⭐ ¡Gracias por visitar mi perfil!</p>',
      email: "mailto:tu-correo@ejemplo.com",
      handle: "tu-usuario",
    },
    en: {
      name: "Your Name",
      greeting: (n) => `Hi, I'm ${n} 👋`,
      subtitle: "Software developer · I build things for the web",
      aboutTitle: "About me",
      aboutText:
        "I love building useful, well-designed products. Here you'll find my projects, what I'm learning and how to reach me.",
      aboutItems: [
        ["🔭", "I'm currently working on **an awesome project**"],
        ["🌱", "I'm learning **TypeScript** and **Docker**"],
        ["💬", "Ask me about **JavaScript**, **Python** and **databases**"],
        ["⚡", "Fun fact: I love coffee ☕"],
      ],
      techTitle: "Tech stack",
      techGroups: ["Languages & frameworks", "Tools"],
      statsTitle: "GitHub stats",
      projectsTitle: "Featured projects",
      projectHeads: ["Project", "Description", "Tech"],
      sampleProjects: [
        ["my-project", "A short description of what it does and why it's useful.", "JavaScript · Node.js"],
        ["another-project", "Another interesting idea I've worked on.", "Python"],
      ],
      socialsTitle: "Connect with me",
      customText: "## New section\n\nWrite here using **Markdown**. Lists, links, tables, images and GitHub-compatible HTML all work.",
      footerText: '<p align="center">⭐ Thanks for visiting my profile!</p>',
      email: "mailto:your-email@example.com",
      handle: "your-username",
    },
  };

  const PLATFORMS = [
    ["github", "GitHub", (u, L) => `https://github.com/${u || L.handle}`],
    ["linkedin", "LinkedIn", (u, L) => `https://www.linkedin.com/in/${L.handle}`],
    ["x", "X", (u, L) => `https://x.com/${L.handle}`],
    ["instagram", "Instagram", (u, L) => `https://instagram.com/${L.handle}`],
    ["youtube", "YouTube", (u, L) => `https://youtube.com/@${L.handle}`],
    ["discord", "Discord", (u, L) => `https://discord.com/users/${L.handle}`],
    ["gmail", "Email", (u, L) => L.email],
    ["telegram", "Telegram", (u, L) => `https://t.me/${L.handle}`],
    ["twitch", "Twitch", (u, L) => `https://twitch.tv/${L.handle}`],
    ["tiktok", "TikTok", (u, L) => `https://tiktok.com/@${L.handle}`],
    ["medium", "Medium", (u, L) => `https://medium.com/@${L.handle}`],
    ["bluesky", "Bluesky", (u, L) => `https://bsky.app/profile/${L.handle}`],
    ["leetcode", "LeetCode", (u, L) => `https://leetcode.com/u/${L.handle}`],
    ["globe", "Web", () => "https://tu-sitio.com"],
  ];

  const social = (slug, lang, username) => {
    const L = T[lang] || T.es;
    const p = PLATFORMS.find((x) => x[0] === slug);
    return { id: uid(), icon: icons.preset(slug), label: p[1], url: p[2](username, L) };
  };

  const STAT_CARDS = [
    ["stats", "Stats", "GitHub Stats"],
    ["languages", "Lenguajes", "Top Languages"],
    ["streak", "Racha", "GitHub Streak"],
    ["contributions", "Actividad", "Contribution Graph"],
  ];

  const LOCALES = [["en", "EN", "English"], ["es", "ES", "Español"], ["pt", "PT", "Português"], ["fr", "FR", "Français"], ["de", "DE", "Deutsch"], ["it", "IT", "Italiano"]];

  // ---------------------------------------------------------------------------
  // Utilidades de Markdown
  // ---------------------------------------------------------------------------

  /** Título de sección: Markdown a la izquierda, HTML con align si va centrado. */
  function heading(title, align, level = 2) {
    if (!title) return "";
    if (align === "center") return `<h${level} align="center">${esc(title)}</h${level}>`;
    return `${"#".repeat(level)} ${title}`;
  }

  /**
   * <img> (o <picture> con variante para tema oscuro) de un ícono.
   * ctx.embed → los archivos se guardan en assets/icons/ dentro de la carpeta descargada.
   */
  function iconTag(item, { size = 40, format = "svg", adaptive = true, embed = false, extra = "" }) {
    const src = (r) => (embed ? `assets/icons/${r.file}` : r.url);
    const base = icons.resolve(item, format, false);
    const label = esc(item.label);
    const img = `<img src="${src(base)}" width="${size}" height="${size}" alt="${label}" title="${label}"${extra} />`;
    if (adaptive && item.light) {
      const dark = icons.resolve(item, format, true);
      return `<picture><source media="(prefers-color-scheme: dark)" srcset="${src(dark)}" />${img}</picture>`;
    }
    return img;
  }

  const join = (parts) => parts.filter(Boolean).join("\n\n");
  const gapJoin = (tags, gap) => tags.join(gap ? `\n  ${"&nbsp;".repeat(gap)}` : "\n  ");

  // ---------------------------------------------------------------------------
  // Componentes de editor compartidos
  // ---------------------------------------------------------------------------

  const alignField = (d, ctx) =>
    segmented({
      label: "Alineación",
      value: d.align,
      options: [["left", "Izquierda"], ["center", "Centro"]],
      mono: false,
      onChange: (v) => {
        d.align = v;
        ctx.commit();
      },
    });

  const titleField = (d, ctx, label = "Título de la sección") =>
    textField({
      label,
      value: d.title,
      placeholder: "Sin título",
      maxlength: 80,
      onInput: (v) => {
        d.title = v;
        ctx.commit();
      },
    });

  function iconThumb(item, size = 20) {
    const img = h("img", { alt: "", width: size, height: size, loading: "lazy" });
    img.src = icons.resolve(item, "svg", true).url;
    img.addEventListener("error", () => {
      const fallback = icons.resolve(item, "png", false).url;
      if (img.src !== fallback) img.src = fallback;
    }, { once: false });
    return img;
  }

  /** Lista de chips de íconos con arrastre, quitar y botón para abrir el selector. */
  function iconChips(list, ctx, { onChange, emptyText = "Aún no hay íconos" }) {
    const wrap = h("div", { class: "icon-chips" });
    const render = () => {
      wrap.replaceChildren(
        ...list.map((item) =>
          h("span", { class: "icon-chip", dataset: { sort: item.slug }, title: `${item.label} · arrastra para reordenar` },
            iconThumb(item, 18),
            h("span", null, item.label),
            h("button", {
              type: "button",
              class: "chip-x",
              "aria-label": `Quitar ${item.label}`,
              html: svg("x", 10, 2),
              onclick: () => {
                list.splice(list.indexOf(item), 1);
                render();
                onChange();
              },
            }),
          ),
        ),
      );
      if (!list.length) wrap.append(h("span", { class: "empty-inline" }, emptyText));
    };
    sortable(wrap, {
      axis: "x",
      onReorder: (order) => {
        const next = reorderBy(list, order, "slug");
        list.splice(0, list.length, ...next);
        onChange();
      },
    });
    render();
    return wrap;
  }

  /** Fila de lista editable con asa de arrastre, subir/bajar y eliminar. */
  function listRow(arr, item, ctx, content, { removeLabel = "Eliminar" } = {}) {
    const i = arr.indexOf(item);
    return h("div", { class: "list-row", dataset: { sort: item.id } },
      h("span", { class: "row-handle", "data-handle": "", title: "Arrastra para reordenar", html: svg("grip", 14) }),
      h("div", { class: "row-body" }, content),
      h("div", { class: "row-actions" },
        iconButton("up", "Subir", () => moveItem(arr, i, -1) && (ctx.commit(), ctx.refresh()), i === 0 ? "is-disabled" : ""),
        iconButton("down", "Bajar", () => moveItem(arr, i, 1) && (ctx.commit(), ctx.refresh()), i === arr.length - 1 ? "is-disabled" : ""),
        iconButton("trash", removeLabel, () => {
          arr.splice(arr.indexOf(item), 1);
          ctx.commit();
          ctx.refresh();
        }, "danger"),
      ),
    );
  }

  function sortableList(arr, ctx, rows) {
    const list = h("div", { class: "list-rows" }, rows);
    sortable(list, {
      onReorder: (order) => {
        arr.splice(0, arr.length, ...reorderBy(arr, order));
        ctx.commit();
        ctx.refresh();
      },
    });
    return list;
  }

  // ---------------------------------------------------------------------------
  // Tipos de sección
  // ---------------------------------------------------------------------------

  const BLOCKS = {
    // ------------------------------------------------------------ Encabezado
    header: {
      label: "Encabezado",
      desc: "Saludo, subtítulo y banner opcional",
      create: (lang, ctx) => {
        const L = T[lang];
        return { greeting: L.greeting(ctx.name || ctx.username || L.name), subtitle: L.subtitle, align: "center", banner: "" };
      },
      summary: (d) => d.greeting || "Sin saludo",
      md(d) {
        const out = [];
        if (d.align === "center") {
          if (d.banner) out.push(`<p align="center">\n  <img src="${esc(d.banner)}" alt="Banner" width="100%" />\n</p>`);
          if (d.greeting) out.push(`<h1 align="center">${esc(d.greeting)}</h1>`);
          if (d.subtitle) out.push(`<h3 align="center">${esc(d.subtitle)}</h3>`);
          return out.join("\n");
        }
        if (d.banner) out.push(`![Banner](${d.banner})`);
        if (d.greeting) out.push(`# ${d.greeting}`);
        if (d.subtitle) out.push(`### ${d.subtitle}`);
        return join(out);
      },
      editor(d, ctx) {
        return [
          textField({ label: "Saludo", value: d.greeting, maxlength: 100, onInput: (v) => ((d.greeting = v), ctx.commit()) }),
          textField({ label: "Subtítulo", value: d.subtitle, maxlength: 160, placeholder: "Tu rol o una frase corta", onInput: (v) => ((d.subtitle = v), ctx.commit()) }),
          alignField(d, ctx),
          textField({
            label: "Banner (URL de imagen, opcional)",
            value: d.banner,
            placeholder: "https://…/banner.png",
            mono: true,
            hint: "Se muestra a todo lo ancho sobre el saludo. Admite PNG, JPG, GIF o SVG.",
            onInput: (v) => ((d.banner = v.trim()), ctx.commit()),
          }),
        ];
      },
    },

    // ------------------------------------------------------------ Sobre mí
    about: {
      label: "Sobre mí",
      desc: "Presentación y lista de datos rápidos",
      create: (lang) => {
        const L = T[lang];
        return { title: L.aboutTitle, text: L.aboutText, items: L.aboutItems.map(([emoji, text]) => ({ id: uid(), emoji, text })) };
      },
      summary: (d) => d.title || (d.text || "").slice(0, 40) || "Vacío",
      md(d) {
        const items = d.items.filter((i) => i.text.trim()).map((i) => `- ${i.emoji ? i.emoji + " " : ""}${i.text.trim()}`);
        return join([heading(d.title, "left"), d.text.trim(), items.join("\n")]);
      },
      editor(d, ctx) {
        const rows = d.items.map((item) =>
          listRow(d.items, item, ctx, [
            h("input", { class: "emoji-input", value: item.emoji, maxlength: 4, "aria-label": "Emoji", oninput: (e) => ((item.emoji = e.target.value), ctx.commit()) }),
            h("input", { class: "row-input", value: item.text, placeholder: "Un dato sobre ti (admite **Markdown**)", "aria-label": "Texto", oninput: (e) => ((item.text = e.target.value), ctx.commit()) }),
          ]),
        );
        return [
          titleField(d, ctx),
          textField({ label: "Presentación", value: d.text, multiline: true, rows: 4, placeholder: "Cuéntale al mundo quién eres…", hint: "Admite Markdown: **negrita**, _cursiva_, [enlaces](https://…)", onInput: (v) => ((d.text = v), ctx.commit()) }),
          subhead("Datos rápidos", h("span", { class: "count" }, String(d.items.length))),
          sortableList(d.items, ctx, rows),
          h("button", {
            type: "button",
            class: "btn ghost small add-row",
            html: `${svg("plus")} Añadir dato`,
            onclick: () => {
              d.items.push({ id: uid(), emoji: "✨", text: "" });
              ctx.commit();
              ctx.refresh();
            },
          }),
        ];
      },
    },

    // ------------------------------------------------------------ Tecnologías
    tech: {
      label: "Tecnologías",
      desc: "Íconos de tu stack desde Dashboard Icons",
      create: (lang, ctx, variant) => {
        const L = T[lang];
        const p = (s) => icons.preset(s);
        const groups =
          variant === "grouped"
            ? [
                { id: uid(), title: L.techGroups[0], icons: ["javascript", "typescript", "python", "html", "css", "reactjs", "nodejs", "tailwind"].map(p) },
                { id: uid(), title: L.techGroups[1], icons: ["git", "github", "docker", "mysql", "mongodb", "vscode", "figma", "linux"].map(p) },
              ]
            : [{ id: uid(), title: "", icons: ["javascript", "typescript", "python", "reactjs", "nodejs", "html", "css", "tailwind", "mysql", "docker", "git", "github", "vscode", "figma"].map(p) }];
        return { title: L.techTitle, align: "center", size: 40, gap: 1, format: "svg", adaptive: true, groups };
      },
      summary: (d) => {
        const n = d.groups.reduce((s, g) => s + g.icons.length, 0);
        return `${n} ${n === 1 ? "ícono" : "íconos"}${d.groups.length > 1 ? ` · ${d.groups.length} grupos` : ""}`;
      },
      md(d, ctx) {
        const out = [heading(d.title, d.align)];
        for (const g of d.groups) {
          if (!g.icons.length) continue;
          if (g.title) out.push(heading(g.title, d.align, 3));
          const tags = g.icons.map((i) => iconTag(i, { size: d.size, format: d.format, adaptive: d.adaptive, embed: ctx.embed }));
          out.push(`<p align="${d.align}">\n  ${gapJoin(tags, d.gap)}\n</p>`);
        }
        return join(out);
      },
      editor(d, ctx) {
        const groups = d.groups.map((g, gi) => {
          const open = () =>
            icons.open({
              mode: "multi",
              selected: g.icons,
              title: g.title ? `Íconos · ${g.title}` : "Íconos de tecnologías",
              onDone: (items) => {
                g.icons.splice(0, g.icons.length, ...items);
                ctx.commit();
                ctx.refresh();
              },
            });
          return h("div", { class: "group-box" },
            h("div", { class: "group-head" },
              h("input", {
                class: "row-input",
                value: g.title,
                placeholder: d.groups.length > 1 ? `Grupo ${gi + 1} (sin título)` : "Subtítulo del grupo (opcional)",
                "aria-label": "Título del grupo",
                oninput: (e) => ((g.title = e.target.value), ctx.commit()),
              }),
              d.groups.length > 1
                ? iconButton("trash", "Eliminar grupo", () => {
                    d.groups.splice(gi, 1);
                    ctx.commit();
                    ctx.refresh();
                  }, "danger")
                : null,
            ),
            iconChips(g.icons, ctx, { onChange: () => ctx.commit() }),
            h("button", { type: "button", class: "btn ghost small", html: `${svg("search")} Buscar íconos`, onclick: open }),
          );
        });

        return [
          titleField(d, ctx),
          ...groups,
          h("button", {
            type: "button",
            class: "link-btn add-group",
            html: `${svg("plus", 12)} Añadir grupo`,
            onclick: () => {
              d.groups.push({ id: uid(), title: "", icons: [] });
              ctx.commit();
              ctx.refresh();
            },
          }),
          subhead("Apariencia"),
          alignField(d, ctx),
          rangeField({ label: "Tamaño", value: d.size, min: 20, max: 72, step: 2, suffix: " px", onInput: (v) => ((d.size = v), ctx.commit()) }),
          segmented({ label: "Separación", value: d.gap, options: [[0, "Compacta"], [1, "Normal"], [2, "Amplia"]], mono: false, onChange: (v) => ((d.gap = v), ctx.commit()) }),
          segmented({ label: "Formato de archivo", value: d.format, options: [["svg", "SVG"], ["png", "PNG"], ["webp", "WEBP"]], onChange: (v) => ((d.format = v), ctx.commit()) }),
          switchField({ label: "Adaptar al tema claro/oscuro de GitHub", checked: d.adaptive, onChange: (v) => ((d.adaptive = v), ctx.commit()) }),
          h("p", { class: "field-hint" }, "Los íconos con variante clara (como GitHub o Next.js) cambian solos según el tema de quien visita tu perfil."),
        ];
      },
    },

    // ------------------------------------------------------------ Estadísticas (README-STATS)
    stats: {
      label: "Estadísticas",
      desc: "Tarjetas SVG de tu proyecto readme/stats",
      create: (lang, ctx, variant) => {
        const L = T[lang];
        return {
          title: L.statsTitle,
          align: "center",
          cards: variant === "full" ? { stats: true, languages: true, streak: true, contributions: true } : { stats: true, languages: true, streak: true, contributions: false },
          layout: "grid",
          theme: DEFAULT_THEME,
          locale: lang === "es" ? "es" : "en",
          hide_border: false,
          hide_title: false,
          hide_icons: false,
          hide_rank: false,
          border_radius: 14,
          langs_count: 6,
          days: 31,
          api: DEFAULT_API,
        };
      },
      summary: (d) => {
        const on = STAT_CARDS.filter(([k]) => d.cards[k]).map(([, l]) => l);
        return on.length ? `${on.join(" · ")} — ${d.theme}` : "Ninguna tarjeta";
      },
      cardUrl(card, d, username) {
        const p = new URLSearchParams({ username: username || "tu-usuario" });
        if (d.theme && d.theme !== DEFAULT_THEME) p.set("theme", d.theme);
        if (d.locale && d.locale !== "en") p.set("locale", d.locale);
        if (d.hide_border) p.set("hide_border", "true");
        if (d.hide_title && card !== "streak") p.set("hide_title", "true");
        if (Number(d.border_radius) !== 14) p.set("border_radius", d.border_radius);
        if (card === "stats") {
          if (d.hide_icons) p.set("show_icons", "false");
          if (d.hide_rank) p.set("hide_rank", "true");
        }
        if (card === "languages" && Number(d.langs_count) !== 6) p.set("langs_count", d.langs_count);
        if (card === "contributions" && Number(d.days) !== 31) p.set("days", d.days);
        const base = (d.api || DEFAULT_API).replace(/\/+$/, "");
        return `${base}/api/card/${card}?${p.toString().replace(/%2C/g, ",")}`;
      },
      md(d, ctx) {
        const user = ctx.username || "tu-usuario";
        const img = (card, width) => {
          const label = STAT_CARDS.find((c) => c[0] === card)[2];
          const url = BLOCKS.stats.cardUrl(card, d, ctx.username).replace(/&/g, "&amp;");
          return `<img src="${url}" alt="${label} de ${esc(user)}"${width ? ` width="${width}"` : ""} />`;
        };
        const selected = STAT_CARDS.map((c) => c[0]).filter((k) => d.cards[k]);
        if (!selected.length) return heading(d.title, d.align);
        const para = (tags) => `<p align="${d.align}">\n  ${tags.join("\n  ")}\n</p>`;
        const rows = [];
        if (d.layout === "grid") {
          const halves = selected.filter((k) => k !== "contributions");
          for (let i = 0; i < halves.length; i += 2) {
            const pair = halves.slice(i, i + 2);
            rows.push(para(pair.map((k) => img(k, pair.length === 2 ? "49%" : null))));
          }
          if (d.cards.contributions) rows.push(para([img("contributions", "100%")]));
        } else {
          for (const k of selected) rows.push(para([img(k, k === "contributions" ? "100%" : null)]));
        }
        return join([heading(d.title, d.align), ...rows]);
      },
      editor(d, ctx) {
        const themeCurrent = h("span", { class: "theme-current" }, d.theme);
        const search = h("input", { type: "search", placeholder: "Buscar entre los temas…", "aria-label": "Buscar tema" });
        const grid = h("div", { class: "theme-grid", role: "listbox", "aria-label": "Temas" }, h("p", { class: "theme-empty" }, "Cargando temas…"));
        let themes = {};

        const normalizeHex = (hex) => {
          hex = String(hex || "").replace("#", "");
          if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
          return /^[0-9a-f]{6}$/i.test(hex) ? `#${hex}` : null;
        };
        const bgOf = (t) => {
          const parts = String(t.bg_color || "").split(",");
          if (parts.length >= 3) {
            const stops = parts.slice(1).map(normalizeHex).filter(Boolean);
            if (stops.length >= 2) return `linear-gradient(${(Number(parts[0]) || 0) + 90}deg, ${stops.join(", ")})`;
          }
          return normalizeHex(t.bg_color) || "#151515";
        };
        const renderThemes = () => {
          const q = search.value.trim().toLowerCase();
          const names = Object.keys(themes).filter((n) => n.toLowerCase().includes(q));
          grid.replaceChildren(
            ...names.map((name) => {
              const t = themes[name];
              const btn = h("button", {
                type: "button",
                class: "theme-swatch" + (name === d.theme ? " active" : ""),
                role: "option",
                "aria-selected": String(name === d.theme),
                title: name,
                html: '<span class="sw-dots"><i></i><i></i><i></i></span>',
                onclick: () => {
                  d.theme = name;
                  themeCurrent.textContent = name;
                  grid.querySelectorAll(".theme-swatch").forEach((s) => {
                    s.classList.toggle("active", s === btn);
                    s.setAttribute("aria-selected", String(s === btn));
                  });
                  ctx.commit();
                },
              });
              btn.style.setProperty("--sw-bg", bgOf(t));
              btn.style.setProperty("--sw-title", normalizeHex(t.title_color) || "#ffffff");
              btn.style.setProperty("--sw-icon", normalizeHex(t.icon_color) || "#79ff97");
              btn.style.setProperty("--sw-text", normalizeHex(t.text_color) || "#9f9f9f");
              btn.append(h("span", { class: "sw-name" }, name.replace(/[_-]/g, " ")));
              return btn;
            }),
          );
          if (!names.length) grid.append(h("p", { class: "theme-empty" }, "Sin resultados"));
        };
        search.addEventListener("input", renderThemes);
        ctx.getThemes(d.api).then((list) => {
          themes = list;
          if (!Object.keys(themes).length) {
            grid.replaceChildren(h("p", { class: "theme-empty" }, "No se pudieron cargar los temas del servidor de tarjetas."));
            return;
          }
          renderThemes();
          const active = grid.querySelector(".active");
          if (active) grid.scrollTop = active.offsetTop - grid.clientHeight / 2 + active.offsetHeight / 2;
        });

        const cardsGroup = h("div", { class: "chip-group" },
          ...STAT_CARDS.map(([key, label]) =>
            chipToggle({ label, checked: d.cards[key], onChange: (v) => ((d.cards[key] = v), ctx.commit(), ctx.refresh()) }),
          ),
        );

        const warnUser = !ctx.username
          ? h("div", { class: "notice warn" }, "Escribe tu usuario de GitHub arriba para que las tarjetas muestren tus datos.")
          : null;

        return [
          warnUser,
          titleField(d, ctx),
          h("div", { class: "text-field" }, h("span", { class: "field-label" }, "Tarjetas"), cardsGroup),
          segmented({ label: "Distribución", value: d.layout, options: [["grid", "Lado a lado"], ["stack", "Apiladas"]], mono: false, onChange: (v) => ((d.layout = v), ctx.commit()) }),
          alignField(d, ctx),
          subhead("Tema", themeCurrent),
          h("div", { class: "search", html: svg("search") }, search),
          grid,
          subhead("Contenido"),
          segmented({ label: "Idioma de las tarjetas", value: d.locale, options: LOCALES, onChange: (v) => ((d.locale = v), ctx.commit()) }),
          h("div", { class: "switches" },
            switchField({ label: "Ocultar borde", checked: d.hide_border, boxed: true, onChange: (v) => ((d.hide_border = v), ctx.commit()) }),
            switchField({ label: "Ocultar título", checked: d.hide_title, boxed: true, onChange: (v) => ((d.hide_title = v), ctx.commit()) }),
            d.cards.stats ? switchField({ label: "Ocultar iconos", checked: d.hide_icons, boxed: true, onChange: (v) => ((d.hide_icons = v), ctx.commit()) }) : null,
            d.cards.stats ? switchField({ label: "Ocultar rango", checked: d.hide_rank, boxed: true, onChange: (v) => ((d.hide_rank = v), ctx.commit()) }) : null,
          ),
          rangeField({ label: "Radio del borde", value: d.border_radius, min: 0, max: 50, onInput: (v) => ((d.border_radius = v), ctx.commit()) }),
          d.cards.languages ? rangeField({ label: "Lenguajes a mostrar", value: d.langs_count, min: 1, max: 10, onInput: (v) => ((d.langs_count = v), ctx.commit()) }) : null,
          d.cards.contributions ? rangeField({ label: "Días de actividad", value: d.days, min: 7, max: 365, onInput: (v) => ((d.days = v), ctx.commit()) }) : null,
          h("details", { class: "advanced" },
            h("summary", null, "Avanzado · servidor de tarjetas"),
            textField({
              label: "URL de la API",
              value: d.api,
              mono: true,
              placeholder: DEFAULT_API,
              hint: h("span", null, "Por defecto usa tu despliegue de ", h("a", { href: STATS_REPO, target: "_blank", rel: "noopener" }, "README-STATS"), ". Cámbiala si lo despliegas en otro dominio."),
              onInput: (v) => ((d.api = v.trim() || DEFAULT_API), ctx.commit()),
              onBlur: () => ctx.refresh(),
            }),
          ),
        ];
      },
    },

    // ------------------------------------------------------------ Redes
    socials: {
      label: "Redes y contacto",
      desc: "Enlaces con íconos a tus perfiles",
      create: (lang, ctx) => {
        const L = T[lang];
        return {
          title: L.socialsTitle,
          align: "center",
          style: "icons",
          size: 32,
          adaptive: true,
          links: ["github", "linkedin", "x", "gmail"].map((s) => social(s, lang, ctx.username)),
        };
      },
      summary: (d) => d.links.map((l) => l.label).join(" · ") || "Sin enlaces",
      md(d, ctx) {
        const links = d.links.filter((l) => l.url.trim());
        if (!links.length) return heading(d.title, d.align);
        let body;
        if (d.style === "labels") {
          const parts = links.map(
            (l) => `<a href="${esc(l.url.trim())}">${iconTag(l.icon, { size: 18, adaptive: d.adaptive, embed: ctx.embed, extra: ' align="center"' })}&nbsp;<b>${esc(l.label)}</b></a>`,
          );
          body = `<p align="${d.align}">\n  ${parts.join("\n  &nbsp;·&nbsp;\n  ")}\n</p>`;
        } else {
          const parts = links.map((l) => `<a href="${esc(l.url.trim())}">${iconTag({ ...l.icon, label: l.label }, { size: d.size, adaptive: d.adaptive, embed: ctx.embed })}</a>`);
          body = `<p align="${d.align}">\n  ${parts.join("\n  &nbsp;\n  ")}\n</p>`;
        }
        return join([heading(d.title, d.align), body]);
      },
      editor(d, ctx) {
        const lang = ctx.lang;
        const rows = d.links.map((link) =>
          listRow(d.links, link, ctx, [
            h("button", {
              type: "button",
              class: "icon-pick",
              title: "Cambiar ícono",
              onclick: () =>
                icons.open({
                  mode: "single",
                  title: `Ícono para ${link.label || "el enlace"}`,
                  onDone: ([item]) => {
                    if (!item) return;
                    link.icon = item;
                    ctx.commit();
                    ctx.refresh();
                  },
                }),
            }, iconThumb(link.icon, 20)),
            h("div", { class: "row-stack" },
              h("input", { class: "row-input", value: link.label, placeholder: "Nombre", "aria-label": "Nombre del enlace", oninput: (e) => ((link.label = e.target.value), ctx.commit()) }),
              (() => {
                const input = h("input", {
                  class: "row-input mono" + (isPlaceholder(link.url) ? " warn" : ""),
                  value: link.url,
                  placeholder: "https://…",
                  "aria-label": "URL",
                  spellcheck: "false",
                  oninput: (e) => {
                    link.url = e.target.value;
                    e.target.classList.toggle("warn", isPlaceholder(link.url));
                    ctx.commit();
                  },
                });
                return input;
              })(),
            ),
          ]),
        );

        const quick = h("div", { class: "platforms" },
          ...PLATFORMS.map(([slug, label]) =>
            h("button", {
              type: "button",
              class: "platform",
              title: `Añadir ${label}`,
              onclick: () => {
                d.links.push(social(slug, lang, ctx.username));
                ctx.commit();
                ctx.refresh();
              },
            }, iconThumb(icons.preset(slug), 18)),
          ),
          h("button", {
            type: "button",
            class: "platform more",
            title: "Elegir cualquier ícono de Dashboard Icons",
            html: svg("search", 14),
            onclick: () =>
              icons.open({
                mode: "single",
                title: "Ícono para el nuevo enlace",
                onDone: ([item]) => {
                  if (!item) return;
                  d.links.push({ id: uid(), icon: item, label: item.label, url: "https://" });
                  ctx.commit();
                  ctx.refresh();
                },
              }),
          }),
        );

        const hasPlaceholders = d.links.some((l) => isPlaceholder(l.url));

        return [
          titleField(d, ctx),
          subhead("Enlaces", h("span", { class: "count" }, String(d.links.length))),
          hasPlaceholders ? h("div", { class: "notice warn" }, "Los enlaces marcados en ámbar todavía tienen un usuario de ejemplo.") : null,
          sortableList(d.links, ctx, rows),
          h("div", { class: "text-field" }, h("span", { class: "field-label" }, "Añadir enlace"), quick),
          subhead("Apariencia"),
          segmented({ label: "Estilo", value: d.style, options: [["icons", "Solo íconos"], ["labels", "Ícono + nombre"]], mono: false, onChange: (v) => ((d.style = v), ctx.commit(), ctx.refresh()) }),
          alignField(d, ctx),
          d.style === "icons" ? rangeField({ label: "Tamaño", value: d.size, min: 20, max: 56, step: 2, suffix: " px", onInput: (v) => ((d.size = v), ctx.commit()) }) : null,
          switchField({ label: "Adaptar al tema claro/oscuro de GitHub", checked: d.adaptive, onChange: (v) => ((d.adaptive = v), ctx.commit()) }),
        ];
      },
    },

    // ------------------------------------------------------------ Proyectos
    projects: {
      label: "Proyectos",
      desc: "Tabla o lista de tus repositorios",
      create: (lang, ctx) => {
        const L = T[lang];
        const user = ctx.username || L.handle;
        return {
          title: L.projectsTitle,
          style: "table",
          heads: [...L.projectHeads],
          items: L.sampleProjects.map(([name, description, tech]) => ({ id: uid(), name, description, tech, url: `https://github.com/${user}/${name}` })),
        };
      },
      summary: (d) => `${d.items.length} ${d.items.length === 1 ? "proyecto" : "proyectos"} · ${d.style === "table" ? "tabla" : "lista"}`,
      md(d) {
        const items = d.items.filter((i) => i.name.trim());
        if (!items.length) return heading(d.title, "left");
        const link = (i) => (i.url.trim() ? `[**${cell(i.name)}**](${i.url.trim()})` : `**${cell(i.name)}**`);
        let body;
        if (d.style === "table") {
          const [a, b, c] = d.heads;
          const showTech = items.some((i) => i.tech.trim());
          const head = showTech ? `| ${a} | ${b} | ${c} |\n| --- | --- | --- |` : `| ${a} | ${b} |\n| --- | --- |`;
          body = head + "\n" + items.map((i) => `| ${link(i)} | ${cell(i.description)} |${showTech ? ` ${cell(i.tech)} |` : ""}`).join("\n");
        } else {
          body = items
            .map((i) => `- ${link(i)}${i.description.trim() ? ` — ${i.description.trim()}` : ""}${i.tech.trim() ? `  \n  <sub>${esc(i.tech.trim())}</sub>` : ""}`)
            .join("\n");
        }
        return join([heading(d.title, "left"), body]);
      },
      editor(d, ctx) {
        const rows = d.items.map((item) =>
          listRow(d.items, item, ctx, [
            h("div", { class: "row-stack" },
              h("input", { class: "row-input strong", value: item.name, placeholder: "Nombre del proyecto", "aria-label": "Nombre", oninput: (e) => ((item.name = e.target.value), ctx.commit()) }),
              h("input", { class: "row-input mono", value: item.url, placeholder: "https://github.com/…", spellcheck: "false", "aria-label": "URL", oninput: (e) => ((item.url = e.target.value), ctx.commit()) }),
              h("input", { class: "row-input", value: item.description, placeholder: "Descripción breve", "aria-label": "Descripción", oninput: (e) => ((item.description = e.target.value), ctx.commit()) }),
              h("input", { class: "row-input", value: item.tech, placeholder: "Tecnologías (opcional)", "aria-label": "Tecnologías", oninput: (e) => ((item.tech = e.target.value), ctx.commit()) }),
            ),
          ]),
        );

        const importBtn = h("button", {
          type: "button",
          class: "btn ghost small",
          html: `${svg("refresh")} Importar mis repos más populares`,
          disabled: !ctx.username,
          title: ctx.username ? "Añade tus 4 repositorios con más estrellas" : "Escribe tu usuario de GitHub primero",
          onclick: async () => {
            importBtn.disabled = true;
            importBtn.classList.add("is-loading");
            try {
              const repos = await ctx.fetchRepos();
              if (!repos.length) return ctx.toast("No se encontraron repositorios públicos propios");
              d.items = repos.slice(0, 4).map((r) => ({ id: uid(), name: r.name, description: r.description || "", tech: r.language || "", url: r.html_url }));
              ctx.commit();
              ctx.refresh();
              ctx.toast(`${d.items.length} repositorios importados ✓`);
            } catch (err) {
              ctx.toast(err.message || "No se pudieron cargar los repositorios");
              importBtn.disabled = false;
              importBtn.classList.remove("is-loading");
            }
          },
        });

        return [
          titleField(d, ctx),
          segmented({ label: "Formato", value: d.style, options: [["table", "Tabla"], ["list", "Lista"]], mono: false, onChange: (v) => ((d.style = v), ctx.commit()) }),
          subhead("Proyectos", h("span", { class: "count" }, String(d.items.length))),
          sortableList(d.items, ctx, rows),
          h("div", { class: "row-buttons" },
            h("button", {
              type: "button",
              class: "btn ghost small",
              html: `${svg("plus")} Añadir proyecto`,
              onclick: () => {
                d.items.push({ id: uid(), name: "", description: "", tech: "", url: "" });
                ctx.commit();
                ctx.refresh();
              },
            }),
            importBtn,
          ),
        ];
      },
    },

    // ------------------------------------------------------------ Markdown libre
    custom: {
      label: "Markdown libre",
      desc: "Cualquier contenido escrito a mano",
      create: (lang, ctx, variant) => ({ text: variant === "footer" ? T[lang].footerText : T[lang].customText }),
      summary: (d) => (d.text || "").split("\n").find((l) => l.trim())?.replace(/^#+\s*/, "").replace(/<[^>]+>/g, "").slice(0, 48) || "Vacío",
      md: (d) => (d.text || "").trim(),
      editor(d, ctx) {
        return [
          textField({
            label: "Contenido",
            value: d.text,
            multiline: true,
            rows: 14,
            mono: true,
            hint: "Markdown de GitHub. También admite HTML básico como <p align=\"center\">, <img>, <details> o <picture>.",
            onInput: (v) => ((d.text = v), ctx.commit()),
          }),
        ];
      },
    },

    // ------------------------------------------------------------ Separador
    divider: {
      label: "Separador",
      desc: "Línea horizontal entre secciones",
      create: () => ({}),
      summary: () => "Línea horizontal",
      md: () => "---",
      editor: () => [h("p", { class: "field-hint" }, "Una línea horizontal (---). No tiene opciones.")],
    },
  };

  // ---------------------------------------------------------------------------
  // Plantillas
  // ---------------------------------------------------------------------------

  const TEMPLATES = [
    {
      id: "complete",
      name: "Completo",
      desc: "Presentación, stack, métricas, proyectos y contacto",
      blocks: [["header"], ["about"], ["tech"], ["stats"], ["projects"], ["socials"]],
    },
    {
      id: "essential",
      name: "Esencial",
      desc: "Lo básico para presentarte bien",
      blocks: [["header"], ["about"], ["tech", "grouped"], ["socials"]],
    },
    {
      id: "metrics",
      name: "Métricas",
      desc: "Tu actividad en GitHub como protagonista",
      blocks: [["header"], ["stats", "full"], ["tech"], ["divider"], ["custom", "footer"]],
    },
    {
      id: "blank",
      name: "En blanco",
      desc: "Empieza desde cero",
      blocks: [["header"]],
    },
  ];

  function createBlock(type, lang, ctx, variant) {
    return { id: uid(), type, hidden: false, data: BLOCKS[type].create(lang, ctx || {}, variant) };
  }

  function fromTemplate(id, lang, ctx) {
    const tpl = TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];
    return tpl.blocks.map(([type, variant]) => createBlock(type, lang, ctx, variant));
  }

  window.RG.blocks = { BLOCKS, TEMPLATES, T, DEFAULT_API, STATS_REPO, uid, esc, createBlock, fromTemplate, isPlaceholder, helpers: { iconTag, iconChips, iconThumb } };
})();
