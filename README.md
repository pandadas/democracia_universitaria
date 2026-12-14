# Geovisor "Democracia Universitaria" · Campus UNAL Bogotá

Visor web estático (HTML + JavaScript + Leaflet). No necesita base de datos, PHP ni servidor de aplicaciones: solo un servidor que entregue archivos.

## 1. Contenido de la carpeta
```
index.html                  Estructura de la página (cabecera, menú, tablero, guía)
css/estilos.css             Estilos, organizados en 8 secciones comentadas
js/config.js                AJUSTES EDITABLES: guía, mapa base, opacidad de las capas base, colores
js/datos.js                 [generado] registros, zonas, convenciones e íconos
js/datos_capas.js           [generado] manzanas de Bogotá y planimetría/límites UNAL
js/mapa.js                  Mapa, zonas, puntos y límite de zoom
js/capas_base.js            Capas base vectoriales y sus controles de opacidad
js/menu.js                  Filtros, menú lateral y selección de zona
js/tablero.js               Tablero de recurrencia (Resumen, Ranking, Matriz)
js/guia.js, utilidades.js, inicio.js
leaflet/                    Leaflet 1.9.4 local (sin depender de CDN)
fonts/                      Ancizar Sans (variable) + licencia OFL
datos/                      GeoJSON reutilizables: registros_publicos (sin id/uuid), zonas_microzonificacion,
                            manzanas_bogota_mapa_base, limites_UNAL_Bogota
LICENSES.md                 Licencias y créditos 
```
Único recurso externo: las teselas del mapa base (OpenStreetMap por defecto). Ver sección 5. Las capas base vectoriales (manzanas y planimetría UNAL) van incluidas y funcionan sin conexión.

## 2. Probar en su computador
No abra `index.html` con doble clic: sin servidor el navegador no envía un Referer válido y OpenStreetMap bloquea el mapa base ("not following the tile usage policy"). Use un servidor local:
```
cd **carpeta con la página web**
cd publicar
python -m http.server 8000      # luego abre http://localhost:8000
```

## 3. Publicar en el servidor de la universidad
1. Entregue la carpeta completa (`publicar.zip`) al webmaster o al área de TI.
2. Que la copie a una ruta pública, por ejemplo `https://SU-DOMINIO/geovisor-democracia/`.
3. Requisitos: HTTPS y que se sirvan los tipos `.html`, `.js`, `.css`, `.png`, `.ttf` y `.geojson`.
4. No cambie los nombres de las carpetas (las rutas son relativas).
5. Compruebe en la consola del navegador (F12) que no hay errores 403/404.

**Encabezados de seguridad recomendados** (si la institución usa CSP). El visor necesita:
`default-src 'self'; img-src 'self' data: https://tile.openstreetmap.org; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; font-src 'self'; connect-src 'self'`
(`unsafe-inline` sigue siendo necesario porque el visor usa manejadores `onclick="…"` y estilos en línea dentro del HTML que genera el tablero.) Si cambia de proveedor de teselas, agregue su dominio en `img-src`. Conviene `Referrer-Policy: strict-origin-when-cross-origin`.

## 4. Incrustarlo en una página institucional (CMS: Drupal, WordPress, etc.)
```html
<iframe src="https://SU-DOMINIO/geovisor-democracia/" title="Geovisor Democracia Universitaria, Campus UNAL Bogotá"
        style="width:100%;height:80vh;border:0" loading="lazy" allowfullscreen></iframe>
<p><a href="https://SU-DOMINIO/geovisor-democracia/">Abrir el geovisor en pantalla completa</a></p>
```
- Si el visor y la página están en dominios distintos, el servidor del visor no debe enviar `X-Frame-Options: DENY`; use `Content-Security-Policy: frame-ancestors 'self' https://SU-DOMINIO-DE-LA-PAGINA`.
- Incluya siempre el enlace de pantalla completa (mejor en móvil y más accesible).

## 5. Mapa base, y el error "not following the tile usage policy"
Ese mensaje lo muestra OpenStreetMap en lugar de las teselas cuando bloquea una petición. Causas habituales:
1. **Abrir `index.html` con doble clic (`file://`)** o verlo en una vista previa/sandbox: el navegador no envía un *Referer* válido. Solución: servirlo por HTTP(S) (`python -m http.server 8000` y abrir `http://localhost:8000`) o publicarlo en un dominio real. El visor, si detecta `file://`, arranca "sin mapa base" y avisa.
2. **Uso intensivo o sitio ya señalado** (muchas visitas, o su dominio/IP fue bloqueado). `tile.openstreetmap.org` es un servicio de voluntarios: exige atribución y Referer, y no permite uso intensivo sin permiso.
3. **Atribución ausente.** Ya se muestra "© Colaboradores de OpenStreetMap"; no la quite.

