// The four hunt scenes. Each painter draws one 600x500 panel; the set
// `d` names the differences switched on for the sneaky copy (empty for
// the original), so both panels come from exactly the same drawing code.
import { rr, circ, ell, rect, line, poly, star, text, grad, scatter, glowDot } from "./paint.js";

function stringLights(c, y0, y1, sag, bulbR, missingIndex) {
  c.beginPath();
  c.moveTo(-6, y0);
  c.quadraticCurveTo(300, Math.max(y0, y1) + sag * 2, 606, y1);
  c.strokeStyle = "rgba(20,12,40,.85)"; c.lineWidth = 2.5; c.stroke();
  const cols = ["#ffd97a", "#ff8fab", "#7ae0c3", "#ffb84d", "#a8c8ff"];
  for (let i = 0; i < 13; i++) {
    const t = i / 12, x = 18 + t * 564;
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + sag * 2) + t * t * y1;
    line(c, x, y, x, y + 9, "rgba(20,12,40,.9)", 2);
    if (i === missingIndex) continue;
    glowDot(c, x, y + 9 + bulbR, bulbR, cols[i % cols.length], "rgba(255,190,90,.35)");
  }
}

function stall(c, x, sign, awningA, awningB) {
  rect(c, x + 6, 286, 8, 150, "#5b3a22");
  rect(c, x + 158, 286, 8, 150, "#5b3a22");
  // sign board
  rr(c, x + 8, 194, 156, 40, 9); c.fillStyle = "#3d1f4e"; c.fill();
  c.strokeStyle = "#ffd97a"; c.lineWidth = 2.5; c.stroke();
  text(c, sign, x + 70, 215, 21, "#ffe9b8");
  // striped awning with scalloped edge
  for (let i = 0; i < 8; i++) {
    const sx = x - 4 + i * 22.5;
    poly(c, [[sx, 292], [sx + 11, 240], [sx + 33.5, 240], [sx + 22.5, 292]], i % 2 ? awningB : awningA);
    circ(c, sx + 11.25, 292, 11.25, i % 2 ? awningB : awningA);
  }
  rect(c, x - 4, 236, 180, 7, "#2c1740");
  // counter
  rr(c, x, 348, 172, 92, 6); c.fillStyle = "#7a4a26"; c.fill();
  for (let i = 0; i < 4; i++) line(c, x + 4, 372 + i * 18, x + 168, 372 + i * 18, "rgba(60,32,12,.55)", 2);
  rect(c, x - 4, 340, 180, 12, "#9a6535");
}

