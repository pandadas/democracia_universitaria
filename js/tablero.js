/* ============================================================================
   tablero.js — Tablero de recurrencia (Resumen, Ranking, Matriz)
   Calcula agregados una sola vez al cargar (byMacro, byMicro, ALL) y genera el HTML de cada pestaña como texto.
   ========================================================================== */

const NC = D.cats.length; // número de convenciones
const TOT = D.pts.length; // total de registros
const MM = new Map(D.pts.filter((p) => p[6]).map((p) => [p[6], p[5]])),
  MN = [...MM.keys()].sort((x, y) => x.localeCompare(y, "es")),
  mname = (i) => (i >= 0 ? D.macros[i] : "Sin zona asignada"),
  uname = (m) => m || "(sin microzona)";
// Agrupa los puntos por clave (macrozona, microzona o todo) y cuenta total, positivas y conteo por convención
function agg(kf) {
  const M = new Map();
  D.pts.forEach((p) => {
    const k = kf(p);
    let a = M.get(k);
    if (!a) {
      a = { k, n: 0, pos: 0, c: new Array(NC).fill(0) };
      M.set(k, a);
    }
    a.n++;
    a.pos += p[3];
    a.c[p[2]]++;
  });
  return M;
}
const byMacro = agg((p) => p[5]),
  byMicro = agg((p) => p[6] || ""),
  ALL = agg((p) => 0).get(0);
// Agregado de lo seleccionado: microzona > macrozona > todo el campus
function scopeAgg() {
  return (msel && byMicro.get(msel)) || (zsel >= 0 && byMacro.get(zsel)) || ALL;
}
// Convención con más registros dentro del grupo positivo (pos=1) o conflictivo (pos=0)
const topBy = (a, pos) => {
  let t = -1,
    m = 0;
  D.cats.forEach((c, i) => {
    if (!!c.pos === !!pos && a.c[i] > m) {
      m = a.c[i];
      t = i;
    }
  });
  return t;
};
// Celda de tabla con la convención más recurrente (positiva o conflictiva)
function topCell(a, pos) {
  const t = topBy(a, pos);
  if (t < 0) return '<td style="text-align:left;color:#999">—</td>';
  const tot = pos ? a.pos : a.n - a.pos;
  return (
    '<td style="text-align:left"><img src="' +
    D.cats[t].icon +
    '" width="16" style="vertical-align:middle;border-radius:50%"> ' +
    esc(D.cats[t].n) +
    ' <small style="color:#555">' +
    a.c[t] +
    " · " +
    fmt(a.c[t], tot) +
    "</small></td>"
  );
}
// Tarjeta del Resumen con la convención más recurrente
function topCard(a, pos) {
  const t = topBy(a, pos),
    tot = pos ? a.pos : a.n - a.pos,
    bg = pos ? "#e8f5ee" : "#e8f0fa",
    lab = pos ? "Positiva más recurrente" : "Conflictiva más recurrente";
  return (
    '<div style="background:' +
    bg +
    '"><small>' +
    lab +
    "</small>" +
    (t < 0
      ? "<b>—</b>"
      : '<img src="' +
        D.cats[t].icon +
        '"> <b>' +
        esc(D.cats[t].n) +
        "</b><small>" +
        a.c[t] +
        (a.c[t] === 1 ? " registro · " : " registros · ") +
        fmt(a.c[t], tot) +
        " de las " +
        (pos ? "positivas" : "conflictivas") +
        " de la zona</small>") +
    "</div>"
  );
}
const COLC0 = 0,
  COLC = (i) => (D.cats[i].pos ? "#2E9E5B" : "#2B6CB0");
let tab = "res",
  lvl = "macro",
  sortK = "n",
  sortD = -1;
