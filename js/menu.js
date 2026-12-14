/* ============================================================================
   menu.js — Filtros, menú lateral y selección de zona
   Estado: on[] (convenciones activas), zsel (macrozona), msel (microzona). Toda acción cambia el estado y llama a applySel()/refresh().
   ========================================================================== */

// ¿Debe verse este punto? = convención activa Y macrozona elegida Y microzona elegida
function vis(m) {
  return on[m._p[2]] && (zsel < 0 || m._p[5] === zsel) && (!msel || m._p[6] === msel);
}
// Muestra u oculta los puntos según los filtros y actualiza el contador
function refresh() {
  let n = 0;
  mk.forEach((m) => {
    const g = groups[m._p[2]],
      v = vis(m);
    if (v) {
      g.addLayer(m);
      n++;
    } else g.removeLayer(m);
  });
  document.getElementById("cnt").textContent = n;
}
// --- panel ---
// Lista de convenciones del menú (una fila por convención, con ícono y conteo)
const cbs = [],
  rowEl = [];
D.cats.forEach((c, i) => {
  const r = document.createElement("label");
  r.className = "row";
  r.innerHTML =
    '<input type="checkbox" checked><img src="' +
    c.icon +
    '"><span>' +
    c.n +
    '</span><span class="n">' +
    c.t +
    "</span>";
  rowEl.push(r);
  const cb = r.querySelector("input");
  cb.onchange = () => {
    on[i] = cb.checked;
    refresh();
  };
  cbs.push(cb);
  document.getElementById(c.pos ? "listP" : "listC").appendChild(r);
});
// Muestra u oculta el menú lateral
function togglePanel() {
  const p = document.getElementById("panel");
  p.style.display = p.style.display === "none" ? "block" : "none";
}
if (innerWidth < 700) document.getElementById("panel").style.display = "none";
// Actualiza los números de cada convención con los de la zona elegida
function updCounts() {
  const a = scopeAgg();
  D.cats.forEach((c, i) => {
    rowEl[i].querySelector(".n").textContent = a.c[i];
    rowEl[i].style.opacity = a.c[i] ? 1 : 0.4;
  });
  document.getElementById("nP").textContent =
    "(" + D.cats.reduce((t, c, i) => t + (c.pos ? a.c[i] : 0), 0) + ")";
  document.getElementById("nC").textContent =
    "(" + D.cats.reduce((t, c, i) => t + (c.pos ? 0 : a.c[i]), 0) + ")";
  document.getElementById("cscope").textContent =
    "Conteos de: " + (msel || (zsel >= 0 ? D.macros[zsel] : "todo el campus"));
}
// Activa (1) o desactiva (0) todas las convenciones
function setAll(v) {
  D.cats.forEach((c, i) => {
    on[i] = !!v;
    cbs[i].checked = !!v;
  });
  refresh();
}
// Deja activas solo las positivas (1) o solo las conflictivas (0)
function setTipo(t) {
  D.cats.forEach((c, i) => {
    on[i] = c.pos === t;
    cbs[i].checked = on[i];
  });
  refresh();
}
const sel = document.getElementById("selM"),
  selMi = document.getElementById("selMi");
sel.innerHTML =
  '<option value="-1">Todas las macrozonas</option>' +
  D.macros.map((m, i) => '<option value="' + i + '">' + esc(m) + "</option>").join("");
const allB = L.latLngBounds(D.pts.map((p) => [p[0], p[1]])).pad(0.05);
// Rellena la lista de microzonas de la macrozona elegida (o todas)
function fillMicro() {
  const q = new Set();
  D.pts.forEach((p) => {
    if (p[6] && (zsel < 0 || p[5] === zsel)) q.add(p[6]);
  });
  const ms = [...q].sort((x, y) => x.localeCompare(y, "es"));
  selMi.innerHTML =
    '<option value="">Todas las microzonas</option>' +
    ms.map((m) => '<option value="' + esc(m) + '">' + esc(m) + "</option>").join("");
  selMi.value = msel;
}
// Aplica la zona elegida: resalta polígonos, acerca el mapa y actualiza conteos, puntos y tablero
function applySel(fit) {
  let b = null;
  zl.getLayers().forEach((l, i) => {
    const z = D.zonas[i],
      hit = (zsel < 0 || D.macros.indexOf(z.macro) === zsel) && (!msel || z.micro === msel);
    l.setStyle(Object.assign(sty(z), { fillOpacity: hit ? 0.35 : 0.05, weight: hit ? 2.2 : 0.8 }));
    if (hit && (zsel >= 0 || msel)) {
      const bb = l.getBounds();
      b = b ? b.extend(bb) : L.latLngBounds(bb.getSouthWest(), bb.getNorthEast());
    }
  });
  const a = scopeAgg();
  document.getElementById("zinfo").innerHTML =
    zsel < 0 && !msel ? "" : "Positivas: <b>" + a.pos + "</b> · Conflictivas: <b>" + (a.n - a.pos) + "</b>";
  if (!b && (zsel >= 0 || msel)) {
    const q = D.pts
      .filter((p) => (zsel < 0 || p[5] === zsel) && (!msel || p[6] === msel))
      .map((p) => [p[0], p[1]]);
    if (q.length) b = L.latLngBounds(q);
  }
  if (fit) map.fitBounds(b ? b.pad(0.1) : allB);
  updCounts();
  updLabels();
  refresh();
  renderDash();
}
// Elige una macrozona (i = índice; -1 = todas)
function selMacro(i) {
  zsel = i;
  msel = "";
  sel.value = i;
  fillMicro();
  applySel(true);
}
// Elige una microzona por nombre (también fija su macrozona)
function selMicro(n) {
  if (!MM.has(n)) return;
  zsel = MM.get(n);
  sel.value = zsel;
  msel = n;
  fillMicro();
  applySel(true);
}
// Elige microzona por posición en la lista MN (se usa desde el ranking)
function selMN(i) {
  selMicro(MN[i]);
}
// Elige microzona por posición en D.zonas (se usa desde el popup del polígono)
function selZ(i) {
  selMicro(D.zonas[i].micro);
}
sel.onchange = () => selMacro(+sel.value);
selMi.onchange = () => {
  msel = selMi.value;
  applySel(true);
};
document.getElementById("chkZ").onchange = (e) => {
  e.target.checked ? zl.addTo(map) : map.removeLayer(zl);
};
// Muestra las etiquetas de microzona solo con zoom alto o con zona elegida
function updLabels() {
  const show = document.getElementById("chkL").checked && (map.getZoom() >= 16.5 || zsel >= 0 || msel);
  show ? zlab.addTo(map) : map.removeLayer(zlab);
}
document.getElementById("chkL").onchange = updLabels;
map.on("zoomend", updLabels);