function paintMarket(c, d) {
  rect(c, 0, 0, 600, 500, grad(c, 0, 500, [[0, "#191238"], [0.55, "#47255e"], [0.8, "#7c3358"], [1, "#33203f"]]));
  for (const [x, y, r] of scatter(41, 70, 6, 594, 8, 210)) circ(c, x, y, 1 + r * 1.8, "rgba(255,246,220,.8)");
  // moon: crescent in the original, full and grinning in the copy
  glowDot(c, 512, 64, 30, "#ffeec2", "rgba(255,220,150,.30)");
  if (d.has("moon")) {
    circ(c, 503, 58, 4, "#4a3a20"); circ(c, 521, 58, 4, "#4a3a20");
    c.beginPath(); c.arc(512, 68, 11, 0.25, Math.PI - 0.25);
    c.strokeStyle = "#4a3a20"; c.lineWidth = 3.5; c.stroke();
    circ(c, 496, 72, 5, "rgba(255,150,150,.65)"); circ(c, 528, 72, 5, "rgba(255,150,150,.65)");
  } else {
    circ(c, 528, 52, 27, "#47255e");
  }
  // rooftops behind the stalls, windows lit
  const roofs = [[-10, 210, 130], [105, 178, 120], [385, 186, 125], [495, 222, 120]];
  for (const [x, y, w] of roofs) {
    rect(c, x, y, w, 400 - y, "#241640");
    poly(c, [[x - 6, y], [x + w / 2, y - 34], [x + w + 6, y]], "#1a0f33");
    for (let wy = y + 22; wy < 372; wy += 34)
      for (let wx = x + 14; wx < x + w - 12; wx += 30)
        if ((wx * 7 + wy * 13) % 5 !== 0) rect(c, wx, wy, 13, 17, "rgba(255,196,96,.9)");
  }
  stringLights(c, 66, 46, 30, 6.5, d.has("bulb") ? 8 : -1);
  stringLights(c, 128, 112, 24, 5, -1);
  // the big center lantern
  line(c, 300, 92, 300, 118, "#140c28", 3);
  const lampCol = d.has("lantern") ? "#17b8a6" : "#e83a4e";
  ell(c, 300, 152, 27, 34, lampCol);
  for (const dx of [-16, -8, 0, 8, 16])
    ell(c, 300 + dx, 152, Math.max(3, 27 - Math.abs(dx) * 1.15), 33, "rgba(0,0,0,0)");
  c.strokeStyle = "rgba(90,10,20,.45)"; c.lineWidth = 2;
  for (const dx of [-17, 0, 17]) { c.beginPath(); c.ellipse(300, 152, Math.abs(dx) + 4, 33, 0, 0, Math.PI * 2); c.stroke(); }
  rect(c, 286, 114, 28, 9, "#8a5a1e"); rect(c, 286, 181, 28, 9, "#8a5a1e");
  star(c, 300, 152, 11, "#ffe9b8");
  line(c, 300, 190, 300, 202, "#ffd97a", 3);
  // stalls
  stall(c, 24, "NOODLES", "#e83a4e", "#fff1d6");
  stall(c, 214, "TEA & BUNS", d.has("awning") ? "#7b4fd0" : "#e83a4e", "#fff1d6");
  stall(c, 404, "FRUIT", "#1f9d8a", "#fff1d6");
  if (!d.has("sign-star")) star(c, 168, 214, 12, "#ffd97a");
  star(c, 548, 214, 12, "#ffd97a");
  // pickle jars on the noodle counter (middle one vanishes)
  const jarCols = ["#7ac74f", "#e8a13a", "#c74f6d"];
  [58, 92, 126].forEach((jx, i) => {
    if (i === 1 && d.has("jar")) return;
    rr(c, jx - 13, 306, 26, 36, 6); c.fillStyle = jarCols[i]; c.fill();
    rect(c, jx - 14, 300, 28, 9, "#5b3a22");
    circ(c, jx - 5, 320, 4, "rgba(255,255,255,.5)");
  });
  // steaming pot on the tea counter
  ell(c, 262, 334, 30, 13, "#3c4458"); rect(c, 232, 318, 60, 18, "#525d78");
  ell(c, 262, 318, 30, 8, "#f2c14e");
  const swirls = d.has("steam") ? [0] : [-16, 0, 16];
  c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 4; c.lineCap = "round";
  for (const dx of swirls) {
    c.beginPath();
    c.moveTo(262 + dx, 308);
    c.bezierCurveTo(250 + dx, 296, 274 + dx, 292, 262 + dx, 280);
    c.stroke();
  }
  // buns in a bamboo steamer + teapot
  ell(c, 330, 336, 34, 12, "#c99a5b"); rect(c, 296, 322, 68, 15, "#e0b878");
  for (const bx of [312, 330, 348]) ell(c, bx, 320, 11, 8, "#fff6e3");
  ell(c, 452, 328, 20, 15, "#2e7fb8");
  poly(c, [[468, 322], [486, 312], [470, 334]], "#2e7fb8");
  c.beginPath(); c.arc(434, 326, 10, Math.PI * 0.5, Math.PI * 1.6);
  c.strokeStyle = "#2e7fb8"; c.lineWidth = 5; c.stroke();
  circ(c, 452, 312, 5, "#ffd97a");
  // fruit pyramid on the fruit counter (always apples; the crate swaps)
  const fruitCol = d.has("fruit") ? "#f28c28" : "#e83a4e";
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 4 - row; i++) {
      const fx = 508 + i * 24 + row * 12, fy = 332 - row * 19;
      circ(c, fx, fy, 12, "#e83a4e");
      ell(c, fx + 4, fy - 12, 6, 3.5, "#3fbf6f", -0.6);
    }
  // cobbled ground, rug, crates
  rect(c, 0, 440, 600, 60, "#2c1b3d");
  for (const [x, y, r] of scatter(97, 46, 8, 592, 448, 494))
    ell(c, x, y, 13 + r * 9, 5.5, "rgba(150,120,200,.20)");
  poly(c, [[196, 500], [238, 452], [372, 452], [414, 500]], "#8a2b4a");
  poly(c, [[222, 500], [252, 462], [358, 462], [388, 500]], "#c74f6d");
  rr(c, 40, 440, 104, 46, 5); c.fillStyle = "#8a5a2e"; c.fill();
  line(c, 40, 456, 144, 456, "rgba(60,32,12,.6)", 3); line(c, 40, 472, 144, 472, "rgba(60,32,12,.6)", 3);
  for (const fx of [62, 92, 122]) { circ(c, fx, 438, 15, fruitCol); ell(c, fx + 5, 424, 7, 4, "#3fbf6f", -0.6); }
  // cat on a crate, bow and all
  rr(c, 438, 438, 110, 48, 5); c.fillStyle = "#8a5a2e"; c.fill();
  line(c, 438, 454, 548, 454, "rgba(60,32,12,.6)", 3); line(c, 438, 470, 548, 470, "rgba(60,32,12,.6)", 3);
  c.beginPath(); c.arc(528, 424, 17, -0.4, Math.PI * 0.9);
  c.strokeStyle = "#f2a541"; c.lineWidth = 9; c.stroke();
  ell(c, 492, 422, 31, 24, "#f2a541");
  ell(c, 492, 430, 17, 14, "#ffe3ba");
  circ(c, 492, 388, 21, "#f2a541");
  poly(c, [[476, 376], [472, 356], [490, 368]], "#f2a541");
  poly(c, [[508, 376], [512, 356], [494, 368]], "#f2a541");
  poly(c, [[478, 372], [476, 362], [486, 368]], "#ffb3c8");
  poly(c, [[506, 372], [508, 362], [498, 368]], "#ffb3c8");
  circ(c, 484, 388, 3.2, "#33241a"); circ(c, 500, 388, 3.2, "#33241a");
  poly(c, [[488, 395], [496, 395], [492, 400]], "#e86a8a");
  if (!d.has("cat-bow")) {
    poly(c, [[510, 368], [526, 358], [524, 376]], "#ff5d8f");
    poly(c, [[510, 368], [496, 356], [494, 374]], "#ff5d8f");
    circ(c, 510, 367, 5, "#d92b63");
  }
  // stools and a barrel for depth
  for (const sx of [168, 386]) { rect(c, sx, 452, 34, 8, "#c74f6d"); rect(c, sx + 4, 460, 6, 26, "#7a2b44"); rect(c, sx + 24, 460, 6, 26, "#7a2b44"); }
  ell(c, 572, 452, 20, 8, "#9a6535"); rect(c, 552, 452, 40, 38, "#7a4a26"); ell(c, 572, 490, 20, 8, "#5b3a22");
}

