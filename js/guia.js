/* ============================================================================
   guia.js — Ventana "Guía de navegación"
   Se abre con el botón de la cabecera. Si CONFIG.guiaUrl tiene valor, añade el botón de la guía completa.
   ========================================================================== */

// Abre la ventana de la guía (y el enlace a la guía completa si está configurado)
function openGuia() {
  const l = document.getElementById("guiaLink");
  l.innerHTML = CONFIG.guiaUrl
    ? '<a class="big" href="' +
      esc(CONFIG.guiaUrl) +
      '" target="_blank" rel="noopener">Abrir la guía completa ↗</a>'
    : "";
  document.getElementById("guia").style.display = "flex";
}
// Cierra la ventana de la guía
function closeGuia() {
  document.getElementById("guia").style.display = "none";
}
