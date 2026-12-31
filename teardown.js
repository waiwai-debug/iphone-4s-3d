"use strict";
// Coordinates use the same four model units per millimetre as the enclosure.
const components = new Map();
function register(id, stage, origin, size, landscape, portrait, options = {}) {
  const element =
    document.querySelector('[data-part="' + id + '"]') ||
    makeLayer(id, origin[2]);
  const part = {
    id,
    stage,
    origin,
    size,
    landscape,
    portrait,
    element,
    ...options,
  };
  element.style.transformOrigin =
    W / 2 + origin[0] + "px " + (H / 2 + origin[1]) + "px";
  components.set(id, part);
  return part;
}
const alloy = ["#c9cdca", "#787e7d", "#e0e1dc", "#5a615f"];
const black = ["#515652", "#1e2221", "#363c39", "#111412"];
const copper = ["#ab7042", "#754325", "#c98b48", "#5c381c"];
const gold = ["#e0c477", "#927442", "#e8d397", "#6e562d"];
const shape = (points) =>
  points
    .trim()
    .split(/\s+/)
    .map((p) => p.split(",").map(Number));
function rectangle(w, h, bevel = 2) {
  return [
    [bevel, 0],
    [w - bevel, 0],
    [w, bevel],
    [w, h - bevel],
    [w - bevel, h],
    [bevel, h],
    [0, h - bevel],
    [0, bevel],
  ];
}
function ring(cx, cy, rx, ry = rx) {
  return Array.from({ length: 32 }, (_, i) => [
    cx + Math.cos((i * Math.PI) / 16) * rx,
    cy + Math.sin((i * Math.PI) / 16) * ry,
  ]);
}
function pinStrip(x, y, count, gap, height) {
  return Array.from(
    { length: count },
    (_, i) =>
      '<rect x="' +
      (x + i * gap) +
      '" y="' +
      y +
      '" width="' +
      gap * 0.48 +
      '" height="' +
      height +
      '" fill="#d0af66"/>',
  ).join("");
}
function via(x, y, r = 1.7) {
  return (
    '<circle cx="' +
    x +
    '" cy="' +
    y +
    '" r="' +
    r +
    '" fill="#303431" stroke="#acaa8e" stroke-width=".9"/>'
  );
}
function foilMarks(w, h) {
  return (
    '<path d="M4 4h' +
    (w - 8) +
    "v" +
    (h - 8) +
    'H4z" fill="none" stroke="#505851" stroke-width=".8" stroke-dasharray="2 2"/>' +
    via(4, 4, 1) +
    via(w - 4, h - 4, 1)
  );
}
function surface(part, points, metal, mark, back) {
  const [w, h, d] = part.size;
  const side = node(part.element, "component-skin");
  Object.assign(side.style, {
    left: W / 2 + part.origin[0] - w / 2 + "px",
    top: H / 2 + part.origin[1] - h / 2 + "px",
    width: w + "px",
    height: h + "px",
    transform:
      "translateZ(" +
      (back ? -d / 2 : d / 2) +
      "px)" +
      (back ? " rotateY(180deg) scaleX(-1)" : ""),
  });
  const uid = part.id + (back ? "b" : "f");
  const outlines = [points, ...(part.holes || [])];
  const path = outlines
    .map(
      (vertices) =>
        "M" + vertices.map((point) => point.join(",")).join("L") + "Z",
    )
    .join("");
  side.innerHTML =
    '<svg viewBox="0 0 ' +
    w +
    " " +
    h +
    '" aria-hidden="true"><defs><linearGradient id="' +
    uid +
    '" x2=".86" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="' +
    metal[0] +
    '"/><stop offset=".4" stop-color="' +
    metal[1] +
    '"/><stop offset="1" stop-color="' +
    metal[2] +
    '"/></linearGradient></defs><path fill-rule="evenodd" d="' +
    path +
    '" fill="url(#' +
    uid +
    ')" stroke="' +
    metal[3] +
    '" stroke-width=".6"/>' +
    mark +
    "</svg>";
}
function facet(part, a, b, color) {
  const [w, h, d] = part.size;
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    length = Math.hypot(dx, dy);
  const e = node(part.element, "partside");
  Object.assign(e.style, {
    width: length + 0.1 + "px",
    height: d + "px",
    left: W / 2 + part.origin[0] - w / 2 + (a[0] + b[0] - length) / 2 + "px",
    top: H / 2 + part.origin[1] - h / 2 + (a[1] + b[1] - d) / 2 + "px",
    background: color,
    transform: "rotateZ(" + Math.atan2(dy, dx) + "rad) rotateX(90deg)",
  });
}
function hardware(
  id,
  stage,
  origin,
  size,
  wide,
  tall,
  metal,
  mark = "",
  profile = null,
  options = {},
) {
  const p = register(id, stage, origin, size, wide, tall, options);
  const polygon = profile || rectangle(size[0], size[1]);
  surface(p, polygon, metal, mark, false);
  surface(p, polygon, metal, mark, true);
  for (const outline of [polygon, ...(p.holes || [])]) {
    outline.forEach((v, i) =>
      facet(p, v, outline[(i + 1) % outline.length], metal[3]),
    );
  }
  return p;
}
function threadedFastener(id, stage, origin, wide, tall, host) {
  const p = register(id, stage, origin, [7, 15, 7], wide, tall, { host });
  const body = node(p.element, "fastener");
  body.style.left = W / 2 + origin[0] - 3.5 + "px";
  body.style.top = H / 2 + origin[1] - 7.5 + "px";
  body.innerHTML =
    '<i class="shaft"></i><i class="shaft cross"></i><i class="screwhead"></i><i class="screwhead cap"></i>';
}
register("frame", 0, [0, 0, 0], [W, H, 25], [0, -35, 0], [120, -287, 0]);
register(
  "back",
  2,
  [0, 0, -15.6],
  [W, H, 6],
  [-488, -37, -24],
  [-141, -289, -14],
  { host: "frame" },
);
register(
  "battery",
  4,
  [35, -10.9, -8],
  [136, 315, 8],
  [-265, -45, -14],
  [83, 178, -15],
  { host: "frame" },
);
register(
  "board",
  7,
  [-76.2, -27.9, -4],
  [52, 321, 4],
  [227, -37, -10],
  [211, 170, -10],
  { host: "frame" },
);
register(
  "camera",
  6,
  [82.7, -197.4, -6],
  [35, 36, 11],
  [212, -257, -24],
  [202, 391, -22],
  { host: "frame" },
);
register(
  "front",
  11,
  [0, 0, 15.6],
  [W, H, 6],
  [485, -37, 18],
  [-147, 218, 15],
  { host: "frame", flip: 180 },
);
const home = register(
  "homekey",
  11,
  [0, 192, 19.2],
  [44, 44, 3],
  [-62, 445, -16],
  [-176, 545, -12],
  { host: "front", flip: 180 },
);
const key = node(home.element, "homecarrier");
key.innerHTML =
  '<button class="physicalhome" aria-label="机身主屏幕键"><b></b></button>';
