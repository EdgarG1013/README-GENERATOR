<h1 align="center">readme/generator</h1>

<p align="center">
  Genera, edita y personaliza el README de tu perfil de GitHub desde un estudio visual,<br/>
  y descárgalo como una carpeta lista para subir a tu repositorio.
</p>

<p align="center">
  <img alt="Sin dependencias" src="https://img.shields.io/badge/build-sin%20dependencias-b6f36a?style=flat-square&labelColor=11141a">
  <img alt="Tarjetas" src="https://img.shields.io/badge/tarjetas-readme%2Fstats-b6f36a?style=flat-square&labelColor=11141a">
  <img alt="Íconos" src="https://img.shields.io/badge/%C3%ADconos-Dashboard%20Icons-b6f36a?style=flat-square&labelColor=11141a">
  <a href="./LICENSE"><img alt="Licencia MIT" src="https://img.shields.io/badge/licencia-MIT-b6f36a?style=flat-square&labelColor=11141a"></a>
</p>

---

## Características

| | |
| --- | --- |
| **Editor por secciones** | Encabezado, Sobre mí, Tecnologías, Estadísticas, Proyectos, Redes, Markdown libre y Separador. Reordénalas arrastrando, ocúltalas o duplícalas. |
| **Sección «Bloques»** | Un editor por líneas al estilo de ClickUp o Notion: títulos, texto, listas con sublistas, tareas, citas, avisos de GitHub, código, desplegables, imágenes, íconos, insignias y separadores. Pulsa `/` para insertar, arrastra ⋮⋮ para mover una línea o usa atajos de Markdown (`#`, `-`, `1.`, `>`, ` ``` `). |
| **Editor flotante** | Un panel amplio que se abre desde ✏️ o al hacer clic en la vista previa, sin taparla. Se puede ampliar para textos largos y se cierra con `Esc`. En móvil es una hoja inferior. |
| **Vista previa fiel a GitHub** | Renderizado en vivo dentro de un marco de GitHub, con tema claro y oscuro. Haz clic en cualquier parte para editarla. |
| **Tarjetas de [readme/stats](https://github.com/EdgarG1013/README-STATS)** | Stats, lenguajes, racha y actividad con más de 100 temas, 6 idiomas y todas las opciones de la API. |
| **3.600+ íconos** | Buscador de [Dashboard Icons](https://dashboardicons.com/) por nombre, alias o categoría. Los íconos con variante clara se adaptan solos al tema de GitHub con `<picture>`. |
| **Plantillas** | Completo, Esencial, Métricas o En blanco, con textos de ejemplo en español o inglés. |
| **Tu perfil en un clic** | Carga nombre, bio, sitio web y X desde tu perfil público, e importa tus repos más populares. |
| **Descarga en .zip** | `README.md` + `assets/icons/` con los íconos guardados localmente, para que tu README no dependa de ningún CDN. |
| **Sin perder nada** | Autoguardado en el navegador, deshacer (`Ctrl + Z`) y exportar/importar la configuración en JSON. |

---

## Uso

1. Escribe tu usuario de GitHub y pulsa **Cargar perfil**.
2. Elige una **plantilla** y edita cada **sección** con ✏️ o haciendo clic sobre ella en la vista previa.
3. Añade íconos con **Buscar íconos** y personaliza las tarjetas de estadísticas.
4. Pulsa **Descargar carpeta (.zip)**.
5. Crea un repositorio público con el mismo nombre que tu usuario (`usuario/usuario`), descomprime el .zip y sube su contenido con **Add file → Upload files**.

```text
tu-usuario/
├── README.md
└── assets/
    └── icons/
        ├── javascript.svg
        ├── javascript-light.svg
        └── …
```

> Las tarjetas de estadísticas se cargan desde la API de readme/stats, así que se actualizan solas. Si desactivas **Guardar los íconos dentro de la carpeta**, los íconos se enlazan al CDN de jsDelivr.

---

## Ejecutar en local

Es un sitio estático, sin build ni dependencias. Puedes abrir `index.html` directamente o servirlo:

```bash
npx serve .
# o
python -m http.server 5173
```

Para publicarlo, sube la carpeta a **Vercel**, **Netlify** o **GitHub Pages** tal cual.

---

## Cómo funciona

- **Markdown compatible con GitHub:** solo se genera HTML que GitHub permite en un README (`align`, `img`, `picture`, `a`, `table`…), nunca estilos en línea.
- **Íconos:** el catálogo se lee de `metadata.json` y `tree.json` del repo [homarr-labs/dashboard-icons](https://github.com/homarr-labs/dashboard-icons) y los archivos se sirven desde `cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/<formato>/<nombre>.<formato>`.
- **Tarjetas:** cada URL apunta a `/api/card/<tarjeta>` de tu despliegue de readme/stats (configurable en *Avanzado*).
- **Vista previa:** [marked](https://github.com/markedjs/marked) + [DOMPurify](https://github.com/cure53/DOMPurify), cargados con SRI. Cada sección se renderiza por separado, así que solo se actualiza lo que cambia.
- **ZIP:** generado en el navegador con un escritor ZIP propio (`js/zip.js`).

## Estructura del proyecto

```text
index.html        Estructura de la interfaz
css/style.css     Sistema visual (heredado de readme/stats)
js/ui.js          Helpers de interfaz: campos, listas ordenables, íconos
js/icons.js       Catálogo de Dashboard Icons y selector
js/blocks.js      Tipos de sección, generación de Markdown y plantillas
js/doc.js         Sección «Bloques»: editor por líneas
js/app.js         Estado, vista previa, perfil de GitHub y exportación
js/zip.js         Escritor ZIP sin dependencias
```

---

## Licencia

[MIT](./LICENSE). Tarjetas por [readme/stats](https://github.com/EdgarG1013/README-STATS) · Íconos por [Dashboard Icons](https://dashboardicons.com/).