// Abre o cierra el tablero
function toggleDash() {
  const d = document.getElementById("dash");
  d.style.display = d.style.display === "block" ? "none" : "block";
  renderDash();
}
// Cambia de pestaña: res | rank | mat
function setTab(t) {
  tab = t;
  renderDash();
}
// Ordena el ranking por N, % positivas o % conflictivas
function setSort(k) {
  sortD = sortK === k ? -sortD : -1;
  sortK = k;
  renderDash();
}
// Ranking por macrozonas o por microzonas
function setLvl(l) {
  lvl = l;
  renderDash();
}
// Dibuja la pestaña activa del tablero
function renderDash() {
  const d = document.getElementById("dash");
  if (d.style.display !== "block") return;
  const a = scopeAgg();
  document.getElementById("dtitle").textContent = msel || (zsel >= 0 ? D.macros[zsel] : "Todo el campus");
  ["res", "rank", "mat"].forEach(
    (t) => (document.getElementById("t_" + t).className = t === tab ? "on" : ""),
  );
  document.getElementById("dbody").innerHTML = tab === "res" ? vRes(a) : tab === "rank" ? vRank() : vMat();
}
// Pestaña Resumen
function vRes(a) {
  const idx = [...Array(NC).keys()].sort((x, y) => a.c[y] - a.c[x]),
    mx = Math.max(1, ...a.c);
  let h =
    '<div class="kpis"><div class="kpi"><b>' +
    a.n +
    '</b><span>registros</span></div><div class="kpi"><b>' +
    fmt(a.n, TOT) +
    "</b><span>del campus</span></div>" +
    '<div class="kpi"><b style="color:#2E9E5B">' +
    fmt(a.pos, a.n) +
    '</b><span>positivas</span></div><div class="kpi"><b style="color:#2B6CB0">' +
    fmt(a.n - a.pos, a.n) +
    "</b><span>conflictivas</span></div></div>";
  h += '<div class="two">' + topCard(a, 1) + topCard(a, 0) + "</div>";
  idx.forEach((i) => {
    h +=
      '<div class="br"><img src="' +
      D.cats[i].icon +
      '"><span>' +
      esc(D.cats[i].n) +
      '</span><div class="bt"><i style="width:' +
      (100 * a.c[i]) / mx +
      "%;background:" +
      COLC(i) +
      '"></i></div><span style="text-align:right">' +
      a.c[i] +
      " · " +
      fmt(a.c[i], a.n) +
      "</span></div>";
  });
  return (
    h +
    '<small style="color:#777">Los filtros de convención del panel no afectan este tablero; sí lo afectan la macrozona y la microzona elegidas.</small>'
  );
}
// Filas (ordenadas) del ranking
function rowsRank() {
  let r = [];
  if (lvl === "macro")
    byMacro.forEach((a) => r.push({ a, name: mname(a.k), act: a.k >= 0 ? "selMacro(" + a.k + ")" : "" }));
  else
    byMicro.forEach((a) => {
      const mi = MM.has(a.k) ? MM.get(a.k) : -1;
      if (zsel >= 0 && mi !== zsel) return;
      const zi = D.zonas.findIndex((z) => z.micro === a.k);
      r.push({
        a,
        name: uname(a.k),
        sub: mname(mi),
        act: MM.has(a.k) ? "selMN(" + MN.indexOf(a.k) + ")" : "",
      });
    });
  const kv = (o) => (sortK === "n" ? o.a.n : sortK === "pos" ? o.a.pos / o.a.n : (o.a.n - o.a.pos) / o.a.n);
  return r.sort((x, y) => sortD * (kv(x) - kv(y)));
}
// Pestaña Ranking
function vRank() {
  const r = rowsRank(),
    ar = (k) => (sortK === k ? (sortD < 0 ? " ▼" : " ▲") : "");
  let h =
    '<div class="seg"><button class="' +
    (lvl === "macro" ? "on" : "") +
    '" onclick="setLvl(\'macro\')">Macrozonas</button><button class="' +
    (lvl === "micro" ? "on" : "") +
    '" onclick="setLvl(\'micro\')">Microzonas' +
    (zsel >= 0 ? " de la macrozona elegida" : "") +
    "</button></div>";
  h +=
    '<table class="t"><tr><th>Zona</th><th onclick="setSort(\'n\')">N' +
    ar("n") +
    "</th><th>% campus</th><th onclick=\"setSort('pos')\">Pos./Conf." +
    ar("pos") +
    '</th><th style="text-align:left;color:#2E9E5B">Más recurrente positiva</th><th style="text-align:left;color:#2B6CB0">Más recurrente conflictiva</th></tr>';
  r.forEach((o) => {
    const a = o.a;
    h +=
      '<tr class="cl" onclick="' +
      o.act +
      '"><td>' +
      esc(o.name) +
      (o.sub ? '<small style="display:block;color:#777">' + esc(o.sub) + "</small>" : "") +
      "</td><td>" +
      a.n +
      "</td><td>" +
      fmt(a.n, TOT) +
      "</td>" +
      '<td><div class="st"><span style="width:' +
      (100 * a.pos) / a.n +
      '%;background:#2E9E5B"></span><span style="flex:1;background:#2B6CB0"></span></div><small>' +
      fmt(a.pos, a.n) +
      " / " +
      fmt(a.n - a.pos, a.n) +
      "</small></td>" +
      "" +
      topCell(a, 1) +
      topCell(a, 0) +
      "</tr>";
  });
  return (
    h +
    '</table><small style="color:#777">Clic en una fila para llevar el mapa y el tablero a esa zona.</small>'
  );
}
// Pestaña Matriz microzona × convención
function vMat() {
  const rows = [];
  byMicro.forEach((a) => {
    const mi = MM.has(a.k) ? MM.get(a.k) : -1;
    if (zsel >= 0 && mi !== zsel) return;
    rows.push({ a, mi });
  });
  rows.sort((x, y) => x.mi - y.mi || y.a.n - x.a.n);
  let h =
    '<div style="margin-bottom:6px"><button onclick="exportCSV()" style="padding:4px 8px;border:1px solid #ccc;border-radius:6px;background:#f7f7f7">⬇ Descargar CSV (todas las microzonas)</button></div><div class="mw"><table class="mat"><tr><th>Microzona</th>' +
    D.cats.map((c) => '<th title="' + esc(c.n) + '"><img src="' + c.icon + '"></th>').join("") +
    "<th>N</th></tr>";
  rows.forEach(({ a, mi }) => {
    h +=
      "<tr><td>" +
      esc(uname(a.k)) +
      "<small>" +
      esc(mname(mi)) +
      "</small></td>" +
      a.c
        .map((v, i) => {
          const p = v / a.n,
            al = Math.min(1, p / 0.35) * 0.85,
            rgb = D.cats[i].pos ? "46,158,91" : "43,108,176";
          return (
            '<td style="background:rgba(' +
            rgb +
            "," +
            al.toFixed(2) +
            ");color:" +
            (al > 0.5 ? "#fff" : "#222") +
            '" title="' +
            esc(D.cats[i].n) +
            ": " +
            v +
            " (" +
            fmt(v, a.n) +
            ' de la microzona)">' +
            (v || "") +
            "</td>"
          );
        })
        .join("") +
      "<td><b>" +
      a.n +
      "</b></td></tr>";
  });
  return (
    h +
    '</table></div><small style="color:#777">Intensidad del color = % de esa convención dentro de la microzona (verde: positivas, azul: conflictivas). Pasa el cursor sobre una celda para ver el detalle.</small>'
  );
}
const tn = (a, p) => {
  const t = topBy(a, p);
  return t < 0 ? "" : D.cats[t].n;
};
// Descarga la recurrencia por microzona en CSV
function exportCSV() {
  const hd = [
      "macrozona",
      "microzona",
      "total",
      "positivas",
      "conflictivas",
      "positiva_mas_recurrente",
      "conflictiva_mas_recurrente",
      ...D.cats.map((c) => c.n),
    ],
    q = (v) => '"' + String(v).replace(/"/g, '""') + '"',
    rows = [];
  byMicro.forEach((a) => {
    const mi = MM.has(a.k) ? MM.get(a.k) : -1;
    rows.push([mname(mi), uname(a.k), a.n, a.pos, a.n - a.pos, tn(a, 1), tn(a, 0), ...a.c]);
  });
  const txt = "\ufeff" + [hd, ...rows].map((r) => r.map(q).join(",")).join("\n"),
    el = document.createElement("a");
  el.href = URL.createObjectURL(new Blob([txt], { type: "text/csv" }));
  el.download = "recurrencia_por_microzona.csv";
  el.click();
}
