/* ============================================================================
   mapa.js — Mapa Leaflet: mapa base, zonas, puntos y límites de desplazamiento
   Aquí se crea el mapa y se dibujan las microzonas y los 2.920 puntos. Las capas base vectoriales están en capas_base.js.
   ========================================================================== */

// ---------- 1. Mapa y mapa base ----------
const map = L.map("map", { preferCanvas: true, maxZoom: 19, zoomSnap: 0.5, maxBoundsViscosity: 1.0 });
const BASES = {
  none: { n: "Sin mapa base (solo datos)" },
};
if (CONFIG.cartoKey)
  BASES.carto = {
    n: "CARTO Voyager",
    url: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png?key=" + CONFIG.cartoKey,
    attr: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>, © <a href="https://carto.com/attributions" target="_blank" rel="noopener">CARTO</a>',
    z: 20,
    sub: "abcd",
  };
let tl = null,
  terr = 0;
const warn = document.getElementById("tilewarn");
// Cambia el mapa base (k = "osm", "carto" o "none"); avisa si el proveedor bloquea las teselas
function setBase(k) {
  if (tl) {
    map.removeLayer(tl);
    tl = null;
  }
  terr = 0;
  warn.style.display = "none";
  document.getElementById("selB").value = k;
  const b = BASES[k];
  if (!b.url) return;
  tl = L.tileLayer(b.url, {
    maxZoom: b.z,
    attribution: b.attr,
    subdomains: b.sub || "abc",
    referrerPolicy: "strict-origin-when-cross-origin",
  });
  tl.on("tileerror", () => {
    if (++terr === 6) {
      warn.textContent =
        "El proveedor del mapa base no está entregando teselas (bloqueo por su política de uso o sin conexión). Pruebe desde un servidor (no con doble clic) o cambie el mapa base en ☰ Menú > Mapa base.";
      warn.style.display = "block";
    }
  });
  tl.addTo(map);
}
const selB = document.getElementById("selB");
selB.innerHTML = Object.keys(BASES)
  .map((k) => '<option value="' + k + '">' + BASES[k].n + "</option>")
  .join("");
selB.onchange = () => setBase(selB.value);
if (location.protocol === "file:") {
  setBase("none");
  warn.textContent =
    "Abierto como archivo local: OpenStreetMap suele bloquear el mapa base sin servidor (política de uso). Se muestran solo los datos; para ver el mapa base use un servidor local (ver README) o elija otro en ☰ Menú.";
  warn.style.display = "block";
} else setBase("none");

// ---------- 2. Capas ("panes") con orden de apilado ----------
// Orden de abajo hacia arriba: teselas (200) < manzanas (310) < límites UNAL (320) < microzonas (350) < puntos (400+)
map.createPane("manzanas").style.zIndex = 310;
map.createPane("limites").style.zIndex = 320;
map.createPane("zonas").style.zIndex = 350;

// ---------- 3. Microzonas (polígonos y etiquetas) ----------
const st = D.zonas.map((z) => ({ macro: z.macro, micro: z.micro, n: [0, 0] }));
D.pts.forEach((p) => {
  const i = D.zonas.findIndex((z) => z.micro === p[6]);
  if (i >= 0) st[i].n[p[3]]++;
});
const zl = L.layerGroup(),
  zlab = L.layerGroup().addTo(map);
let zsel = -1,
  msel = "";
const sty = (z) => ({
  pane: "zonas",
  color: PAL[D.macros.indexOf(z.macro) % PAL.length],
  weight: 1.5,
  fillOpacity: 0.22,
});
D.zonas.forEach((z, i) => {
  const l = L.geoJSON({ type: "Feature", geometry: z.g }, { style: () => sty(z) })
    .bindPopup(
      "<b>" +
        z.micro +
        "</b><br><i>Macrozona:</i> " +
        z.macro +
        "<br>Positivas: " +
        st[i].n[1] +
        " · Conflictivas: " +
        st[i].n[0] +
        '<br><a href="#" onclick="selZ(' +
        i +
        ');return false">Ver tablero de esta microzona</a>',
    )
    .addTo(zl);
  L.marker(l.getBounds().getCenter(), {
    interactive: false,
    pane: "zonas",
    icon: L.divIcon({ className: "zl", html: z.micro, iconSize: [120, 26], iconAnchor: [60, 13] }),
  }).addTo(zlab);
});
zl.addTo(map);

// ---------- 4. Puntos (un círculo por registro, agrupados por convención) ----------
const groups = D.cats.map(() => L.layerGroup().addTo(map)),
  on = D.cats.map(() => true),
  mk = [];
D.pts.forEach((p) => {
  const c = D.cats[p[2]];
  const m = L.circleMarker([p[0], p[1]], {
    radius: 5,
    color: "#fff",
    weight: 0.6,
    fillColor: COL[p[3]],
    fillOpacity: 0.75,
  }).bindPopup(
    "<b>" +
      c.n +
      "</b><br>" +
      (p[3] ? "Positiva" : "Conflictiva") +
      "<br>Zona de desarrollo: " +
      p[4] +
      "<br>Macrozona: " +
      (D.macros[p[5]] || "—") +
      "<br>Microzona: " +
      (p[6] || "—"),
  );
  m._p = p;
  mk.push(m);
});

// ---------- 5. Límite de zoom y de desplazamiento ----------
const dataB = L.latLngBounds(D.pts.map((p) => [p[0], p[1]]));
map.fitBounds(dataB.pad(0.05));
// Impide alejarse o desplazarse mucho más allá de los datos (margen del 40 %)
function lockZoom() {
  const mb = dataB.pad(0.4);
  map.setMaxBounds(mb);
  map.setMinZoom(map.getBoundsZoom(mb));
} // no se puede alejar ni desplazar mucho más allá de los datos
lockZoom();
addEventListener("resize", () => {
  map.invalidateSize();
  lockZoom();
});
