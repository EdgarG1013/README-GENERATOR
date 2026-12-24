<h1 align="center">readme/generator</h1>

<p align="center">
  Genera, edita y personaliza el README de tu perfil de GitHub desde un estudio visual,<br/>
  y descárgalo como una carpeta lista para subir a tu repositorio.
</p>

<p align="center">
  <a href="https://readme-generator-one-rho.vercel.app/"><img alt="Demo" src="https://img.shields.io/badge/demo-en%20vivo-b6f36a?style=flat-square&labelColor=11141a"></a>
  <img alt="Sin dependencias" src="https://img.shields.io/badge/build-sin%20dependencias-b6f36a?style=flat-square&labelColor=11141a">
  <a href="https://github.com/EdgarG1013/README-STATS"><img alt="Tarjetas" src="https://img.shields.io/badge/tarjetas-readme%2Fstats-b6f36a?style=flat-square&labelColor=11141a"></a>
  <a href="https://dashboardicons.com/"><img alt="Íconos" src="https://img.shields.io/badge/%C3%ADconos-Dashboard%20Icons-b6f36a?style=flat-square&labelColor=11141a"></a>
  <a href="./LICENSE"><img alt="Licencia MIT" src="https://img.shields.io/badge/licencia-MIT-b6f36a?style=flat-square&labelColor=11141a"></a>
</p>

<p align="center">
  <a href="https://readme-generator-one-rho.vercel.app/">
    <img src="./docs/demo.gif" alt="Demo del generador: cargar el perfil, elegir plantilla, editar una sección, buscar íconos, insertar bloques con / y descargar la carpeta" width="860" />
  </a>
</p>

<p align="center">
  <a href="https://readme-generator-one-rho.vercel.app/"><b>Abrir el generador →</b></a>
</p>

---

## Contenido

