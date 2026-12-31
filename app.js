"use strict";
const slider = $("teardown"),
  stage = $("stage"),
  model = $("model");
const stageNames = [
  "整机",
  "底部五角螺钉",
  "后盖",
  "电池压片与固定螺钉",
  "电池与拉片",
  "SIM 卡与卡托",
  "后摄像头与连接器盖板",
  "逻辑主板",
  "射频与主板屏蔽罩",
  "扬声器、尾插与排线",
  "振动马达、耳机座与按键排线",
  "前摄像头、听筒、Home 键与显示总成",
  "显示背板",
];
const view = { progress: 0, target: 0, yaw: 0, pitch: 0, zoom: 1, focus: null };
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const mix = (a, b, t) => a + (b - a) * t;
const rad = (deg) => (deg * Math.PI) / 180;
function smooth(t) {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
}
function inPieces() {
  return view.target > 0 || view.progress > 0;
}
function updateControls() {
  const disabled = inPieces();
  $("screen").inert = disabled;
  document.querySelector(".physicalpower").inert = disabled;
  stage.classList.toggle("in-pieces", disabled);
}
function rotate([x, y, z], yaw, roll = 0, pitch = 0) {
  const r = rad(roll),
    a = rad(yaw),
    b = rad(pitch);
  const rx = x * Math.cos(r) - y * Math.sin(r),
    ry = x * Math.sin(r) + y * Math.cos(r);
  const xx = rx * Math.cos(a) + z * Math.sin(a),
    zz = z * Math.cos(a) - rx * Math.sin(a);
  return [
    xx,
    ry * Math.cos(b) - zz * Math.sin(b),
    ry * Math.sin(b) + zz * Math.cos(b),
  ];
}
function attachedPose(part, parent) {
  if (!parent) return { center: part.origin, yaw: 0, roll: 0 };
  const mount = components.get(part.host).origin;
  const offset = part.origin.map((v, i) => v - mount[i]);
  return {
    center: rotate(offset, parent.yaw, parent.roll).map(
      (v, i) => v + parent.center[i],
    ),
    yaw: parent.yaw,
    roll: parent.roll,
  };
}
function posesAt(progress, portrait) {
  const poses = new Map();
  for (const part of components.values()) {
    const attached = attachedPose(part, poses.get(part.host));
    const phase =
      part.stage === 0
        ? smooth(progress / 5)
        : smooth(progress - part.stage + 1);
    const [x, y, z] = portrait ? part.portrait : part.landscape;
    const goal = [-x, y, z];
    const center = attached.center.map((v, i) => mix(v, goal[i], phase));
    center[2] -=
      Math.sin(phase * Math.PI) *
      (part.id === "back" ? 62 : part.stage === 1 ? 0 : 22);
    poses.set(part.id, {
      center,
      yaw: mix(attached.yaw, part.flip || 0, phase),
      roll: mix(attached.roll, part.roll || 0, phase),
      released: part.stage === 0 ? progress >= 2 : phase > 0.85,
    });
  }
  return poses;
}
function dimensions(poses) {
  let min = [Infinity, Infinity, Infinity],
    max = [-Infinity, -Infinity, -Infinity];
  for (const [id, pose] of poses) {
    if (view.focus && view.focus !== id) continue;
    const part = components.get(id);
    for (const x of [-0.5, 0.5])
      for (const y of [-0.5, 0.5])
        for (const z of [-0.5, 0.5]) {
          const corner = rotate(
            [x * part.size[0], y * part.size[1], z * part.size[2]],
            pose.yaw,
            pose.roll,
          );
          corner.forEach((n, i) => {
            const p = n + pose.center[i];
            min[i] = Math.min(min[i], p);
            max[i] = Math.max(max[i], p);
          });
        }
  }
  return {
    size: max.map((v, i) => v - min[i]),
    mid: max.map((v, i) => (v + min[i]) / 2),
  };
}
function cameraAngles() {
  const turn = smooth(view.progress / 2);
  return {
    x: clamp(mix(-12, -8, turn) + view.pitch, -90, 90),
    y: mix(27, 161, turn) + view.yaw,
    z: mix(6, -2, turn),
  };
}
function frameScene(poses) {
  const { size, mid } = dimensions(poses);
  const framing = view.focus ? 1 : smooth(view.progress / 2);
  const width = stage.clientWidth * mix(0.77, 0.91, framing),
    height = (stage.clientHeight - 65) * mix(0.82, 0.93, framing);
  const scale =
    Math.min(
      width / (size[0] + size[2] * 0.16),
      height / (size[1] + size[2] * 0.12),
      view.focus ? 10 : 2.5,
    ) * view.zoom;
  $("camera").style.setProperty("--size", scale);
  const { x, y, z } = cameraAngles();
  model.style.transform =
    "rotateZ(" +
    z +
    "deg) rotateX(" +
    x +
    "deg) rotateY(" +
    y +
    "deg) translate3d(" +
    mid.map((v) => -v + "px").join(",") +
    ")";
  model.classList.toggle("rear-facing", Math.cos(rad(y)) < 0);
  stage.style.setProperty(
    "--floor",
    Math.min(stage.clientHeight * 0.42, H * scale * 0.53) + "px",
  );
  stage.style.setProperty(
    "--shade",
    Math.min(stage.clientWidth * 0.23, W * scale * 0.48) + "px",
  );
  stage.style.setProperty("--shadow-opacity", 0.5 * (1 - framing));
}
function render() {
  const poses = posesAt(
    view.progress,
    stage.clientWidth < stage.clientHeight * 0.92,
  );
  for (const [id, pose] of poses) {
    const part = components.get(id),
      [ox, oy] = part.origin,
      [x, y, z] = pose.center;
    part.element.style.transform =
      "translate3d(" +
      (x - ox) +
      "px," +
      (y - oy) +
      "px," +
      z +
      "px) rotateY(" +
      pose.yaw +
      "deg) rotateZ(" +
      pose.roll +
      "deg)";
    part.element.classList.toggle("inspectable", pose.released && inPieces());
    part.element.style.visibility =
      view.focus && view.focus !== id ? "hidden" : "";
  }
  stage.classList.toggle("inspecting", !!view.focus);
  frameScene(poses);
  updateControls();
}
let animation = 0,
  lastFrame = 0;
