"use strict";
const phone = {
  state: "locked",
  app: "",
  volume: 5,
  brightness: 1,
  dial: "",
  calc: "0",
  acc: null,
  op: null,
  fresh: true,
  note: "",
  noteLoaded: false,
  noteStatus: "loading",
  airplane: false,
  ring: false,
};
let bootTimer, volumeTimer;
function wallpaper() {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 960;
  const ctx = c.getContext("2d");
  let seed = 4191;
  const rand = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
  const sky = ctx.createLinearGradient(100, 0, 490, 960);
  sky.addColorStop(0, "#738f9e");
  sky.addColorStop(0.25, "#83afbf");
  sky.addColorStop(0.63, "#608f9f");
  sky.addColorStop(1, "#244859");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 640, 960);
  for (let i = 0; i < 40; i++) {
    const x = rand() * 640,
      y = rand() * 960,
      r = 30 + rand() * 120,
      g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, i % 3 ? "#b9d8d919" : "#001a3118");
    g.addColorStop(1, "transparent");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  const drops = [];
  for (let i = 0; i < 1800; i++) {
    const x = rand() * 640,
      y = rand() * 960,
      r = 1.8 + Math.pow(rand(), 4.8) * 24;
    if (drops.some((d) => Math.hypot(x - d.x, y - d.y) < r + d.r + 2)) continue;
    drops.push({ x, y, r });
    drawDrop(ctx, x, y, r, 0.82 + rand() * 0.32, rand() * 0.7 - 0.35);
  }
  return "url(" + c.toDataURL() + ")";
}
function drawDrop(ctx, x, y, r, aspect, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(aspect, 1);
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 1.05, 0, 0, Math.PI * 2);
  const g = ctx.createLinearGradient(-r * 0.3, -r, r * 0.3, r);
  g.addColorStop(0, "#1e3947");
  g.addColorStop(0.12, "#abc9d1");
  g.addColorStop(0.38, "#7397a6");
  g.addColorStop(0.72, "#355967");
  g.addColorStop(0.91, "#a4c6cd");
  g.addColorStop(1, "#d6e9e9");
  ctx.shadowColor = "#142e40b0";
  ctx.shadowBlur = r * 0.19;
  ctx.shadowOffsetY = r * 0.18;
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  let shine = ctx.createRadialGradient(
    -r * 0.33,
    -r * 0.52,
    0,
    -r * 0.33,
    -r * 0.52,
    r * 0.52,
  );
  shine.addColorStop(0, "#f0ffffed");
  shine.addColorStop(0.25, "#d5eaf0a6");
  shine.addColorStop(1, "#bfd7e300");
  ctx.fillStyle = shine;
  ctx.fill();
  ctx.restore();
}
$("screen").style.setProperty("--wall", wallpaper());
const appNames = {
  phone: "电话",
  notes: "备忘录",
  calc: "计算器",
  settings: "设置",
  calendar: "日历",
  photos: "照片",
  clock: "时钟",
  messages: "信息",
};
function statusBar() {
  return (
    '<div class="iosstatus"><span>▮▮▮ ' +
    (phone.airplane ? "✈" : "中国联通") +
    "</span><span>9:41</span><span>100% ▰</span></div>"
  );
}
function lockScreen() {
  return (
    statusBar() +
    '<div class="locktime"><b>9:41</b><small>10月14日 星期五</small></div><div class="slidebar"><div class="sliderail"><span>滑动来解锁</span><button class="thumb" aria-label="滑动解锁">➜</button></div></div>'
  );
}
function appIcon(key, label, symbol) {
  return (
    '<button class="appicon" data-app="' +
    key +
    '"><i class="ico-' +
    key +
    '">' +
    symbol +
    "</i>" +
    label +
    "</button>"
  );
}
function homeScreen() {
  return (
    statusBar() +
    '<div class="appgrid">' +
    appIcon("calendar", "日历", "14") +
    appIcon("photos", "照片", "🌻") +
    appIcon("clock", "时钟", "◷") +
    appIcon("calc", "计算器", "±") +
    appIcon("notes", "备忘录", "≡") +
    appIcon("settings", "设置", "⚙") +
    '</div><div class="pagebullets">●</div><div class="dock">' +
    appIcon("phone", "电话", "☎") +
    appIcon("messages", "信息", "●") +
    "</div>"
  );
}
const extras = {
  month: 0,
  day: 14,
  started: 0,
  elapsed: 0,
  photo: 0,
  messages: [],
};
let clockTick;
function calendarPage() {
  const date = new Date(2011, 9 + extras.month, 1),
    year = date.getFullYear(),
    month = date.getMonth();
  const days = new Date(year, month + 1, 0).getDate();
  return (
    '<div class="calmonth"><button data-action="earlier">‹</button>' +
    year +
    " 年 " +
    (month + 1) +
    ' 月<button data-action="later">›</button></div><div class="caldays">' +
    Array.from("日一二三四五六")
      .map((d) => "<b>" + d + "</b>")
      .join("") +
    "<i></i>".repeat(date.getDay()) +
    Array.from(
      { length: days },
      (_, i) =>
        '<button data-day="' +
        (i + 1) +
        '" class="' +
        (extras.day === i + 1 ? "picked" : "") +
        '">' +
        (i + 1) +
        "</button>",
    ).join("") +
    '</div><small class="agenda">' +
    (month + 1) +
    " 月 " +
    extras.day +
    " 日　无日程</small>"
  );
}
function elapsedTime() {
  const ms =
    extras.elapsed + (extras.started ? Date.now() - extras.started : 0);
  return [
    Math.floor(ms / 60000),
    Math.floor(ms / 1000) % 60,
    Math.floor(ms / 10) % 100,
  ]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
function stopwatch() {
  return (
    '<div class="stopwatch"><small>秒表</small><b id="stopval">' +
    elapsedTime() +
    '</b><button data-action="timer">' +
    (extras.started ? "停止" : "开始") +
    '</button><button data-action="zero">复位</button></div>'
  );
}
function photos() {
  return (
    '<button aria-label="切换照片" data-action="photo" class="photo photo' +
    extras.photo +
    '"></button><div class="photonav"><button data-action="photo">‹</button>' +
    (extras.photo + 1) +
    ' / 2<button data-action="photo">›</button></div>'
  );
}
function messagesPage() {
  return '<div class="messages"></div><form id="sms"><input aria-label="本机信息草稿" placeholder="本机模拟信息"><button>发送</button></form>';
}
function updateExtra(button) {
  const action = button.dataset.action;
  if (button.dataset.day) extras.day = Number(button.dataset.day);
  if (action === "earlier" || action === "later") {
    extras.month += action === "later" ? 1 : -1;
    extras.day = 1;
  }
  if (action === "photo") extras.photo = 1 - extras.photo;
  if (action === "zero") {
    extras.elapsed = 0;
    extras.started = 0;
  }
  if (action === "timer") {
    if (extras.started) {
      extras.elapsed += Date.now() - extras.started;
      extras.started = 0;
    } else extras.started = Date.now();
  }
  drawScreen();
}
function appScreen() {
  const contents = {
    notes:
      '<textarea aria-label="备忘录内容" placeholder="新建备忘录…" maxlength="16000"' +
      (phone.noteLoaded ? "" : " disabled") +
      '></textarea><div class="note-status" data-state="' +
      phone.noteStatus +
      '" role="status"><span>' +
      {
        loading: "正在读取…",
        saving: "正在保存…",
        saved: "已保存",
        error: phone.noteLoaded ? "保存失败" : "读取失败",
      }[phone.noteStatus] +
      '</span><button data-act="retry-note">重试</button></div>',
    settings:
      '<div class="settingslist"><button data-act="air">飞行模式 <b>' +
      (phone.airplane ? "开" : "关") +
      '</b></button><label>屏幕亮度<input aria-label="屏幕亮度" type="range" id="light" min="45" max="100" value="' +
      phone.brightness * 100 +
      '"></label><button data-act="shutdown">关机</button></div>',
    phone:
      '<div class="dialread">' +
      (phone.ring ? "正在模拟呼叫…" : phone.dial || "拨号键盘") +
      '</div><div class="keypad">' +
      Array.from("123456789*0#⌫☎")
        .map((k) => '<button data-key="' + k + '">' + k + "</button>")
        .join("") +
      "</div>",
    calc:
      '<div class="calcread">' +
      phone.calc +
      '</div><div class="calcgrid">' +
      [
        "C",
        "±",
        "%",
        "÷",
        "7",
        "8",
        "9",
        "×",
        "4",
        "5",
        "6",
        "−",
        "1",
        "2",
        "3",
        "+",
        "0",
        ".",
        "=",
      ]
        .map((k) => '<button data-key="' + k + '">' + k + "</button>")
        .join("") +
      "</div>",
  };
  const extra = {
    clock: stopwatch,
    calendar: calendarPage,
    photos,
    messages: messagesPage,
  };
  return (
    statusBar() +
    '<div class="appnav"><button data-act="back">‹</button>' +
    appNames[phone.app] +
    "</div>" +
    (extra[phone.app] ? extra[phone.app]() : contents[phone.app])
  );
}
function drawScreen() {
  clearInterval(clockTick);
  const screen = $("screen");
  screen.className =
    "screen ios-" +
    phone.state +
    (phone.state === "app" ? " app-" + phone.app : "");
  screen.style.filter = "brightness(" + phone.brightness + ")";
  const screens = {
    locked: lockScreen,
    home: homeScreen,
    app: appScreen,
    boot: () => '<div class="bootlogo">' + appleMark + "</div>",
    shutdown: () =>
      '<div class="offmenu"><button data-act="off">确认关机</button><button data-act="cancel">取消</button></div>',
  };
  screen.innerHTML = screens[phone.state]?.() || "";
  if (phone.state === "app" && phone.app === "notes")
    screen.querySelector("textarea").value = phone.note;
  if (phone.state === "app" && phone.app === "clock" && extras.started)
    clockTick = setInterval(() => {
      $("stopval").textContent = elapsedTime();
    }, 50);
  if (phone.state === "app" && phone.app === "messages") {
    const list = screen.querySelector(".messages");
    extras.messages.forEach((t) => {
      const bubble = node(list, "bubble");
      bubble.textContent = t;
    });
    list.scrollTop = list.scrollHeight;
    $("sms").onsubmit = (e) => {
      e.preventDefault();
      const t = e.currentTarget.querySelector("input").value.trim();
      if (t) {
        extras.messages.push(t);
        drawScreen();
      }
    };
  }
  if (phone.state === "locked") bindSlider(screen.querySelector(".thumb"));
  updateControls();
}
function setState(value) {
  phone.state = value;
  phone.ring = false;
  drawScreen();
}
function powerPress() {
  if (inPieces()) return;
  if (phone.state === "boot") return;
  if (phone.state === "off") {
    setState("boot");
    clearTimeout(bootTimer);
    bootTimer = setTimeout(() => setState("locked"), 1400);
    return;
  }
  if (phone.state === "sleep") {
    setState("locked");
    return;
  }
  setState("sleep");
}
function powerHold() {
  if (!inPieces() && !["off", "boot"].includes(phone.state))
    setState("shutdown");
}
function homePress() {
  if (inPieces() || ["off", "boot"].includes(phone.state)) return;
  if (["locked", "sleep"].includes(phone.state)) {
    setState("locked");
    return;
  }
  setState("home");
}
function bindPower(button) {
  let timer,
    held = false;
  button.addEventListener("pointerdown", () => {
    held = false;
    timer = setTimeout(() => {
      held = true;
      powerHold();
    }, 650);
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach((type) =>
    button.addEventListener(type, () => clearTimeout(timer)),
  );
  button.addEventListener("click", () => {
    if (!held) powerPress();
    held = false;
  });
}
function bindSlider(button) {
  let start = null;
  const travel = 133;
  button.onpointerdown = (e) => {
    start = e.clientX;
    button.setPointerCapture(e.pointerId);
    e.stopPropagation();
  };
  button.onpointermove = (e) => {
    if (start === null) return;
    const scale = button.parentElement.getBoundingClientRect().width / 180;
    const d = Math.max(0, Math.min(travel, (e.clientX - start) / scale));
    button.style.transform = "translateX(" + d + "px)";
    button.dataset.moved = d;
  };
  button.onpointerup = () => {
    if (Number(button.dataset.moved) > travel * 0.6) setState("home");
    else button.style.transform = "";
    button.dataset.moved = 0;
    start = null;
  };
  button.onpointercancel = () => {
    start = null;
    button.style.transform = "";
    button.dataset.moved = 0;
  };
  button.onclick = (e) => {
    if (e.detail === 0) setState("home");
  };
}
function dialKey(k) {
  if (k === "☎") {
    phone.ring = !!phone.dial && !phone.ring;
    return;
  }
  phone.ring = false;
  phone.dial =
    k === "⌫" ? phone.dial.slice(0, -1) : (phone.dial + k).slice(0, 15);
}
function calculate(k) {
  if (k === "C") {
    Object.assign(phone, { calc: "0", acc: null, op: null, fresh: true });
    return;
  }
  let n = Number(phone.calc);
  if (k === "±" || k === "%") {
    phone.calc = String(k === "±" ? -n : n / 100);
    return;
  }
  if (/^[0-9.]$/.test(k)) {
    if (phone.fresh || phone.calc === "错误") {
      phone.calc = "0";
      phone.fresh = false;
    }
    if (k === "." && phone.calc.includes(".")) return;
    if (phone.calc.length < 10)
      phone.calc = phone.calc === "0" && k !== "." ? k : phone.calc + k;
    return;
  }
  if (phone.op && (!phone.fresh || k === "=")) {
    const v = {
      "+": () => phone.acc + n,
      "−": () => phone.acc - n,
      "×": () => phone.acc * n,
      "÷": () => phone.acc / n,
    }[phone.op]();
    phone.calc = Number.isFinite(v) ? String(+v.toPrecision(9)) : "错误";
    n = v;
  }
  phone.acc = n;
  phone.op = k === "=" ? null : k;
  phone.fresh = true;
}
$("screen").addEventListener("click", (e) => {
  if (inPieces()) return;
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.action || b.dataset.day) {
    updateExtra(b);
    return;
  }
  const { app, act, key } = b.dataset;
  if (app) {
    phone.app = app;
    setState("app");
    return;
  }
  if (key) {
    if (phone.app === "calc") calculate(key);
    else dialKey(key);
    drawScreen();
    return;
  }
  if (act === "back" || act === "cancel")
    setState(act === "back" ? "home" : "locked");
  if (act === "air") {
    phone.airplane = !phone.airplane;
    drawScreen();
  }
  if (act === "shutdown") powerHold();
  if (act === "off") setState("off");
  if (act === "retry-note") {
    if (phone.noteLoaded) toolRuntime.saveNote(phone.note, setNoteStatus);
    else loadNotebook();
  }
});
$("screen").addEventListener("input", (e) => {
  if (e.target.matches("textarea")) {
    phone.note = e.target.value;
    toolRuntime.saveNote(phone.note, setNoteStatus);
  }
  if (e.target.id === "light") {
    phone.brightness = e.target.value / 100;
    $("screen").style.filter = "brightness(" + phone.brightness + ")";
  }
});
function setNoteStatus(status) {
  phone.noteStatus = status;
  const element = $("screen").querySelector(".note-status");
  if (!element) return;
  element.dataset.state = status;
  element.querySelector("span").textContent =
    {loading: "正在读取…", saving: "正在保存…", saved: "已保存", error: "保存失败"}[
      status
    ];
}
async function loadNotebook() {
  phone.noteStatus = "loading";
  drawScreen();
  try {
    phone.note = await toolRuntime.loadNote();
    phone.noteLoaded = true;
    phone.noteStatus = "saved";
  } catch {
    phone.noteLoaded = false;
    phone.noteStatus = "error";
  }
  if (phone.state === "app" && phone.app === "notes") drawScreen();
}
function changeVolume(delta) {
  if (inPieces() || !["home", "locked", "app"].includes(phone.state)) return;
  phone.volume = Math.max(0, Math.min(10, phone.volume + delta));
  let hud =
    $("screen").querySelector(".volumehud") || node($("screen"), "volumehud");
  hud.textContent = "音量　" + phone.volume + " / 10";
  clearTimeout(volumeTimer);
  volumeTimer = setTimeout(() => hud.remove(), 850);
}