function paintRobotBay(c, d) {
  rect(c, 0, 0, 600, 500, grad(c, 0, 500, [[0, "#123a44"], [0.7, "#17505c"], [1, "#0d2b33"]]));
  for (let x = 0; x <= 600; x += 100) line(c, x, 0, x, 420, "rgba(255,255,255,.07)", 2);
  for (let y = 0; y <= 420; y += 84) line(c, 0, y, 600, y, "rgba(255,255,255,.07)", 2);
  rect(c, 0, 420, 600, 80, "#0a2229");
  for (let x = -40; x < 640; x += 56) line(c, x, 500, x + 34, 420, "rgba(122,224,195,.16)", 3);
  // round window with a ringed planet
  circ(c, 452, 128, 84, "#0b1e3a");
  for (const [x, y, r] of scatter(7, 34, 386, 518, 62, 194))
    if (Math.hypot(x - 452, y - 128) < 78) circ(c, x, y, 1 + r * 1.6, "#dff4ff");
  circ(c, 452, 128, 34, "#e88bb0");
  ell(c, 440, 116, 20, 9, "rgba(255,255,255,.35)", -0.5);
  if (!d.has("planet-ring")) {
    c.beginPath(); c.ellipse(452, 128, 62, 16, -0.28, 0, Math.PI * 2);
    c.strokeStyle = "#ffd97a"; c.lineWidth = 7; c.stroke();
  }
  c.beginPath(); c.arc(452, 128, 84, 0, Math.PI * 2);
  c.strokeStyle = "#c96a2e"; c.lineWidth = 12; c.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    circ(c, 452 + Math.cos(a) * 84, 128 + Math.sin(a) * 84, 5, "#ffd97a");
  }
  // hanging lamp
  line(c, 104, 0, 104, 34, "#08181d", 4);
  poly(c, [[74, 72], [90, 34], [118, 34], [134, 72]], d.has("lamp") ? "#e83a4e" : "#f2a541");
  glowDot(c, 104, 80, 9, "#fff3c4", "rgba(255,210,110,.4)");
  // pegboard of tools
  rr(c, 30, 104, 158, 208, 10); c.fillStyle = "#7a4a26"; c.fill();
  c.strokeStyle = "#4a2c14"; c.lineWidth = 4; c.stroke();
  for (let py = 122; py < 300; py += 22)
    for (let px = 46; px < 180; px += 22) circ(c, px, py, 2.4, "rgba(40,20,8,.6)");
  if (d.has("tool")) { // hammer where the wrench hung
    rect(c, 74, 150, 11, 58, "#c99a5b");
    rr(c, 56, 128, 48, 24, 6); c.fillStyle = "#9fb4c4"; c.fill();
  } else { // wrench
    rect(c, 74, 158, 11, 52, "#9fb4c4");
    c.beginPath(); c.arc(80, 142, 17, 0.7, Math.PI * 2 - 0.7);
    c.strokeStyle = "#9fb4c4"; c.lineWidth = 11; c.stroke();
  }
  // screwdriver, pliers, saw, spare gear
  rect(c, 128, 140, 7, 42, "#c8d6e2"); rr(c, 122, 182, 19, 30, 8); c.fillStyle = "#e83a4e"; c.fill();
  line(c, 66, 244, 52, 282, "#e86a2e", 9); line(c, 84, 244, 98, 282, "#e86a2e", 9);
  circ(c, 75, 240, 9, "#9fb4c4");
  poly(c, [[118, 238], [172, 252], [172, 266], [118, 262]], "#c8d6e2");
  rr(c, 106, 232, 18, 36, 6); c.fillStyle = "#5b3a22"; c.fill();
  gear(c, 150, 292, 15, "#ffd97a");
  // rocket poster
  rr(c, 44, 330, 104, 128, 6); c.fillStyle = "#f4ead2"; c.fill();
  c.strokeStyle = "#c96a2e"; c.lineWidth = 4; c.stroke();
  rect(c, 54, 340, 84, 82, "#1b2a5e");
  if (d.has("poster")) {
    circ(c, 96, 366, 15, "#ffeec2"); circ(c, 106, 360, 13, "#1b2a5e");
  } else star(c, 96, 366, 16, "#ffd97a");
  poly(c, [[88, 414], [96, 384], [104, 414]], "#e8eef4");
  poly(c, [[88, 414], [78, 424], [90, 424]], "#e83a4e");
  poly(c, [[104, 414], [114, 424], [102, 424]], "#e83a4e");
  circ(c, 96, 402, 5, "#2e7fb8");
  text(c, "FIX IT!", 96, 442, 17, "#7a3b12", "center", "'Trebuchet MS', sans-serif");
  // the big robot, mid-repair
  line(c, 268, 122, 268, 96, "#9fb4c4", 5);
  if (!d.has("antenna")) glowDot(c, 268, 90, 10, "#ff5d73", "rgba(255,90,115,.45)");
  rr(c, 208, 122, 120, 92, 34); c.fillStyle = "#dfe9f2"; c.fill();
  c.strokeStyle = "#7d94a8"; c.lineWidth = 4; c.stroke();
  rr(c, 224, 140, 88, 54, 24); c.fillStyle = "#16324a"; c.fill();
  const eyeCol = d.has("eyes") ? "#ff5d73" : "#3ae0c8";
  glowDot(c, 248, 164, 9, eyeCol, "rgba(90,230,210,.35)");
  glowDot(c, 288, 164, 9, eyeCol, "rgba(90,230,210,.35)");
  c.beginPath(); c.arc(268, 176, 13, 0.3, Math.PI - 0.3);
  c.strokeStyle = eyeCol; c.lineWidth = 4; c.stroke();
  circ(c, 204, 168, 13, "#f2a541"); circ(c, 332, 168, 13, "#f2a541");
  // raised arm holding a gear, resting arm with a claw
  line(c, 330, 252, 392, 196, "#9fb4c4", 17);
  gear(c, 404, 184, 26, "#ffd97a");
  line(c, 206, 252, 158, 318, "#9fb4c4", 17);
  circ(c, 154, 326, 15, "#c96a2e");
  line(c, 146, 338, 134, 356, "#c96a2e", 8); line(c, 162, 338, 174, 356, "#c96a2e", 8);
  // torso with chest lights
  rr(c, 202, 222, 132, 128, 26); c.fillStyle = "#f2a541"; c.fill();
  c.strokeStyle = "#b96f1e"; c.lineWidth = 4; c.stroke();
  rr(c, 224, 240, 88, 52, 14); c.fillStyle = "#16324a"; c.fill();
  const lights = d.has("chest-lights") ? [-24, 24] : [-26, 0, 26];
  lights.forEach((dx, i) => glowDot(c, 268 + dx, 266, 9, ["#3ae0c8", "#ffd97a", "#ff8fab"][i], "rgba(255,220,140,.3)"));
  for (let i = 0; i < 3; i++) rect(c, 238, 306 + i * 13, 60, 6, "rgba(90,50,10,.5)");
  star(c, 268, 338, 9, "#fff3c4");
  // wheeled base
  poly(c, [[216, 350], [320, 350], [338, 398], [198, 398]], "#7d94a8");
  circ(c, 232, 412, 21, "#22303c"); circ(c, 232, 412, 9, "#c8d6e2");
  circ(c, 304, 412, 21, "#22303c"); circ(c, 304, 412, 9, "#c8d6e2");
  // shelf of spare parts + control panel with gauge
  rect(c, 404, 252, 172, 10, "#5b3a22");
  rr(c, 416, 214, 34, 38, 8); c.fillStyle = "#dfe9f2"; c.fill();
  circ(c, 427, 230, 4, "#16324a"); circ(c, 439, 230, 4, "#16324a");
  gear(c, 482, 232, 19, "#7ae0c3");
  rr(c, 516, 208, 26, 44, 6); c.fillStyle = "#e86a2e"; c.fill();
  circ(c, 529, 222, 6, "#ffd97a");
  rr(c, 428, 286, 132, 104, 12); c.fillStyle = "#1d4450"; c.fill();
  c.strokeStyle = "#3ae0c8"; c.lineWidth = 3; c.stroke();
  circ(c, 472, 330, 30, "#f4ead2");
  c.beginPath(); c.arc(472, 330, 30, 0, Math.PI * 2); c.strokeStyle = "#7a3b12"; c.lineWidth = 4; c.stroke();
  for (let i = 0; i <= 4; i++) {
    const a = Math.PI * 0.75 + i * Math.PI * 0.375;
    line(c, 472 + Math.cos(a) * 21, 330 + Math.sin(a) * 21, 472 + Math.cos(a) * 27, 330 + Math.sin(a) * 27, "#7a3b12", 3);
  }
  const needleA = d.has("gauge") ? -0.5 : -2.35;
  line(c, 472, 330, 472 + Math.cos(needleA) * 23, 330 + Math.sin(needleA) * 23, "#d92b47", 4.5);
  circ(c, 472, 330, 5, "#33241a");
  [516, 538].forEach((bx, i) => circ(c, bx, 318, 9, i ? "#3ae0c8" : "#ff5d73"));
  rect(c, 508, 344, 40, 10, "#ffd97a");
  // little helper bot
  ell(c, 478, 436, 34, 26, "#7ae0c3");
  circ(c, 478, 402, 21, "#dfe9f2");
  circ(c, 470, 402, 4.5, "#16324a"); circ(c, 486, 402, 4.5, "#16324a");
  c.beginPath(); c.arc(478, 408, 8, 0.3, Math.PI - 0.3);
  c.strokeStyle = "#16324a"; c.lineWidth = 3; c.stroke();
  line(c, 478, 381, 478, 368, "#9fb4c4", 4);
  star(c, 478, 362, 8, "#ffd97a");
  circ(c, 478, 462, 17, d.has("bot-wheel") ? "#e83a4e" : "#22303c");
  circ(c, 478, 462, 7, "#c8d6e2");
  // toolbox and scattered bolts
  rr(c, 196, 446, 84, 38, 8); c.fillStyle = "#d92b47"; c.fill();
  c.beginPath(); c.arc(238, 446, 20, Math.PI, 0); c.strokeStyle = "#7c1226"; c.lineWidth = 6; c.stroke();
  rect(c, 228, 458, 20, 12, "#ffd97a");
  for (const [x, y] of [[352, 462], [378, 476], [330, 482], [540, 478]]) circ(c, x, y, 5, "#9fb4c4");
}