const backing = register(
  "display-plate",
  12,
  [0, 0, 11.8],
  [W - 4, H - 4, 2],
  [239, 370, -18],
  [30, 831, -15],
  { host: "front", roll: 90 },
);
face(backing.element, "lcd-back", -1, true).innerHTML = "<i></i><b></b>";
face(backing.element, "lcd-back", 1).innerHTML = "<i></i><b></b>";
threadedFastener(
  "pentalobe-left",
  1,
  [-42, 223.5, 0],
  [-38, 277, -14],
  [-23, 14, -10],
  "frame",
);
threadedFastener(
  "pentalobe-right",
  1,
  [42, 223.5, 0],
  [-9, 277, -14],
  [8, 14, -10],
  "frame",
);
hardware(
  "battery-clip",
  3,
  [-34, 128, -10.3],
  [34, 16, 2],
  [-350, 242, -20],
  [-226, 480, -14],
  alloy,
  via(4, 8) + via(29, 8),
  shape("0,4 6,1 10,4 24,4 28,0 34,4 34,13 26,16 21,12 11,12 5,15 0,12"),
  { host: "frame" },
);
threadedFastener(
  "battery-screw-a",
  3,
  [-47, 124, -10],
  [-311, 239, -18],
  [-184, 479, -10],
  "frame",
);
threadedFastener(
  "battery-screw-b",
  3,
  [-21, 127, -10],
  [-287, 245, -18],
  [-165, 478, -10],
  "frame",
);
hardware(
  "pull-tab",
  4,
  [72, -15, -2],
  [25, 104, 0.8],
  [-170, -29, -12],
  [161, 159, -15],
  ["#a6a797", "#777c71", "#c6c8bb", "#555b52"],
  '<path d="M6 18h13M6 22h13M6 26h13" stroke="#72776d"/>',
  shape("0,5 5,0 20,0 25,5 25,100 20,104 3,104 0,99"),
  { host: "frame" },
);
hardware(
  "sim-tray",
  5,
  [80, -36, -2],
  [68, 56, 2.8],
  [-480, 264, -20],
  [-91, 495, -14],
  alloy,
  '<path d="M8 8h51v30l-10 10H8Z" fill="none" stroke="#b0b5a9"/><path d="M2 3v50" stroke="#e7e9de"/>',
  null,
  { host: "frame", holes: [shape("8,8 59,8 59,38 49,48 8,48")] },
);
hardware(
  "micro-sim",
  5,
  [82, -36, -5],
  [58, 44, 0.8],
  [-477, 335, -24],
  [-86, 564, -17],
  ["#c8c6b7", "#b6b2a7", "#eeeae0", "#868576"],
  '<rect x="9" y="7" width="36" height="28" rx="4" fill="#b49b58" stroke="#937d43"/><path d="M9 16h11l4-4h6l4 4h11m-36 9h12l4 4h6l3-4h11M21 7v7m12-7v7m-12 15v6m13-6v6" fill="none" stroke="#635a3c"/>',
  shape("0,0 58,0 58,33 47,44 0,44"),
  { host: "sim-tray" },
);
hardware(
  "connector-cover",
  6,
  [-50, -156, -10],
  [85, 32, 2.5],
  [-184, 244, -22],
  [4, 470, -18],
  alloy,
  via(5, 7) +
    via(78, 7) +
    via(18, 25) +
    '<path d="M18 10h45v10H24Z" fill="none" stroke="#757c74"/>',
  shape("0,3 10,0 19,4 63,4 78,0 85,3 82,17 67,18 63,28 22,28 15,32 9,24 0,21"),
  { host: "frame" },
);
for (let i = 0; i < 3; i++)
  threadedFastener(
    "cover-screw-" + i,
    6,
    [-85 + i * 30, -163, -10],
    [-229 + i * 18, 278, -20],
    [i * 15 - 12, 507, -12],
    "frame",
  );