Alternativas (menú ☰ > Mapa base, o editando `CONFIG` al inicio del script):
- **Sin mapa base:** muestra solo puntos y microzonas. No depende de nadie.
- **CARTO Voyager:** hoy exige una clave gratuita (pensada para uso no comercial: investigación, docencia, ONG; tiene límite de uso justo y exige atribuir a CARTO y OpenStreetMap). Solicítela en carto.com/basemaps/apikey, ponga la clave en `CONFIG.cartoKey` y verifique que su uso institucional cumple los términos vigentes. No publique una clave ajena.
- **Servidor propio** de teselas con datos de OpenStreetMap, o un proveedor con condiciones claras para su volumen de tráfico.
Mantenga siempre la atribución que exija cada proveedor.

## 6. Actualizar los datos
1. En `codigo_fuente/`, reemplace `datos_fuente/Cruce_PtPl.xlsx` (columnas: id, indx, uuid, lat, lon, zona_desarrollo, percepcion, convenciones, macrozona, microzona).
2. `pip install pandas openpyxl` (una sola vez) y `python preparar_datos.py` -> genera `registros_democracia.geojson`.
3. Solo si cambian las capas base: `pip install shapely` y `python preparar_capas_base.py` (simplifica manzanas y límites).
4. `python build_mapa.py` (dentro de `codigo_fuente/`, solo Python 3) -> regenera la carpeta `publicar/`.
5. Suba de nuevo la carpeta `publicar/`.
Notas: la macrozona de cada microzona la define el Excel (manda sobre el atributo del polígono). Si hay microzonas en los datos sin polígono (p. ej. "Zona circundante a la U"), el visor las cuenta y permite filtrarlas, pero no las dibuja. El script avisa de estas diferencias al ejecutarse.

## 6b. Personalizar título, guía y límites
- **Título:** `<title>` y la cabecera (`<h1>` + `<p>`) en `plantilla/index.html`; estilos en `css/estilos.css` (sección 2).
- **Guía de navegación:** el botón abre una guía rápida incluida. Para enlazar una guía completa (PDF o página), ponga la URL en `CONFIG.guiaUrl` (`plantilla/js/config.js`): aparece un botón "Abrir la guía completa".
- **Límite de zoom/desplazamiento:** función `lockZoom()` en `plantilla/js/mapa.js` (margen de 40 % alrededor de los datos). Cambie `pad(.4)` para dar más o menos espacio.

## 6c. Capas base (manzanas de Bogotá y planimetría UNAL)
- Ya están integradas y se dibujan **debajo** de zonas y puntos, muy tenues, también con "Sin mapa base". Cada una tiene casilla y control de opacidad en ☰ Menú > Capas base.
- Apariencia inicial (color, grosor, opacidad): `CONFIG.capas` en `plantilla/js/config.js`.
- Originales en `codigo_fuente/datos_fuente/*.geojsonl`; `preparar_capas_base.py` los aligera (manzanas recortadas al área del visor; planimetría sin líneas diminutas y simplificada).
- Para **agregar otra capa** (edificios, vías, senderos…): conviértala a GeoJSON EPSG:4326, simplifíquela y sume una entrada en `CONFIG.capas`, otra clave en `CAPAS` (build_mapa.py) y un "pane" en `js/mapa.js`. Verifique autoría y licencia.
- Para **Power BI u otros productos**: los GeoJSON de `datos/` pueden reutilizarse (el Shape Map de Power BI lee GeoJSON/TopoJSON).

## 7. Lista de verificación antes de publicar
- [ ] Datos personales: la coordenada y el campo "zona" de un formulario con GPS pueden permitir ubicar a una persona si se cruzan con otra información. Confirmar con el equipo responsable y con la oficina/oficial de protección de datos si se requiere autorización, anonimización o agregación (por ejemplo, reducir la precisión de las coordenadas).
- [ ] Se retiraron `id`, `indx` y `uuid` de los datos públicos (ya hecho en `datos/`).
- [ ] Autorización del equipo/dirección del proyecto para publicar los resultados.
- [ ] Autoría y licencia de los **íconos SVG** y de la **capa de microzonificación** (ver `LICENSES.md`).
- [ ] Licencia elegida para los datos publicados (p. ej. CC BY 4.0 u otra que defina la universidad).
- [ ] Texto de presentación: fecha de corte, metodología, límites del dato (GPS de celular, precisión de metros, no es un censo).
- [ ] Accesibilidad: el visor es principalmente visual; ofrecer una alternativa (tabla CSV del tablero, informe).
- [ ] Sin cookies ni analítica en el visor; si la web institucional agrega analítica, revisar su política.
- [ ] Probado en Chrome, Firefox, Safari y en móvil.