- [Características](#características)
- [Cómo se usa](#cómo-se-usa)
- [Secciones](#secciones)
- [Editor de bloques](#editor-de-bloques)
- [Plantillas](#plantillas)
- [Lo que descargas](#lo-que-descargas)
- [Atajos de teclado](#atajos-de-teclado)
- [Instalación local](#instalación-local)
- [Despliegue](#despliegue)
- [Privacidad y compatibilidad](#privacidad-y-compatibilidad)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Solución de problemas](#solución-de-problemas)

---

## Características

| | |
| --- | --- |
| **Estudio visual** | Vista previa en vivo dentro de un marco de GitHub, con tema oscuro y claro. Haz clic en cualquier parte del README para editarla. |
| **9 tipos de sección** | Encabezado, Sobre mí, Tecnologías, Estadísticas, Redes, Proyectos, Markdown libre, Bloques y Separador. Reordénalas arrastrando, ocúltalas, duplícalas o conviértelas en Markdown editable. |
| **Editor de bloques** | Escribe línea a línea como en ClickUp o Notion: pulsa `/` para insertar títulos, listas, avisos, código, imágenes, íconos o insignias, y arrastra ⋮⋮ para mover cualquier línea. |
| **Tarjetas de [readme/stats](https://github.com/EdgarG1013/README-STATS)** | Stats, lenguajes, racha y actividad con más de 100 temas, 6 idiomas y todas las opciones de la API. |
| **3.600+ íconos** | Buscador de [Dashboard Icons](https://dashboardicons.com/) por nombre, alias o categoría. Los íconos con variante clara se adaptan solos al tema de GitHub. |
| **Tu perfil en un clic** | Rellena nombre, bio, sitio web y X desde tu perfil público, e importa tus repositorios más populares. |
| **Descarga en .zip** | `README.md` + `assets/icons/` con los íconos guardados localmente, para que tu README no dependa de ningún CDN. |
| **Sin perder nada** | Autoguardado en el navegador, deshacer (`Ctrl + Z`) y exportar/importar la configuración en JSON. |

---

## Cómo se usa

1. **Escribe tu usuario** de GitHub y pulsa **Cargar perfil**: el saludo, la bio y tus redes se rellenan solos.
2. **Elige una plantilla** (Completo, Esencial, Métricas o En blanco) y el idioma de los textos de ejemplo.
3. **Edita cada sección** con ✏️ en la lista o haciendo clic sobre ella en la vista previa. El editor se abre en un panel amplio y los cambios se ven al instante.
4. **Añade lo que quieras** con **Añadir sección**: íconos, tarjetas de estadísticas, proyectos o un bloque libre.
5. **Pulsa Descargar carpeta (.zip)** y súbela a tu repositorio de perfil (ver [Lo que descargas](#lo-que-descargas)).

Todo se guarda en tu navegador, así que puedes cerrar la pestaña y seguir más tarde.

---

## Secciones

| Sección | Qué genera | Opciones |
| --- | --- | --- |
| **Encabezado** | Saludo, subtítulo y banner opcional | Alineación, URL del banner |
| **Sobre mí** | Presentación y una lista de datos rápidos con emoji | Título, texto con Markdown, datos ordenables |
| **Tecnologías** | Filas de íconos de tu stack | Grupos con subtítulo, alineación, tamaño, separación, formato (SVG, PNG o WebP), adaptación al tema |
| **Estadísticas** | Tarjetas de readme/stats | Tarjetas visibles, lado a lado o apiladas, tema, idioma, borde, título, iconos, rango, radio, nº de lenguajes, días de actividad, URL de la API |
| **Redes y contacto** | Enlaces con íconos | Plataformas rápidas (GitHub, LinkedIn, X, YouTube, Discord, correo…), solo íconos o ícono + nombre, tamaño |
| **Proyectos** | Tabla o lista de repositorios | Importar tus repos más populares, formato tabla o lista |
| **Markdown libre** | Lo que escribas a mano | Markdown de GitHub y HTML compatible |
| **Bloques** | Contenido construido línea a línea | Ver [Editor de bloques](#editor-de-bloques) |
| **Separador** | Una línea horizontal (`---`) | — |

Cualquier sección (salvo el separador) se puede **convertir en Markdown editable** desde la barra del editor. Mientras no cambies el Markdown, un botón te deja **volver al editor visual** sin perder nada.

---

## Editor de bloques

La sección **Bloques** es un documento en blanco donde cada línea es un elemento.

| Elemento | Resultado en el README |
| --- | --- |
| Texto · Título 1, 2 y 3 | Párrafos y encabezados, alineables a la izquierda o al centro |
| Lista · Lista numerada · Tareas | Listas con sublistas (`Tab`) y casillas `- [x]` |
| Cita · Aviso | `>` y las alertas de GitHub `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` y `[!CAUTION]` |
| Código · Desplegable | Bloques con lenguaje y `<details>` con título |
| Imagen · Íconos · Insignia | `<img>` con ancho y enlace, filas de Dashboard Icons e insignias de shields.io |
| Separador | `---` |

- **Insertar:** escribe `/` en una línea vacía y filtra (`/ima`, `/titulo`…), o usa el **+** junto a cada línea.
- **Mover:** arrastra el asa **⋮⋮** o usa `Alt + ↑ / ↓`. Un clic en el asa abre el menú para convertir, alinear, duplicar o eliminar la línea.
- **Atajos de Markdown:** `# `, `## `, `### `, `- `, `1. `, `[] `, `> `, ` ``` ` y `---` convierten la línea al escribirlos.

Las listas consecutivas se unen en una sola, las insignias seguidas comparten línea y las líneas centradas contiguas se agrupan en un `<div align="center">`.

---

## Plantillas

| Plantilla | Secciones |
| --- | --- |
| **Completo** | Encabezado, Sobre mí, Tecnologías, Estadísticas, Proyectos y Redes |
| **Esencial** | Encabezado, Sobre mí, Tecnologías agrupadas y Redes |
| **Métricas** | Encabezado, todas las tarjetas de estadísticas, Tecnologías, Separador y pie |
| **En blanco** | Solo el encabezado, para empezar desde cero |

Los textos de ejemplo están en **español** o **inglés**; se cambian con el selector ES / EN del panel de plantillas.

---

## Lo que descargas

```text
tu-usuario/
├── README.md
└── assets/
    └── icons/
        ├── javascript.svg
        ├── javascript-light.svg
        └── …
```

Para publicarlo en tu perfil:

1. Crea un repositorio **público** con el mismo nombre que tu usuario (`tu-usuario/tu-usuario`).
2. Descomprime el `.zip` y sube su contenido con **Add file → Upload files**.
3. Abre `github.com/tu-usuario`: el README aparece en tu perfil.

> Las tarjetas de estadísticas se cargan desde la API de readme/stats, así que se actualizan solas. Si desactivas **Guardar los íconos dentro de la carpeta**, los íconos se enlazan al CDN de jsDelivr y la descarga solo incluye el `README.md`.

También puedes **copiar el Markdown**, descargar **solo el README.md** o **guardar la configuración** en JSON para cargarla en otro navegador.

---

## Atajos de teclado

| Atajo | Acción |
| --- | --- |
| `Ctrl + Z` | Deshacer el último cambio de estructura (fuera de los campos de texto) |
| `Esc` | Cerrar el editor o el selector de íconos |
| `Ctrl + clic` | Abrir un enlace de la vista previa |
| `/` | Menú para insertar un elemento (editor de bloques) |
| `Enter` · `Shift + Enter` | Nueva línea · salto dentro de la misma línea |
| `Tab` · `Shift + Tab` | Sangrar o desangrar una lista |
| `Alt + ↑ / ↓` | Mover la línea |
| `Ctrl + D` | Duplicar la línea |
| `Ctrl + B` · `Ctrl + I` · `Ctrl + K` | Negrita, cursiva y enlace |

---

## Instalación local

Es un sitio estático, sin build ni dependencias. Puedes abrir `index.html` directamente en el navegador o servirlo:

```bash
git clone https://github.com/EdgarG1013/README-GENERATOR.git
cd README-GENERATOR
npx serve .
# o
python -m http.server 5173
```

---

## Despliegue

Sube la carpeta tal cual a **Vercel**, **Netlify** o **GitHub Pages**: no hay variables de entorno ni paso de compilación. La versión pública vive en **[readme-generator-one-rho.vercel.app](https://readme-generator-one-rho.vercel.app/)**.

Si despliegas tu propia instancia de [readme/stats](https://github.com/EdgarG1013/README-STATS), cambia la URL de la API en **Estadísticas → Avanzado**.

---

## Privacidad y compatibilidad

- **Sin servidor propio:** todo ocurre en tu navegador. La configuración se guarda en `localStorage` y el `.zip` se genera en local.
- **Solo datos públicos:** el perfil y los repositorios se leen de la API pública de GitHub, sin token ni inicio de sesión.
- **HTML que GitHub acepta:** solo se generan etiquetas y atributos permitidos en un README (`align`, `img`, `picture`, `a`, `details`, `table`…), nunca estilos en línea.
- **Vista previa fiel:** [marked](https://github.com/markedjs/marked) + [DOMPurify](https://github.com/cure53/DOMPurify), cargados con SRI. Cada sección se renderiza por separado, así que solo se actualiza lo que cambia.
- **Íconos:** el catálogo se lee del repo [homarr-labs/dashboard-icons](https://github.com/homarr-labs/dashboard-icons) y los archivos se sirven desde `cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/`.

---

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
docs/demo.gif     GIF de la demo
```

---

## Solución de problemas

| Problema | Solución |
| --- | --- |
| Las tarjetas no aparecen en la vista previa | Escribe tu usuario de GitHub arriba: sin usuario la API no puede generarlas. |
| «Límite de la API de GitHub alcanzado» | La API pública permite 60 peticiones por hora; espera unos minutos y vuelve a cargar el perfil. |
| Un ícono no se ve en GitHub | Comprueba que subiste la carpeta `assets/` junto al `README.md`, o desactiva **Guardar los íconos dentro de la carpeta**. |
| La tarjeta no se actualiza en GitHub | GitHub cachea las imágenes; espera unos minutos. |
| Quiero empezar de cero | **Exportar → Empezar de nuevo**, o elige otra plantilla (se puede deshacer). |

---

## Licencia

[MIT](./LICENSE). Tarjetas por [readme/stats](https://github.com/EdgarG1013/README-STATS) · Íconos por [Dashboard Icons](https://dashboardicons.com/) · Vista previa con [marked](https://github.com/markedjs/marked) y [DOMPurify](https://github.com/cure53/DOMPurify).