function gear(c, x, y, r, fill) {
  c.save(); c.translate(x, y);
  for (let i = 0; i < 8; i++) {
    c.rotate(Math.PI / 4);
    rect(c, -r * 0.22, -r * 1.18, r * 0.44, r * 0.42, fill);
  }
  circ(c, 0, 0, r * 0.86, fill);
  circ(c, 0, 0, r * 0.36, "#123a44");
  c.restore();
}

function fish(c, x, y, s, body, stripe, flip = 1) {
  c.save(); c.translate(x, y); c.scale(flip * s, s);
  ell(c, 0, 0, 22, 12, body);
  poly(c, [[-20, 0], [-34, -12], [-34, 12]], body);
  if (stripe) { ell(c, 2, 0, 6, 11.5, stripe); ell(c, -10, 0, 4, 10, stripe); }
  circ(c, 13, -3, 3, "#10233a");
  c.restore();
}
function coralBranch(c, x, y, s, col) {
  c.strokeStyle = col; c.lineCap = "round";
  const twig = (bx, by, ang, len, w) => {
    if (len < 9) { circ(c, bx, by, w * 0.8, col); return; }
    const nx = bx + Math.cos(ang) * len, ny = by + Math.sin(ang) * len;
    line(c, bx, by, nx, ny, col, w);
    twig(nx, ny, ang - 0.45, len * 0.72, w * 0.75);
    twig(nx, ny, ang + 0.4, len * 0.72, w * 0.75);
  };
  twig(x, y, -Math.PI / 2, 34 * s, 11 * s);
}
function seaweed(c, x, y, h, col, sway) {
  c.beginPath(); c.moveTo(x, y);
  c.bezierCurveTo(x + sway, y - h * 0.35, x - sway, y - h * 0.7, x + sway * 0.6, y - h);
  c.strokeStyle = col; c.lineWidth = 9; c.lineCap = "round"; c.stroke();
}

