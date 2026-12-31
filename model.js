"use strict";
const $ = (id) => document.getElementById(id);
const W = 234.4,
  H = 460.8,
  R = 34;
const appleMark =
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M17.05 12.54c.03 3.02 2.65 4.03 2.68 4.05-.02.07-.42 1.43-1.37 2.83-.82 1.21-1.68 2.41-3.02 2.44-1.32.03-1.75-.79-3.26-.79-1.5 0-1.99.77-3.23.82-1.29.05-2.28-1.3-3.11-2.51-1.7-2.47-3-6.98-1.25-10.03.87-1.51 2.43-2.47 4.13-2.5 1.29-.02 2.51.87 3.29.87.78 0 2.24-1.08 3.78-.92.65.03 2.47.26 3.64 1.97-.09.06-2.18 1.28-2.16 3.77zM14.57 5.19c.69-.84 1.15-2.01 1.03-3.18-.99.04-2.2.66-2.91 1.5-.63.73-1.19 1.91-1.04 3.04 1.11.08 2.24-.56 2.92-1.36z"/></svg>';
function node(parent, cls, html = "") {
  const e = document.createElement("div");
  e.className = cls;
  e.innerHTML = html;
  parent.append(e);
  return e;
}
function face(parent, cls, z, reverse = false) {
  const e = node(parent, "plate " + cls);
  e.style.transform =
    "translateZ(" + z + "px)" + (reverse ? " rotateY(180deg)" : "");
  return e;
}
function outline() {
  const points = [];
  [
    [W / 2 - R, -H / 2 + R, -90],
    [W / 2 - R, H / 2 - R, 0],
    [-W / 2 + R, H / 2 - R, 90],
    [-W / 2 + R, -H / 2 + R, 180],
  ].forEach(([cx, cy, start]) => {
    for (let i = 0; i <= 12; i++) {
      const a = ((start + i * 7.5) * Math.PI) / 180;
      points.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]);
    }
  });
  return points;
}
function edgeBand(part, depth, z, metal) {
  const points = outline();
  points.forEach(([x, y], i) => {
    const [ex, ey] = points[(i + 1) % points.length],
      dx = ex - x,
      dy = ey - y,
      len = Math.hypot(dx, dy),
      angle = Math.atan2(dy, dx),
      bright = Math.round(145 - 50 * Math.sin(angle - 0.5));
    const el = node(part, "edge " + (metal ? "steel" : "glassedge"));
    Object.assign(el.style, {
      width: len + 0.28 + "px",
      height: depth + "px",
      marginLeft: -len / 2 + "px",
      marginTop: -depth / 2 + "px",
      transform:
        "translate3d(" +
        (ex + x) / 2 +
        "px," +
        (ey + y) / 2 +
        "px," +
        z +
        "px) rotateZ(" +
        angle +
        "rad) rotateX(90deg)",
    });
    el.style.setProperty("--steel", bright);
    if (metal && len > 85) edgeDetails(el, i);
  });
}
function edgeDetails(edge, index) {
  if (index === 38) {
    edge.innerHTML =
      '<b class="mute"></b><b class="volume vplus" data-volume="1">+</b><b class="volume vminus" data-volume="-1">−</b><i class="seam s1"></i><i class="seam s2"></i>';
  }
  if (index === 12)
    edge.innerHTML =
      '<i class="sim"></i><i class="seam s1"></i><i class="seam s2"></i>';
  if (index === 51)
    edge.innerHTML =
      '<i class="jack"></i><i class="mic"></i><button class="physicalpower" aria-label="机顶电源键"></button>';
  if (index === 25)
    edge.innerHTML =
      '<i class="port"></i><i class="grille leftg"></i><i class="grille rightg"></i>';
}
function makeLayer(id, z) {
  const e = node($("model"), "layer");
  e.dataset.part = id;
  e.dataset.z = z;
  e.style.transform = "translateZ(" + z + "px)";
  return e;
}
function frontAssembly() {
  const g = makeLayer("front", 15.6);
  edgeBand(g, 6, 0, false);
  face(g, "display-rear", -3, true);
  const front = face(g, "glass", 3);
  front.innerHTML =
    '<div class="glassshine"></div><div class="sensor"></div><div class="selfie"></div><div class="earpiece"></div><div id="screen" class="screen"></div><div class="homewell"></div>';
}
function rearGlass() {
  const g = makeLayer("back", -15.6);
  edgeBand(g, 6, 0, false);
  face(g, "rearinside", 3).innerHTML = '<div class="innerfoil"></div>';
  face(g, "backglass", -3, true).innerHTML =
    '<div class="backlens"></div><div class="flash"></div><div class="apple">' +
    appleMark +
    '</div><div class="inscription">iPhone<small>Designed by Apple in California<br>Assembled in China · Model A1387</small><b>FCC　CE　♻</b></div>';
}
function chassis() {
  const g = makeLayer("frame", 0);
  edgeBand(g, 25, 0, true);
  const pattern =
    '<div class="frameplate"></div><i class="brace one"></i><i class="brace two"></i>';
  face(g, "innerframe frontframe", 6).innerHTML = pattern + frameDetails();
  face(g, "innerframe", -1, true).innerHTML = pattern + frameDetails();
}
function internalPart(id, cls, content, z) {
  const g = makeLayer(id, z);
  for (const reverse of [false, true]) {
    const pane = face(g, "carrier", reverse ? -1 : 1, reverse);
    const part = node(pane, cls, content);
    if (!reverse) part.classList.add("mirrored");
  }
  solidComponent(g, id);
  return g;
}
function solidComponent(group, id) {
  const shapes = {
    battery: [W - 14 - 136, 62, 136, 315, 8, "#272a26"],
    board: [15, 42, 52, 321, 3.8, "#434c35"],
    camera: [W - 17 - 35, 15, 35, 36, 11, "#292c2a"],
  };
  const [x, y, w, h, d, color] = shapes[id];
  group
    .querySelectorAll(".carrier")
    .forEach(
      (p, i) =>
        (p.style.transform =
          "translateZ(" +
          (i ? -d / 2 : d / 2) +
          "px)" +
          (i ? " rotateY(180deg)" : "")),
    );
  [
    [x, y + h / 2, d, h, "rotateY(90deg)"],
    [x + w, y + h / 2, d, h, "rotateY(90deg)"],
    [x + w / 2, y, w, d, "rotateX(90deg)"],
    [x + w / 2, y + h, w, d, "rotateX(90deg)"],
  ].forEach(([cx, cy, width, height, rot]) => {
    const side = node(group, "partside");
    Object.assign(side.style, {
      left: cx - width / 2 + "px",
      top: cy - height / 2 + "px",
      width: width + "px",
      height: height + "px",
      background: color,
      transform: rot,
    });
  });
}
function frameDetails() {
  const holes = [
    [7, 8],
    [87, 8],
    [5, 47],
    [93, 47],
    [10, 87],
    [88, 88],
    [25, 4],
    [71, 94],
  ];
  return (
    holes
      .map(
        ([x, y]) =>
          '<i class="fixing" style="left:' + x + "%;top:" + y + '%"></i>',
      )
      .join("") + '<div class="stamping"></div><div class="insetrail"></div>'
  );
}
function motherboard() {
  let chips = "";
  for (let j = 0; j < 62; j++) {
    const x = 5 + ((j * 17) % 81),
      y = 3 + ((j * 31) % 91);
    chips += '<i class="smd" style="left:' + x + "%;top:" + y + '%"></i>';
  }
  for (let i = 0; i < 17; i++)
    chips +=
      '<i class="contact" style="top:' +
      (10 + i * 4.9) +
      "%;left:" +
      (i % 2 ? 6 : 85) +
      '%"></i>';
  return internalPart(
    "board",
    "board",
    '<div class="radiochip"></div><div class="processor"> A5</div><div class="memorychip"></div><div class="connector"></div>' +
      chips,
    -4,
  );
}
function makeInternals() {
  internalPart(
    "battery",
    "battery",
    appleMark +
      "<b>Li-ion Polymer Battery</b><small>WARNING<br>Do not disassemble or puncture.<br><br>3.7V ⎓ 5.3 Wh<br>APN: 616-0580<br>Assembled in China</small><strong>♻</strong><em>Li-ion</em><i></i>",
    -8,
  );
  internalPart(
    "camera",
    "cam-unit",
    '<div class="camglobe"></div><div class="ribbon"></div>',
    -6,
  );
  motherboard();
}
frontAssembly();
chassis();
makeInternals();
rearGlass();