hardware(
  "rf-shield",
  8,
  [-76, -138, -7],
  [40, 63, 3.5],
  [311, -146, -24],
  [117, 417, -16],
  alloy,
  foilMarks(40, 63),
  null,
  { host: "board" },
);
hardware(
  "logic-shield",
  8,
  [-76, 15, -7],
  [40, 86, 3.5],
  [318, -42, -20],
  [58, 420, -18],
  alloy,
  foilMarks(40, 86),
  null,
  { host: "board" },
);
hardware(
  "speaker",
  9,
  [0, 201, -5],
  [197, 34, 12],
  [-380, 408, -25],
  [43, 602, -18],
  black,
  via(9, 11, 3) +
    via(187, 11, 3) +
    '<path d="M22 12h52m-52 4h52m-52 4h52m61-9h38v12h-38z" fill="none" stroke="#777d71" stroke-width="1.5"/>',
  shape("0,4 9,0 25,1 32,5 171,5 177,0 192,0 197,6 194,27 184,34 12,34 4,29"),
  { host: "frame" },
);
hardware(
  "dock-flex",
  9,
  [0, 186, -2],
  [128, 34, 1],
  [-307, 326, -28],
  [141, 495, -20],
  copper,
  pinStrip(7, 14, 16, 2, 4) +
    '<path d="M10 8h39l11 9h42v9m-91-15h36l11 9h41v7" fill="none" stroke="#ddaa65" stroke-width=".8"/>',
  shape(
    "0,4 45,4 52,0 88,0 96,8 128,8 128,31 97,31 92,20 59,20 50,12 38,12 38,23 0,23",
  ),
  { host: "frame" },
);
hardware(
  "dock-port",
  9,
  [0, 219, 1],
  [66, 16, 12],
  [-207, 416, -25],
  [166, 550, -18],
  alloy,
  '<rect x="3" y="3" width="60" height="10" rx="2" fill="#151714"/>' +
    pinStrip(6, 8, 30, 1.8, 3),
  null,
  { host: "frame" },
);
hardware(
  "motor",
  10,
  [-79, -197, -4],
  [34, 34, 11],
  [-126, 448, -15],
  [-217, 553, -12],
  alloy,
  '<circle cx="17" cy="17" r="12.5" fill="#888f86" stroke="#c0c7bc"/><circle cx="17" cy="17" r="3.5" fill="#454a43"/>',
  ring(17, 17, 16.7),
  { host: "frame" },
);
hardware(
  "headphone-socket",
  10,
  [-77, -206, -2],
  [22, 42, 17],
  [-89, 364, -20],
  [-222, 621, -16],
  black,
  '<rect x="4" y="2" width="14" height="7" rx="3" fill="#111" stroke="#b7bbb2"/>' +
    pinStrip(4, 31, 4, 4, 7),
  null,
  { host: "frame" },
);
hardware(
  "switch-flex",
  10,
  [-68, -127, -1],
  [73, 131, 1.4],
  [-176, 342, -19],
  [-152, 662, -12],
  copper,
  '<path d="M6 123V14h54m-51 110V17h47" fill="none" stroke="#e0b57c"/>' +
    via(9, 41, 3) +
    via(9, 72, 3) +
    pinStrip(46, 6, 9, 2, 5),
  shape(
    "0,6 8,0 72,0 72,15 17,15 17,34 24,34 24,46 16,46 16,66 24,66 24,78 15,78 15,130 0,130",
  ),
  { host: "frame" },
);
hardware(
  "front-camera",
  11,
  [-45, -188, 10],
  [27, 25, 9],
  [-91, 248, -20],
  [178, 439, -15],
  black,
  '<circle cx="13" cy="12" r="8.7" fill="#111720" stroke="#616969"/><circle cx="13" cy="12" r="5" fill="#193144"/><circle cx="12" cy="10" r="1.4" fill="#869bb7"/>',
  null,
  { host: "frame" },
);
hardware(
  "earpiece",
  11,
  [0, -190, 10],
  [48, 15, 7],
  [-52, 385, -18],
  [-59, 641, -20],
  black,
  '<rect x="5" y="4" width="38" height="7" rx="3" fill="#131612"/>' +
    pinStrip(10, 5, 12, 2.5, 4),
  null,
  { host: "frame" },
);
hardware(
  "home-flex",
  11,
  [0, 182, 13.7],
  [52, 31, 1],
  [-80, 315, -16],
  [9, 550, -13],
  copper,
  '<circle cx="16" cy="13" r="7" fill="#aaa79c" stroke="#514f44"/>' +
    pinStrip(35, 23, 6, 2, 6),
  shape("0,4 6,0 22,0 26,5 26,15 51,15 51,31 32,31 32,23 8,23 0,17"),
  { host: "front" },
);