function animate(time) {
  const dt = lastFrame ? Math.min(time - lastFrame, 65) : 16;
  lastFrame = time;
  const delta = view.target - view.progress;
  view.progress += delta * (1 - Math.exp(-dt / 90));
  if (Math.abs(delta) < 0.008) view.progress = view.target;
  render();
  if (view.progress !== view.target) {
    animation = requestAnimationFrame(animate);
  } else {
    animation = 0;
    lastFrame = 0;
  }
}
function setProgress(value) {
  const previous = view.target;
  view.target = clamp(Number(value), 0, 12);
  view.focus = null;
  if (previous === 0 || view.target === 0) {
    view.pitch = 0;
    view.yaw = 0;
    view.zoom = 1;
  }
  slider.value = view.target;
  slider.style.setProperty("--progress", (view.target / 12) * 100 + "%");
  slider.setAttribute("aria-valuetext", stageNames[Math.ceil(view.target)]);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    view.progress = view.target;
    render();
    return;
  }
  if (!animation) animation = requestAnimationFrame(animate);
  updateControls();
}
slider.oninput = () => setProgress(slider.value);
slider.onkeydown = (e) => {
  const offsets = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };
  if (!(e.key in offsets)) return;
  e.preventDefault();
  setProgress(
    offsets[e.key] > 0
      ? Math.floor(view.target) + 1
      : Math.ceil(view.target) - 1,
  );
};
function zoomBy(ratio) {
  view.zoom = clamp(view.zoom * ratio, 0.48, 4.5);
  render();
}
function inspectPart(id) {
  view.focus = id;
  view.zoom = 1;
  view.pitch = 0;
  view.yaw = 0;
  render();
}
function bindOrbit() {
  const area = $("scene"),
    pointers = new Map();
  let pick = null,
    distance = 0;
  const separation = () => {
    const [a, b] = pointers.values();
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  area.onpointerdown = (e) => {
    if (!inPieces() && e.target.closest("button,input,textarea,[data-volume]"))
      return;
    const { clientX: x, clientY: y } = e;
    pointers.set(e.pointerId, { x, y });
    area.setPointerCapture(e.pointerId);
    pick = { x, y, id: e.target.closest(".layer.inspectable")?.dataset.part };
    if (pointers.size > 1) {
      pick = null;
      distance = separation();
    }
  };
  area.onpointermove = (e) => {
    const old = pointers.get(e.pointerId);
    if (!old) return;
    const { clientX: x, clientY: y } = e;
    pointers.set(e.pointerId, { x, y });
    if (pointers.size >= 2) {
      const next = separation();
      if (distance > 1 && next > 1) zoomBy(next / distance);
      distance = next;
      return;
    }
    if (pick && Math.hypot(x - pick.x, y - pick.y) < 4) return;
    pick = null;
    view.yaw += (x - old.x) * 0.55;
    view.pitch = clamp(view.pitch - (y - old.y) * 0.45, -87, 90);
    render();
  };
  area.onpointerup = (e) => {
    if (pick && inPieces() && (view.focus || pick.id))
      inspectPart(view.focus ? null : pick.id);
    pick = null;
    pointers.delete(e.pointerId);
    distance = 0;
  };
  area.onpointercancel = area.onlostpointercapture = (e) => {
    if (pointers.delete(e.pointerId)) {
      pick = null;
      distance = 0;
    }
  };
  area.addEventListener(
    "wheel",
    (e) => {
      if (e.target.closest("textarea,.messages")) return;
      e.preventDefault();
      zoomBy(Math.exp(-clamp(e.deltaY, -160, 160) * 0.002));
    },
    { passive: false },
  );
  area.ondblclick = async (e) => {
    if (
      e.target.closest("button,input,textarea,.layer.inspectable") ||
      view.focus
    )
      return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (stage.requestFullscreen) await stage.requestFullscreen();
    } catch {
      /* Embedded previews can limit browser fullscreen. */
    }
  };
}
document.querySelector(".physicalhome").onclick = homePress;
bindPower(document.querySelector(".physicalpower"));
document
  .querySelectorAll("[data-volume]")
  .forEach((b) => (b.onclick = () => changeVolume(Number(b.dataset.volume))));
let keyStart = 0;
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && view.focus) {
    inspectPart(null);
    return;
  }
  if (
    e.repeat ||
    e.metaKey ||
    e.ctrlKey ||
    e.altKey ||
    e.target.matches("textarea,input:not([type=range])")
  )
    return;
  if (e.key.toLowerCase() === "p") keyStart = Date.now();
  if (e.key.toLowerCase() === "h") homePress();
});
window.addEventListener("keyup", (e) => {
  if (e.key.toLowerCase() !== "p" || !keyStart) return;
  Date.now() - keyStart >= 650 ? powerHold() : powerPress();
  keyStart = 0;
});
window.addEventListener("blur", () => (keyStart = 0));
bindOrbit();
drawScreen();
setProgress(0);
loadNotebook();
new ResizeObserver(render).observe(stage);