function paintReef(c, d) {
  rect(c, 0, 0, 600, 500, grad(c, 0, 500, [[0, "#1a7fa8"], [0.55, "#11618c"], [1, "#0a3d63"]]));
  for (const [x, w] of [[70, 90], [250, 120], [450, 80]])
    poly(c, [[x, 0], [x + w, 0], [x + w + 130, 500], [x + 60, 500]], "rgba(190,240,255,.10)");
  for (const [x, y, r] of scatter(23, 40, 8, 592, 14, 420)) {
    c.beginPath(); c.arc(x, y, 2 + r * 4, 0, Math.PI * 2);
    c.strokeStyle = "rgba(210,245,255,.5)"; c.lineWidth = 1.6; c.stroke();
  }
  // sandy floor with shells
  ell(c, 300, 545, 380, 120, "#e8cf96");
  for (const [x, y, r] of scatter(31, 26, 14, 586, 446, 492))
    ell(c, x, y, 5 + r * 7, 3.5, "rgba(180,140,80,.5)");
  // jellyfish
  const jellyCol = d.has("jellyfish") ? "#9b5de5" : "#ff8fab";
  c.beginPath(); c.arc(92, 104, 40, Math.PI, 0); c.closePath();
  c.fillStyle = jellyCol; c.fill();
  ell(c, 78, 84, 15, 9, "rgba(255,255,255,.45)", -0.5);
  circ(c, 80, 98, 4, "#33203f"); circ(c, 104, 98, 4, "#33203f");
  c.strokeStyle = jellyCol; c.lineWidth = 6; c.lineCap = "round";
  for (const dx of [-30, -15, 0, 15, 30]) {
    c.beginPath(); c.moveTo(92 + dx, 106);
    c.bezierCurveTo(92 + dx - 9, 132, 92 + dx + 9, 148, 92 + dx - 4, 176);
    c.stroke();
  }
  // turtle cruising by
  ell(c, 128, 216, 26, 11, "#3f9d6f", 0.7);
  ell(c, 282, 216, 26, 11, "#3f9d6f", -0.7);
  ell(c, 205, 192, 78, 52, "#2e7d5b");
  ell(c, 205, 186, 64, 42, "#43a873");
  const spots = [[-34, -12], [0, -22], [34, -12], [-18, 12], [18, 12], [0, -2]];
  spots.forEach(([dx, dy], i) => {
    if (i === 5 && d.has("turtle-spot")) return;
    ell(c, 205 + dx, 186 + dy, 15, 11, "#2e7d5b");
  });
  circ(c, 292, 178, 19, "#57b984");
  circ(c, 298, 172, 3.5, "#10233a");
  c.beginPath(); c.arc(296, 182, 7, 0.2, Math.PI * 0.8);
  c.strokeStyle = "#1d5c3f"; c.lineWidth = 3; c.stroke();
  // school of fish, one loses its stripes
  const school = [[392, 84], [446, 66], [498, 88], [420, 128], [478, 122], [532, 132], [452, 168]];
  school.forEach(([x, y], i) => {
    const sneaky = i === 3 && d.has("fish-stripes");
    fish(c, x, y, 0.92, i % 2 ? "#f2a541" : "#ffd94d", sneaky ? null : "#e86a2e", -1);
  });
  fish(c, 120, 300, 1.05, "#4dc9e8", "#1a7fa8", 1);
  fish(c, 196, 336, 0.8, "#ff8fab", "#d94f7a", 1);
  // seahorse by the coral tower
  const horseCol = d.has("seahorse") ? "#ff5d8f" : "#f2c14e";
  c.strokeStyle = horseCol; c.lineCap = "round";
  c.beginPath(); c.moveTo(528, 218);
  c.bezierCurveTo(506, 244, 552, 262, 534, 292);
  c.bezierCurveTo(522, 314, 548, 322, 556, 306);
  c.lineWidth = 17; c.stroke();
  circ(c, 530, 208, 15, horseCol);
  poly(c, [[540, 200], [564, 208], [540, 216]], horseCol);
  circ(c, 532, 204, 3.5, "#33241a");
  poly(c, [[516, 196], [508, 178], [526, 188]], horseCol);
  ell(c, 512, 252, 15, 8, "rgba(255,255,255,.4)", 0.8);
  // coral gardens left and right
  coralBranch(c, 58, 452, 1.15, "#ff7a59");
  coralBranch(c, 118, 458, 0.8, "#ff8fab");
  coralBranch(c, 548, 456, 1.0, "#c77dff");
  coralBranch(c, 496, 462, 0.7, "#ff7a59");
  seaweed(c, 160, 470, 120, "#1f9d6f", 16);
  seaweed(c, 186, 474, 88, "#2fbf8f", -12);
  seaweed(c, 428, 472, 104, "#1f9d6f", -15);
  // anemone whose tentacles change colour
  const anemCol = d.has("anemone") ? "#17b8a6" : "#ff5d8f";
  ell(c, 64, 392, 34, 17, "#8a3b6d");
  c.strokeStyle = anemCol; c.lineWidth = 6; c.lineCap = "round";
  for (let i = 0; i < 9; i++) {
    const ax = 38 + i * 6.5;
    c.beginPath(); c.moveTo(ax, 384);
    c.quadraticCurveTo(ax + (i % 2 ? 7 : -7), 362, ax + (i % 2 ? 3 : -3), 348);
    c.stroke();
    circ(c, ax + (i % 2 ? 3 : -3), 348, 4, anemCol);
  }
  // treasure chest, gem on the lid swaps colour
  rr(c, 262, 424, 116, 52, 8); c.fillStyle = "#7a4a26"; c.fill();
  c.beginPath(); c.arc(320, 426, 58, Math.PI, 0); c.closePath();
  c.fillStyle = "#96602f"; c.fill();
  rect(c, 262, 420, 116, 10, "#ffd94d");
  rect(c, 310, 392, 20, 84, "#ffd94d");
  rr(c, 306, 432, 28, 30, 6); c.fillStyle = "#c9962e"; c.fill();
  circ(c, 320, 444, 6, "#33241a");
  star(c, 320, 404, 15, d.has("gem") ? "#2fd47a" : "#e83a4e");
  for (const [x, y] of [[246, 472], [272, 482], [378, 474], [398, 484]]) circ(c, x, y, 9, "#ffd94d");
  // bubbles rising from the chest (fewer in the copy)
  const bubbleYs = d.has("bubbles") ? [352, 318] : [362, 332, 304, 278, 254];
  bubbleYs.forEach((by, i) => {
    c.beginPath(); c.arc(392 + (i % 2) * 14, by, 7 + (i % 3) * 3, 0, Math.PI * 2);
    c.strokeStyle = "rgba(220,250,255,.9)"; c.lineWidth = 2.5; c.stroke();
    circ(c, 388 + (i % 2) * 14, by - 4, 2.4, "rgba(255,255,255,.9)");
  });
  // starfish and a clam whose pearl goes missing
  star(c, 140, 464, 24, d.has("starfish") ? "#4dc9e8" : "#f28c28", -Math.PI / 2 + 0.3);
  circ(c, 140, 464, 5, "rgba(255,255,255,.65)");
  ell(c, 492, 462, 36, 16, "#c77dff");
  c.beginPath(); c.ellipse(492, 448, 36, 18, 0, Math.PI, 0); c.closePath();
  c.fillStyle = "#e0aaff"; c.fill();
  if (!d.has("pearl")) glowDot(c, 492, 450, 11, "#ffffff", "rgba(255,255,255,.5)");
}

