# AireCali

Prototipo de aplicación web para monitorear el material particulado fino (PM2.5) y el Índice de Calidad del Aire (ICA) por comuna en Santiago de Cali.

Es una propuesta académica hipotética del curso **Ecología y Medio Ambiente** (Ingeniería Informática, semestre VIII). Funciona en el navegador de escritorio y en el celular, y se puede instalar como app (PWA) para usarla sin conexión.

> **Todos los valores de concentración, estados de sensores, alertas y reportes son simulados.** No representan mediciones reales de ninguna estación.

**Demo:** https://jmfrancousistemas-hue.github.io/airecali/ (disponible después de activar GitHub Pages, ver abajo).

## Qué hace

| Vista | Contenido |
| --- | --- |
| **App ciudadana** (`#app`) | ICA de tu comuna con recomendaciones para población general o sensible; mapa esquemático de las 22 comunas; control de hora simulada; escenario de incendio en la ladera oeste; detalle por comuna con serie de 24 horas y calidad del dato; alertas; reporte ciudadano de quemas, incendios y obras |
| **Panel DAGMA** (`#panel`) | Representatividad de los datos (regla del 75 %), estaciones de referencia y 66 nodos de sensores con filtro por estado, alertas por validar, verificación de reportes ciudadanos, bitácora de episodios y exportación simulada en formato SISAIRE |
| **Datos y método** (`#datos`) | Qué es real y qué es simulado, puntos de corte del ICA y fuentes |

El ICA se calcula con los puntos de corte y la fórmula de la **Resolución 2254 de 2017** del Ministerio de Ambiente, aplicados al promedio móvil de 3 horas como valor preliminar.

## Características técnicas

- HTML, CSS y JavaScript sin dependencias ni proceso de compilación.
- **Responsive.** En escritorio se muestra el teléfono simulado junto a una guía. En el celular, la app ocupa toda la pantalla.
- **PWA.** Incluye manifiesto, íconos y un service worker que guarda la app en caché para que funcione sin conexión.
- **Persistencia local.** Tu comuna, perfil, comunas seguidas y reportes se guardan en `localStorage`, solo en tu navegador.
- **Accesibilidad.** Los colores van siempre con número y texto; el mapa se puede usar con teclado; los controles miden al menos 44 px y el foco es visible.

## Estructura

```
airecali/
├── index.html              # Estructura de las tres vistas
├── css/styles.css          # Estilos y diseño responsive
├── js/app.js               # Simulación, cálculo del ICA, app y panel
├── manifest.webmanifest    # Configuración para instalar la app
├── sw.js                   # Service worker (modo sin conexión)
├── icons/                  # Íconos de la app
└── .nojekyll               # Indica a GitHub Pages que publique los archivos tal cual
```

## Subir al repositorio

Desde la carpeta del proyecto:

```bash
git init
git add .
git commit -m "AireCali: prototipo de aplicación web"
git branch -M main
git remote add origin https://github.com/jmfrancousistemas-hue/airecali.git
git push -u origin main
```

Si el repositorio ya tiene archivos (por ejemplo, un README creado en GitHub), ejecuta antes del `push`:

```bash
git pull origin main --allow-unrelated-histories
```

También puedes subirlos desde la web: en el repositorio, **Add file → Upload files**, arrastra todo el contenido de la carpeta (incluida la carpeta `icons`) y confirma.

## Publicar con GitHub Pages

1. En el repositorio, ve a **Settings → Pages**.
2. En **Source**, elige **Deploy from a branch**.
3. Selecciona la rama `main` y la carpeta `/ (root)`, y guarda.
4. Después de uno o dos minutos, la app queda en `https://jmfrancousistemas-hue.github.io/airecali/`.

Para instalarla en el celular, abre ese enlace. En Android (Chrome), toca **Instalar app** o el menú ⋮ → **Instalar aplicación**. En iPhone (Safari), toca **Compartir → Agregar a pantalla de inicio**.

## Probar en tu computador

El service worker necesita un servidor; si abres `index.html` con doble clic, la app funciona, pero sin modo sin conexión.

```bash
python3 -m http.server 8000
# abre http://localhost:8000
```

## Actualizar la app

Cuando cambies archivos, sube el valor de `VERSION` en `sw.js` (por ejemplo, `airecali-v2`). Así los navegadores que ya la tienen instalada descargan la versión nueva.

## Supuestos de la simulación

Cada comuna tiene un nivel de fondo de 7 a 12 µg/m³ y un factor de tráfico. El perfil horario suma un pico matutino centrado a las 7:30 a. m., consistente con el pico de 6:30 a 8:30 a. m. reportado para Cali, y uno vespertino a las 6:30 p. m. El escenario de incendio suma hasta 45 µg/m³ en las comunas de ladera según su cercanía a los cerros. El mapa es esquemático, no a escala.

Los nombres de las estaciones de referencia (Transitoria EDB-Navarro, Base Aérea, Univalle y Compartir) son los del Sistema de Vigilancia de Calidad del Aire de Cali. Su comuna es aproximada y sus valores en la app son simulados.

## Fuentes

- Ministerio de Ambiente y Desarrollo Sostenible. (2017). *Resolución 2254 de 2017*.
- IDEAM. (2025). *Hoja metodológica: Índice de calidad del aire (ICA)*.
- DAGMA. (s. f.). *Sistema de Vigilancia de Calidad del Aire de Cali*.
- Corporación Autónoma Regional del Valle del Cauca. (2026). *Informe de calidad del aire año 2025*.
- Alcaldía de Santiago de Cali. (2026). *Prototipo GeoSmart Cali*.

## Autores

[Integrantes del grupo] · Ingeniería Informática · INTEC · 2026
