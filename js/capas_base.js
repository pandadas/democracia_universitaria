/* ============================================================================
   capas_base.js — Capas base vectoriales: manzanas de Bogotá y planimetría/límites de la UNAL
   Datos: CAPAS.manzanas y CAPAS.limites (GeoJSON simplificado, generado en js/datos_capas.js).
   Estilo y opacidad inicial: CONFIG.capas (config.js). Son capas de contexto: no reciben clics.
   ========================================================================== */

const capasBase = {}; // referencias a las capas de Leaflet, por clave ("manzanas", "limites")

// Estilo de una capa para una opacidad dada (0 a 1). El relleno es una fracción de la opacidad de la línea.
function estiloCapaBase(cfg, opacidad) {
  return {
    color: cfg.color,
    weight: cfg.grosor,
    opacity: opacidad,
    fill: cfg.relleno,
    fillColor: cfg.color,
    fillOpacity: opacidad * cfg.factorRelleno,
  };
}

// Crea la capa en su "pane" (nivel de apilado definido en mapa.js) y construye su fila en el menú
function crearCapaBase(clave) {
  const cfg = CONFIG.capas[clave];
  const capa = L.geoJSON(CAPAS[clave], {
    pane: cfg.pane,
    interactive: false, // no bloquea los clics sobre zonas y puntos
    style: () => estiloCapaBase(cfg, cfg.opacidad),
  });
  capasBase[clave] = capa;
  if (cfg.visible) capa.addTo(map);

  // Fila del menú: casilla (mostrar/ocultar) + deslizador de opacidad
  const fila = document.createElement("label");
  fila.className = "capa-fila";
  fila.innerHTML =
    '<input type="checkbox"' + (cfg.visible ? " checked" : "") + ">" +
    "<span>" + esc(cfg.nombre) + "</span>" +
    '<input type="range" min="0" max="100" value="' + Math.round(cfg.opacidad * 100) + '">' +
    "<small>Opacidad: " + Math.round(cfg.opacidad * 100) + " %</small>";
  const [chk, , rango, etiqueta] = fila.children;

  chk.onchange = () => (chk.checked ? capa.addTo(map) : map.removeLayer(capa));
  rango.oninput = () => {
    const op = rango.value / 100;
    capa.setStyle(estiloCapaBase(cfg, op));
    etiqueta.textContent = "Opacidad: " + rango.value + " %";
  };
  document.getElementById("capasBase").appendChild(fila);
}

Object.keys(CONFIG.capas).forEach(crearCapaBase);