function balloon(c, x, y, s, cols, dots) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.save();
  c.beginPath(); c.ellipse(0, 0, 52, 62, 0, 0, Math.PI * 2); c.clip();
  for (let i = 0; i < 6; i++) rect(c, -52 + i * 17.4, -64, 17.4, 132, cols[i % cols.length]);
  ell(c, -18, -26, 15, 30, "rgba(255,255,255,.28)", 0.35);
  c.restore();
  c.beginPath(); c.ellipse(0, 0, 52, 62, 0, 0, Math.PI * 2);
  c.strokeStyle = "rgba(70,35,60,.35)"; c.lineWidth = 2.5; c.stroke();
  if (dots) for (const [dx, dy] of [[-26, -26], [24, -34], [0, 6], [-30, 22], [28, 18]])
    circ(c, dx, dy, 8, "rgba(255,255,255,.85)");
  line(c, -30, 52, -16, 92, "#5b3a22", 3); line(c, 30, 52, 16, 92, "#5b3a22", 3);
  rr(c, -19, 90, 38, 28, 5); c.fillStyle = "#a06a35"; c.fill();
  line(c, -19, 100, 19, 100, "rgba(60,32,12,.6)", 3);
  circ(c, 0, 84, 9, "#f2c49b");
  c.restore();
}
function cloud(c, x, y, s, col) {
  ell(c, x, y, 44 * s, 20 * s, col);
  ell(c, x - 30 * s, y + 6 * s, 30 * s, 15 * s, col);
  ell(c, x + 32 * s, y + 6 * s, 32 * s, 16 * s, col);
  ell(c, x + 2 * s, y - 13 * s, 28 * s, 18 * s, col);
}

