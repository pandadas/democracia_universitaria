/* ============================================================================
   config.js — Ajustes editables
   Cambie aquí textos, enlaces, mapa base y apariencia de las capas base sin tocar el resto del código.
   ========================================================================== */

const CONFIG = {
  // Enlace a la guía completa (PDF o página web). Vacío = solo se muestra la guía rápida incluida.
  guiaUrl: "",

  // Mapa base (teselas XYZ). OpenStreetMap es gratuito pero tiene política de uso:
  // para sitios con mucho tráfico, cambie estos valores por un proveedor propio o con acuerdo (ver README).
  tiles: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  maxZoom: 19,
  attr: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">Colaboradores de OpenStreetMap</a> · Datos: Sistematización Democracia Universitaria, UNAL Bogotá',

  // Clave gratuita de CARTO (opcional, ver README). Vacío = la opción CARTO no aparece.
  cartoKey: "",

  // Capas base vectoriales (se dibujan siempre, incluso sin mapa base).
  //   opacidad: transparencia inicial de la línea (0 a 1); el relleno usa opacidad × factorRelleno.
  //   Valores bajos = capa discreta, por debajo de zonas y puntos.
  capas: {
    manzanas: { nombre: "Manzanas de Bogotá", pane: "manzanas", color: "#6b7280", grosor: 0.6, opacidad: 0.25, relleno: true, factorRelleno: 0.25, visible: true },
    limites: { nombre: "Planimetría y límites UNAL", pane: "limites", color: "#374151", grosor: 0.7, opacidad: 0.4, relleno: false, factorRelleno: 0, visible: true },
  },
};

// Colores de los puntos: 1 = percepción positiva (verde), 0 = conflictiva (azul).
// Si los cambia, cambie también --pos y --con en css/estilos.css.
const COL = { 1: "#2E9E5B", 0: "#2B6CB0" };

// Paleta de las macrozonas (se asigna por orden alfabético de macrozona).
const PAL = ["#e6550d", "#8c564b", "#9467bd", "#d62728", "#bcbd22", "#17becf", "#e377c2",
             "#7f7f7f", "#ff7f0e", "#843c39", "#637939", "#7b4173", "#b5973e", "#999999"];
