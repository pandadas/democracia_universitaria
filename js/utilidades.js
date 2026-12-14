/* ============================================================================
   utilidades.js — Funciones auxiliares
   esc(): escapa texto antes de ponerlo en innerHTML.  fmt(): porcentaje con coma decimal.
   ========================================================================== */

const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );

const fmt = (x, total) => (total ? ((100 * x) / total).toFixed(1).replace(".", ",") + "%" : "—");