function paintSkyHarbor(c, d) {
  rect(c, 0, 0, 600, 500, grad(c, 0, 500, [[0, "#7ec8e8"], [0.45, "#bfe3f2"], [0.75, "#ffd9a8"], [1, "#ffb98a"]]));
  // sun, rays trimmed in the copy
  const rays = d.has("sun-rays") ? 6 : 12;
  c.strokeStyle = "#ffb84d"; c.lineCap = "round";
  for (let i = 0; i < rays; i++) {
    const a = (i * Math.PI * 2) / rays + 0.26;
    line(c, 96 + Math.cos(a) * 46, 96 + Math.sin(a) * 46, 96 + Math.cos(a) * 64, 96 + Math.sin(a) * 64, "#ffb84d", 7);
  }
  glowDot(c, 96, 96, 38, "#ffd94d", "rgba(255,200,80,.45)");
  circ(c, 84, 90, 4.5, "#8a5a1e"); circ(c, 108, 90, 4.5, "#8a5a1e");
  c.beginPath(); c.arc(96, 100, 14, 0.3, Math.PI - 0.3);
  c.strokeStyle = "#8a5a1e"; c.lineWidth = 4; c.stroke();
  cloud(c, 238, 74, 0.9, "rgba(255,255,255,.92)");
  cloud(c, 516, 62, 0.75, "rgba(255,255,255,.9)");
  cloud(c, 96, 300, 0.8, "rgba(255,244,230,.85)");
  cloud(c, 540, 356, 0.9, "rgba(255,244,230,.85)");
  // birds, one missing from the flock
  const birds = [[356, 66], [392, 84], [428, 62], [382, 112], [420, 104]];
  birds.forEach(([x, y], i) => {
    if (i === 1 && d.has("bird")) return;
    c.beginPath();
    c.arc(x - 9, y, 9, Math.PI * 1.15, Math.PI * 1.95);
    c.arc(x + 9, y, 9, Math.PI * 1.05, Math.PI * 1.85);
    c.strokeStyle = "#33506e"; c.lineWidth = 3.5; c.stroke();
  });
  // balloons
  balloon(c, 150, 196, 1.0, d.has("balloon-stripe") ? ["#17b8a6", "#fff1d6"] : ["#e83a4e", "#fff1d6"], false);
  balloon(c, 478, 150, 0.72, ["#7b4fd0", "#ffd94d"], !d.has("balloon-dots"));
  balloon(c, 84, 392, 0.5, ["#f28c28", "#fff1d6"], true);
  // airship with portholes
  ell(c, 448, 272, 86, 34, "#e86a2e");
  ell(c, 448, 262, 86, 26, "#f28c4d");
  poly(c, [[524, 248], [556, 224], [556, 262]], "#c74f2e");
  poly(c, [[524, 292], [556, 316], [556, 280]], "#c74f2e");
  rect(c, 404, 300, 88, 22, "#7a4a26");
  const ports = d.has("portholes") ? [418, 448, 478] : [406, 434, 462, 490];
  for (const px of ports) { circ(c, px, 272, 9, "#bfe9ff"); circ(c, px, 272, 9, "rgba(0,0,0,0)"); }
  star(c, 380, 272, 13, "#fff1d6");
  // clock tower in the middle
  rect(c, 262, 238, 76, 262, "#e8d9c0");
  rect(c, 262, 238, 76, 262, "rgba(160,110,70,.18)");
  for (let y = 330; y < 490; y += 36) line(c, 262, y, 338, y, "rgba(160,110,70,.4)", 2.5);
  poly(c, [[248, 242], [300, 158], [352, 242]], "#33506e");
  line(c, 300, 158, 300, 122, "#33506e", 4);
  poly(c, [[300, 122], [336, 132], [300, 144]], d.has("tower-flag") ? "#17b8a6" : "#e83a4e");
  circ(c, 300, 282, 40, "#fff8ea");
  c.beginPath(); c.arc(300, 282, 40, 0, Math.PI * 2);
  c.strokeStyle = "#7a4a26"; c.lineWidth = 6; c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    circ(c, 300 + Math.cos(a) * 31, 282 + Math.sin(a) * 31, i % 3 === 0 ? 4 : 2.4, "#7a4a26");
  }
  const hourA = d.has("clock") ? Math.PI * 0.62 : -Math.PI * 0.42;
  line(c, 300, 282, 300 + Math.cos(hourA) * 20, 282 + Math.sin(hourA) * 20, "#33241a", 6);
  line(c, 300, 282, 300 + Math.cos(-Math.PI / 2) * 29, 282 + Math.sin(-Math.PI / 2) * 29, "#33241a", 4);
  circ(c, 300, 282, 5, "#d92b47");
  rr(c, 282, 356, 36, 52, 16); c.fillStyle = "#33506e"; c.fill();
  rr(c, 284, 448, 32, 52, 14); c.fillStyle = "#7a4a26"; c.fill();
  // rooftops either side
  const houses = [[-6, 404, 150, "#c74f6d"], [132, 428, 128, "#e88b4d"], [340, 424, 132, "#4d8ac7"], [462, 398, 144, "#c74f6d"]];
  for (const [x, y, w, roof] of houses) {
    rect(c, x, y, w, 500 - y, "#f2e2c8");
    poly(c, [[x - 8, y], [x + w / 2, y - 44], [x + w + 8, y]], roof);
    for (let wx = x + 18; wx < x + w - 16; wx += 38) {
      const lit = !(d.has("window") && wx === 150);
      rect(c, wx, y + 22, 20, 26, lit ? "#ffd94d" : "#33506e");
      line(c, wx + 10, y + 22, wx + 10, y + 48, "rgba(90,60,30,.6)", 2.5);
    }
  }
  // chimney with smoke puffs
  rect(c, 510, 340, 24, 42, "#9a5a4a");
  rect(c, 505, 332, 34, 12, "#7a4438");
  if (!d.has("smoke")) {
    circ(c, 522, 314, 12, "rgba(255,255,255,.9)");
    circ(c, 536, 292, 16, "rgba(255,255,255,.8)");
    circ(c, 556, 266, 21, "rgba(255,255,255,.65)");
  }
  // bunting from the tower to the roofs
  for (const [x1, y1, x2, y2] of [[266, 330, 150, 392], [334, 330, 452, 390]]) {
    c.beginPath(); c.moveTo(x1, y1);
    c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 26, x2, y2);
    c.strokeStyle = "rgba(70,45,30,.7)"; c.lineWidth = 2.5; c.stroke();
    const cols = ["#e83a4e", "#ffd94d", "#17b8a6", "#7b4fd0", "#f28c28"];
    for (let i = 1; i < 6; i++) {
      const t = i / 6;
      const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
      const by = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + 26) + t * t * y2;
      poly(c, [[bx - 9, by], [bx + 9, by], [bx, by + 20]], cols[i % cols.length]);
    }
  }
}

export const SCENES = [
  {
    id: "market", name: "Lantern Market", short: "Night market", seconds: 180, paint: paintMarket,
    diffs: [
      { id: "moon", x: 512, y: 64, r: 44, label: "the moon grew a grin" },
      { id: "lantern", x: 300, y: 152, r: 42, label: "the big lantern turned teal" },
      { id: "sign-star", x: 168, y: 214, r: 28, label: "the noodle sign lost its star" },
      { id: "awning", x: 300, y: 264, r: 46, label: "the tea awning turned purple" },
      { id: "bulb", x: 392, y: 112, r: 30, label: "a string bulb went out" },
      { id: "jar", x: 92, y: 322, r: 30, label: "a pickle jar vanished" },
      { id: "steam", x: 262, y: 300, r: 30, label: "the soup stopped steaming" },
      { id: "fruit", x: 92, y: 440, r: 40, label: "apples became oranges" },
      { id: "cat-bow", x: 508, y: 368, r: 30, label: "the cat lost its bow" },
    ],
  },
  {
    id: "robot", name: "Robot Repair Bay", short: "Robot bay", seconds: 165, paint: paintRobotBay,
    diffs: [
      { id: "antenna", x: 268, y: 90, r: 30, label: "the antenna ball is gone" },
      { id: "eyes", x: 268, y: 166, r: 40, label: "the robot's eyes turned red" },
      { id: "chest-lights", x: 268, y: 266, r: 40, label: "a chest light went dark" },
      { id: "tool", x: 80, y: 162, r: 38, label: "a hammer replaced the wrench" },
      { id: "planet-ring", x: 452, y: 128, r: 58, label: "the planet lost its ring" },
      { id: "gauge", x: 472, y: 330, r: 36, label: "the gauge needle jumped" },
      { id: "lamp", x: 104, y: 58, r: 38, label: "the lamp shade turned red" },
      { id: "poster", x: 96, y: 366, r: 34, label: "the poster star became a moon" },
      { id: "bot-wheel", x: 478, y: 462, r: 30, label: "the helper bot got a red wheel" },
    ],
  },
  {
    id: "reef", name: "Coral Reef", short: "Coral reef", seconds: 150, paint: paintReef,
    diffs: [
      { id: "jellyfish", x: 92, y: 118, r: 52, label: "the jellyfish turned purple" },
      { id: "turtle-spot", x: 205, y: 184, r: 44, label: "the turtle lost a shell spot" },
      { id: "fish-stripes", x: 420, y: 128, r: 38, label: "a fish lost its stripes" },
      { id: "seahorse", x: 530, y: 252, r: 44, label: "the seahorse turned pink" },
      { id: "anemone", x: 64, y: 368, r: 42, label: "the anemone turned teal" },
      { id: "gem", x: 320, y: 404, r: 32, label: "the chest gem turned green" },
      { id: "bubbles", x: 396, y: 306, r: 44, label: "bubbles went missing" },
      { id: "starfish", x: 140, y: 464, r: 32, label: "the starfish turned blue" },
      { id: "pearl", x: 492, y: 450, r: 36, label: "the clam lost its pearl" },
    ],
  },
  {
    id: "sky", name: "Sky Harbor", short: "Sky harbor", seconds: 135, paint: paintSkyHarbor,
    diffs: [
      { id: "sun-rays", x: 96, y: 96, r: 56, label: "the sun lost half its rays" },
      { id: "balloon-stripe", x: 150, y: 196, r: 58, label: "the big balloon turned teal" },
      { id: "balloon-dots", x: 478, y: 150, r: 48, label: "the small balloon lost its dots" },
      { id: "bird", x: 392, y: 84, r: 32, label: "a bird left the flock" },
      { id: "tower-flag", x: 316, y: 132, r: 30, label: "the tower flag turned teal" },
      { id: "clock", x: 300, y: 282, r: 46, label: "the clock shows a new time" },
      { id: "portholes", x: 448, y: 272, r: 50, label: "the airship lost a porthole" },
      { id: "window", x: 160, y: 462, r: 32, label: "a window went dark" },
      { id: "smoke", x: 534, y: 294, r: 42, label: "the chimney smoke vanished" },
    ],
  },
];
