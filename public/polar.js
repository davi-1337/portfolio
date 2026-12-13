// A little habitat drawn on a 112-pixel grid. Resize the coastline, never the sprites.
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const scene = document.querySelector(".polar");
  const canvas = scene.querySelector("canvas");
  const sky = document.createElement("canvas");
  const shore = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const { PI, cos, sin, round, min, max, abs, floor, sqrt } = Math;
  const H = 112,
    sea = 62,
    night = "#0a101b";
  let c = ctx,
    w,
    mid,
    span,
    day,
    moonX,
    base,
    angler,
    lit = true;
  let seed = 1;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function rect(x, y, dx, dy, color) {
    c.fillStyle = color;
    c.fillRect(round(x), round(y), round(dx), round(dy));
  }
  function dot(x, y, color) {
    rect(x, y, 1, 1, color);
  }
  // Bresenham edges keep the mountains, fishing line and snow crisp at low resolution.
  function line(x, y, x1, y1, color) {
    x = round(x);
    y = round(y);
    x1 = round(x1);
    y1 = round(y1);
    const dx = abs(x1 - x),
      dy = -abs(y1 - y),
      sx = x < x1 ? 1 : -1,
      sy = y < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      dot(x, y, color);
      if (x === x1 && y === y1) break;
      const d = 2 * err;
      if (d >= dy) {
        err += dy;
        x += sx;
      }
      if (d <= dx) {
        err += dx;
        y += sy;
      }
    }
  }
  function oval(x, y, rx, ry, color) {
    for (let j = -ry; j <= ry; j++) {
      const r = round(rx * sqrt(1 - (j * j) / (ry * ry)));
      rect(x - r, y + j, 2 * r + 1, 1, color);
    }
  }
  function fade(y, to, stops) {
    const g = c.createLinearGradient(0, y, 0, to);
    for (const [offset, color] of stops) g.addColorStop(offset, color);
    rect(0, y, w, to - y, g);
  }
  function glow(x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    rect(x - r, y - r, 2 * r, 2 * r, g);
  }
  function sprite(rows, x, y, palette, mirror = false) {
    rows.forEach((row, i) => {
      for (let j = 0; j < row.length; j++) {
        const color = palette[row[j]];
        if (color) dot(x + (mirror ? row.length - 1 - j : j), y + i, color);
      }
    });
  }
  function ribbon(phase, dy, tint, power) {
    // Fine vertical streaks in each fold of the aurora.
    for (let x = 0; x < w; x++) {
      const q = (x - mid) / 60 + phase;
      const fold = sin(q * 0.8) + 0.35 * sin(q * 2.3) + 0.12 * cos(q * 4);
      const y = round(dy + fold * 9);
      const intensity = 0.55 + 0.35 * cos(q * 1.7) + 0.1 * sin(q * 5);
      const len = round(20 + intensity * 19 + random() * 7);
      const g = c.createLinearGradient(0, y - len, 0, y + 4);
      g.addColorStop(0, tint + "00");
      g.addColorStop(0.65, tint + "55");
      g.addColorStop(0.87, tint + "dd");
      g.addColorStop(0.94, tint + "99");
      g.addColorStop(1, tint + "00");
      c.globalAlpha = power * intensity * (0.65 + random() * 0.35);
      rect(x, y - len, 1, len + 4, g);
    }
    c.globalAlpha = 1;
  }
  function paintSky() {
    c = sky.getContext("2d");
    seed = 13;
    fade(
      0,
      H,
      day
        ? [
            [0, "#31486f"],
            [0.34, "#8299ba"],
            [0.54, "#ffd3bc"],
            [0.65, "#a7cbea"],
            [1, "#f6fafc"],
          ]
        : [
            [0, "#060c1b"],
            [0.2, "#101e39"],
            [0.46, "#245079"],
            [0.56, "#7693b6"],
            [0.58, "#233f62"],
            [1, night],
          ],
    );
    if (!day) {
      ribbon(2, 39, "#658afc", 0.45);
      ribbon(0.4, 29, "#53ffd8", 0.69);
      ribbon(0.74, 33, "#58bbf9", 0.52);
      ribbon(3.5, 42, "#52f6d2", 0.26);
    } else {
      for (let i = 0; i < w / 4; i++) {
        const x = random() * w,
          y = 24 + random() * 31;
        rect(x, y, 4 + 24 * random(), 1, "#ffdec323");
      }
    }
    for (let i = 0; i < w * 0.34; i++) {
      dot(random() * w, random() * 55, random() < 0.13 ? "#fff7d5" : "#c9f3ff80");
    }
    glow(moonX, 22, 24, day ? "#ffde9890" : "#ffedc233");
    for (let dy = -9; dy <= 9; dy++)
      for (let dx = -9; dx <= 9; dx++) {
        if (dx * dx + dy * dy > 84) continue;
        if (!day && (dx - 4) ** 2 + (dy + 3) ** 2 <= 68) continue;
        dot(moonX + dx, 22 + dy, dx + dy < 9 ? "#fff4cf" : "#ffe1a7");
      }
    if (!day) {
      dot(moonX - 6, 24, "#fcd093");
      rect(moonX - 5, 26, 3, 1, "#ffe2ad");
    }
  }
  function mountains(rough, top, colors) {
    let x = -50;
    while (x < w) {
      const left = round(18 + random() * 36);
      const right = round(20 + random() * 43);
      const summit = x + left,
        y = round(top + random() * rough);
      const center = round((random() - 0.6) * left);
      // Snow caps run down the ridges, with a cold side and a moonlit side.
      for (let u = x; u <= summit + right; u++) {
        const d = u - summit;
        const p = abs(d) / (d < 0 ? left : right);
        const level = round(y + (sea - y) * p + sin(d * 0.7) * 1.1 + sin(d * 0.23) * 1.7 + random() * 2);
        const hl = round(
          (sea - y) * (0.31 + 0.09 * sin(d * 0.55) + 0.1 * sin(d * 0.93) + random() * 0.14) * (1 - p),
        );
        const split = round(y + (abs(d) * (sea - y)) / max(1, abs(center)) + random() * 3);
        const shade = (d < 0 && center > 0) || (d > 0 && center < 0) ? d > 0 : center < 0;
        if (level >= sea) continue;
        rect(u, level, 1, sea - level, colors[shade ? 1 : 0]);
        const cap = max(0, min(hl, sea - level));
        rect(u, level, 1, cap, colors[shade ? 3 : 2]);
        if (split < sea && split > level) {
          rect(u, split, 1, sea - split, colors[center < 0 ? 0 : 1]);
          if (split < level + cap) rect(u, split, 1, level + cap - split, colors[center < 0 ? 2 : 3]);
        }
        if (cap > 1 && random() > 0.6) dot(u, level + cap + 1, colors[shade ? 3 : 2]);
      }
      x += round((left + right) * 0.68);
    }
  }
  function paintShore() {
    c = shore.getContext("2d");
    c.clearRect(0, 0, w, H);
    seed = 125;
    mountains(
      17,
      32,
      day ? ["#8d99b7", "#647fa3", "#ffdfc8", "#aec3da"] : ["#405f87", "#304d72", "#89adcb", "#5a7da2"],
    );
    mountains(
      15,
      41,
      day ? ["#6e89a5", "#506b91", "#d8dae2", "#a3b1cc"] : ["#294564", "#1b3457", "#618aab", "#41658a"],
    );
    mountains(
      8,
      53,
      day ? ["#375379", "#334d72", "#8fa8c6", "#6085a4"] : ["#142844", "#0f213c", "#345978", "#233e61"],
    );
    fade(
      sea,
      H,
      day
        ? [
            [0, "#7190b2"],
            [0.48, "#a5c9d9"],
            [1, "#f6fafc"],
          ]
        : [
            [0, "#284f71"],
            [0.2, "#173758"],
            [0.7, "#0c1a31"],
            [1, night],
          ],
    );
    for (let i = 0; i < w * 2.3; i++) {
      const y = sea + random() ** 2 * 36;
      rect(random() * w, y, 1 + random() * 12, 1, random() < 0.55 ? "#99dbfc32" : "#010a222d");
    }
    for (let i = 0; i < w / 63; i++) {
      const x = random() * w,
        y = sea + 2 + random() * 15;
      rect(x - 5, y + 1, 12, 1, "#2a506e");
      rect(x - 7, y, 16, 1, "#6a9bbd");
      rect(x - 2, y - 1, 7, 1, "#b3cfe0");
    }
    // The floe is irregular along both shorelines. Its front edge exposes the ice.
    seed = 7;
    const edge = span * 1.05;
    for (let x = -round(edge); x <= round(edge); x++) {
      const a = x / edge,
        stratum = sin(x * 0.09) + 0.45 * sin(x * 0.25) + 0.2 * sin(x * 0.48);
      const curve = sqrt(max(0, 1 - a * a));
      const back = round(84 - 11 * curve + stratum * 1.5 + random() * 0.8);
      const front = round(84 + 13 * curve + stratum * 1.3 + sin(x * 0.037) * 1.5 + random() * 0.8);
      const X = mid + x;
      const drop = max(0, round(curve * 5 + sin(x / 3) * 1.6 + random() * 2));
      rect(X, front, 1, drop + 1, day ? "#5b8bae" : "#224669");
      rect(X, front, 1, round(drop * 0.62), x % 7 < 3 ? "#497c9e" : "#39638a");
      rect(X, front - 1, 1, 2, "#9dcdde");
      rect(X, back, 1, front - back, day ? "#eefaff" : "#c6e7f1");
      rect(X, back, 1, 2, "#eefbff");
      if (front - back > 5) {
        rect(X, back + 2, 1, 1 + stratum * 0.8, day ? "#c7dfef" : "#9dc7de");
        rect(X, front - 2, 1, 1, "#e7fcff");
      }
    }
    for (let i = 0; i < span * 0.8; i++) {
      const x = mid + (random() - 0.5) * 1.88 * span,
        y = 79 + random() * 12;
      rect(x, y, 1 + random() * 4, 1, random() > 0.5 ? "#ffffffa0" : "#6f9fc444");
    }
    for (let k = -span * 0.44; k < span * 0.54 - 20; k += 5) {
      rect(mid + k, 87 + 2 * sin(k / 11) + (floor(k / 5) % 2), 2, 1, "#7198b4aa");
    }
    fade(95, H, [
      [0, day ? "#f6fafc00" : "#0a101b00"],
      [1, day ? "#f6fafc" : night],
    ]);
  }
  function igloo(t) {
    const x = base,
      y = 84,
      r = 28;
    oval(x - 3, y + 1, r + 6, 4, "#85acc8");
    // chimney
    rect(x + 12, y - 33, 5, 19, "#16293d");
    rect(x + 13, y - 33, 2, 12, "#456078");
    rect(x + 11, y - 34, 7, 2, "#223349");
    rect(x + 11, y - 35, 7, 1, "#f0fcff");
    if (lit)
      for (let i = 0; i < 6; i++) {
        const d = (i * 4 + t * 4) % 24;
        c.globalAlpha = 0.6 * (1 - d / 24);
        oval(
          x + 14 + d * 0.56 + sin(d / 3 + t) * 1.7,
          y - 37 - d,
          1 + floor(d / 6),
          1 + floor(d / 9),
          "#eaf8ff",
        );
      }
    c.globalAlpha = 1;
    for (let j = 0; j <= r; j++) {
      const width = floor(sqrt(r * r - j * j));
      const Y = y - j;
      rect(x - width, Y, 2 * width + 1, 1, "#6c9bbd");
      if (j % 5 === 1 && j < 26) continue;
      rect(x - width, Y, round(width * 1.75), 1, "#a6c8df");
      rect(x - width, Y, round(width * 1.31), 1, "#d4e9f6");
      rect(x - width, Y, round(width * 0.74), 1, "#f5fcff");
      for (let i = -width + 1; i < width; i++) {
        let offset = i + (floor((j + 3) / 5) % 2) * 5;
        if (offset % 10 === 0) dot(x + i, Y, "#77a1c253");
      }
    }
    rect(x - 8, y - r, 17, 1, "#f3fdff");
    rect(x - 5, y - r - 1, 10, 1, "#f3fdff");
    // snow tunnel and door
    const l = x - 15;
    for (let i = 6; i >= 0; i--) {
      const a = i < 1 ? "#fffaff" : i % 3 ? "#accce3" : "#7eaccb";
      oval(l + i, y - 6, 10, 10, a);
      rect(l + i - 10, y - 6, 21, 7, a);
    }
    oval(l, y - 6, 7, 7, "#263c56");
    rect(l - 7, y - 6, 15, 7, "#263c56");
    oval(l + 1, y - 6, 6, 6, lit ? "#b75e35" : "#091626");
    rect(l - 5, y - 6, 13, 7, lit ? "#dc873a" : "#091626");
    if (lit) {
      oval(l + 3, y - 5, 4, 5, "#ffc350");
      rect(l - 1, y - 5, 9, 6, "#ffd567");
      rect(l + 1, y - 3, 7, 4, "#fff0ae");
      glow(l, y, 15, "#ffb95d88");
      oval(l - 4, y + 2, 11, 1, "#ffcf7377");
    }
    // cabin window
    rect(x + 8, y - 16, 10, 9, "#466586");
    rect(x + 9, y - 15, 8, 7, lit ? "#ffd472" : "#122841");
    rect(x + 12, y - 15, 1, 7, "#466586");
    rect(x + 9, y - 12, 8, 1, "#466586");
    rect(x + 7, y - 17, 12, 1, "#f4feff");
    if (lit) glow(x + 12, y - 12, 10, "#ffb75558");
    rect(x + 20, y + 1, 10, 1, "#c7e8f7");
    rect(x + 23, y, 8, 1, "#e9faff");
  }
  const adult = [
    "....kkkkkk....",
    "...kbbbbbbk...",
    "..kbbbbbbbbk..",
    ".kbbbbbbbbbbk.",
    ".kbbwwbbwwbbk.",
    ".kbwwwwwwwwbk.",
    ".kbwkwwwwkwbk.",
    ".kbwwwggwwwbk.",
    ".kbwwwoowwwbk.",
    ".kbwwwwwwwwbk.",
    ".kbbwwwwwwbbk.",
    ".kbwwwwwwwwbk.",
    ".kbwwwwwwwwbk.",
    ".kbwwwwwwwwbk.",
    ".kbwwwwwwwwbk.",
    ".kbbswwwwsbbk.",
    "..kbbssssbbk..",
    "...kkkkkkkk...",
  ];
  const baby = [
    "...kkkkk...",
    "..kbbbbbk..",
    ".kbwwbwwbk.",
    ".kbwwwwwbk.",
    ".kwkwwwkwk.",
    ".kwwwgwwwk.",
    ".kbwwwwwbk.",
    ".ksssssssk.",
    ".kswwwwwsk.",
    "kswwwwwwwsk",
    "kswwwwwwwsk",
    ".ksssssssk.",
    "..kkkkkkk..",
  ];
  const ink = {
    k: "#071020",
    b: "#172440",
    w: "#fffefa",
    s: "#9eb4c3",
    g: "#ffcc60",
    o: "#f78231",
    p: "#fc526a",
    r: "#a23546",
  };
  const heart = [".pp.pp.", "pwppppp", "ppppppp", ".ppppp.", "..ppp..", "...r..."];
  const fish = ["...bb...b", ".beeeebb.", "bekeweeb.", "..bbbb..b"];
  const buttons = {};
  const triggers = { fisher: -10, hopper: -10, chick: -10, comet: -10 };
  let time = 0,
    clock = 0,
    until = 0,
    raf,
    prev = 0,
    inside = false;
  const motion = $("motion"),
    reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reduce.matches;
  function hit(id, x, y, dx, dy) {
    x = round(x);
    y = round(y);
    const el = $(id);
    const key = [x, y, w, dx, dy].join("/");
    if (buttons[id] === key) return;
    buttons[id] = key;
    el.style.left = (100 * x) / w + "%";
    el.style.top = (100 * y) / H + "%";
    el.style.width = (100 * dx) / w + "%";
    el.style.height = (100 * dy) / H + "%";
  }
  function penguin(id, x, y, step = 0) {
    const small = id === "chick",
      scarf = id === "hopper";
    const dt = clock - triggers[id];
    const jump = dt < 0.56 ? round(11 * sin((PI * dt) / 0.56)) : 0;
    const rise = jump + round(abs(step) * 1.5);
    x = round(x);
    hit(id, x, y - 10, 22, 27);
    oval(x, y, small ? 7 : 9, 1, "#6a91b9a8");
    c.save();
    c.translate(x, y - rise);
    c.scale(step < 0 ? -1 : 1, 1);
    const foot = step === 0 ? 0 : round(1.4 * sin(time * 12));
    const face = small ? baby : adult;
    rect(small ? -5 : -6, -1 + min(foot, 0), small ? 4 : 5, 2, ink.o);
    rect(small ? 2 : 1, -1 - max(foot, 0), small ? 4 : 5, 2, ink.o);
    sprite(face, small ? -5 : -7, -face.length - 1, ink);
    if ((time + (small ? 1.4 : scarf ? 2.5 : 0)) % 4.4 < 0.14) {
      dot(small ? -2 : -3, small ? -10 : -13, ink.w);
      dot(small ? 2 : 2, small ? -10 : -13, ink.w);
    }
    if (!small) {
      const flap = jump > 0 ? -4 : 2 + round(sin(time * 3));
      line(-6, -8, -8, -8 + flap, ink.k);
      line(-6, -7, -8, -7 + flap, ink.k);
      line(5, -8, 7, -8 + flap, ink.k);
      line(5, -7, 7, -7 + flap, ink.k);
    }
    if (scarf) {
      rect(-6, -10, 12, 2, ink.p);
      rect(-5, -8, 10, 1, ink.r);
      rect(-5, -9, 3, 5, ink.p);
      rect(-5, -6, 3, 1, "#ffd688");
      line(-5, -10, -10, -10 + round(sin(time * 5)), ink.r);
      line(-5, -9, -10, -9 + round(sin(time * 5)), ink.p);
    } else if (!small) {
      rect(-6, -17, 12, 2, "#e69c35");
      rect(-4, -20, 8, 3, "#f5bf54");
      rect(-2, -22, 3, 2, "#fff6de");
      rect(-5, -18, 10, 1, "#ffd66d");
    }
    c.restore();
    if (dt < 1.36) {
      c.globalAlpha = min(1, (1.36 - dt) * 2.8);
      sprite(heart, x - 3, y - face.length - 12 - rise - dt * 9, ink);
      c.globalAlpha = 1;
    }
  }
  function fishing() {
    const dt = clock - triggers.fisher;
    const hole = angler - 22,
      bob = round(sin(time * 3)),
      reel = dt < 1.45 ? sin((PI * dt) / 1.45) : 0;
    oval(hole, 85, 9, 3, "#effcff");
    oval(hole, 85, 8, 2, "#396486");
    oval(hole, 85, 7, 1, "#132c48");
    penguin("fisher", angler, 84);
    const ty = round(66 - 7 * reel),
      fy = round(84 - 23 * reel) + bob;
    line(angler - 6, 75, hole + 1, ty, "#603c36");
    line(hole + 1, ty, hole, fy, "#426783");
    rect(hole - 1, fy - 1, 3, 2, ink.p);
    if (reel > 0.09) sprite(fish, hole - 4, fy, { ...ink, e: "#61dddf" });
  }
  function paintFrame() {
    if (!w) return;
    c = ctx;
    c.drawImage(sky, 0, 0);
    seed = 88;
    for (let i = 0; i < w / 32; i++) {
      const x = round(random() * w),
        y = round(random() * 39) + 2;
      const strength = (1 + sin(time * 2 + i * 2.7)) * 0.42 + 0.12;
      c.globalAlpha = strength;
      rect(x - 1, y, 3, 1, "#b6dfff");
      rect(x, y - 1, 1, 3, "#eafcff");
    }
    c.globalAlpha = 1;
    const dt = clock - triggers.comet;
    if (dt < 1.6) {
      for (let i = 0; i < 3; i++) {
        const u = dt - i * 0.24;
        if (u <= 0 || u > 1) continue;
        const x = mid + span * (0.8 - 1.4 * u) + i * 18,
          y = 6 + u * 36 + i * 4;
        for (let j = 0; j < 26; j++) {
          c.globalAlpha = (1 - j / 26) * sin(PI * u);
          dot(x + j, y - j * 0.4, "#bdfdff");
        }
        rect(x, y - 1, 1, 3, "#fff2b8");
        rect(x - 1, y, 3, 1, "#fff2b8");
        c.globalAlpha = 1;
      }
    }
    c.drawImage(shore, 0, 0);
    for (let i = 0; i < round(w * 0.11); i++) {
      const x = random() * w,
        y = sea + random() * 7;
      c.globalAlpha = 0.24 + 0.22 * sin(time * 1.4 + i);
      rect(x + sin(time * 0.7 + i) * 3, y, random() * 6 + 1, 1, "#a0e8ff");
    }
    c.globalAlpha = 1;
    igloo(time);
    fishing();
    const arc = time * 0.42 - 0.7;
    const range = min(53, max(7, span * 0.33 - 20));
    const speed = abs(cos(arc)) < 0.18 ? 0 : Math.sign(cos(arc)) * (0.5 + 0.49 * sin(time * 12));
    const walk = mid + span * 0.025 + sin(arc) * range;
    penguin("hopper", walk, 89 + round(sin(arc) * 1.5), speed);
    penguin("chick", mid - span * 0.36 + min(9, span * 0.04) * sin(time * 0.7), 84, 0.7 * sin(time * 6));
    // A few flakes on the near plane.
    for (let i = 0; i < w * 0.14; i++) {
      const x = random() * w,
        y = (random() * 105 + time * (3 + random() * 6)) % 105;
      c.globalAlpha = 0.2 + random() * 0.6;
      dot((x + cos(time * 0.55 + i) * 3 + time * 1.4) % w, y, "#fcffff");
    }
    c.globalAlpha = 1;
  }
  function resize() {
    w = max(172, round((scene.clientWidth * H) / scene.clientHeight));
    mid = round(w / 2);
    span = min(194, round(w * 0.43));
    base = mid + round(span * 0.67);
    moonX = mid - round(span * 0.83);
    angler = mid - round(span * 0.71);
    day = document.documentElement.dataset.theme === "light";
    for (const layer of [canvas, sky, shore]) {
      layer.width = w;
      layer.height = H;
    }
    paintSky();
    paintShore();
    hit("comet", moonX, 22, 26, 26);
    hit("igloo", base, 70, 56, 33);
    paintFrame();
  }
  function frame(now) {
    if (!inside || document.hidden || (paused && clock >= until)) return;
    raf = requestAnimationFrame(frame);
    if (now - prev < 48) return;
    const elapsed = min(0.1, (now - prev) / 1000);
    prev = now;
    if (!paused) time += elapsed;
    clock += elapsed;
    paintFrame();
  }
  function wake() {
    cancelAnimationFrame(raf);
    prev = performance.now();
    raf = requestAnimationFrame(frame);
  }
  // Bank over the ice, turn, flare the wings and settle with the toes on the frame.
  const bird = $("toucan");
  const feathers = bird.querySelector("svg");
  let flight, heartTimer;
  function land() {
    bird.classList.remove("flying");
    flight = null;
  }
  function greet() {
    bird.classList.add("happy");
    clearTimeout(heartTimer);
    heartTimer = setTimeout(() => bird.classList.remove("happy"), 1300);
  }
  function fly(arriving = false) {
    if (flight) return;
    if (paused || reduce.matches || !feathers.animate) {
      if (!arriving) greet();
      return;
    }
    const { left, top } = bird.getBoundingClientRect();
    const dx = min(330, left * 0.73);
    const dy = min(132, max(44, top * 0.54));
    const path = [];
    function pose(offset, x, y, scale, bank, direction = 1) {
      const px = round(dx * x),
        py = round(dy * y);
      path.push({
        offset,
        transform: `translate(${px}px, ${py}px) rotate(${bank}deg) scale(${scale * direction}, ${scale})`,
      });
    }
    if (!arriving) {
      pose(0, 0, 0, 1, 0);
      pose(0.05, 0, 0, 0.96, -3);
      pose(0.16, -0.24, -0.49, 0.88, 17);
      pose(0.31, -0.74, -0.97, 0.71, 5);
      pose(0.4, -1, -1.04, 0.62, -4);
    }
    // The first approach starts in the distance. Return trips start on the portrait.
    pose(0.401, -1, -1.04, 0.62, 4, -1);
    pose(0.55, -0.62, -1.19, 0.74, -6, -1);
    pose(0.68, -0.29, -0.86, 0.86, 12, -1);
    pose(0.8, -0.048, -0.4, 0.96, 6, -1);
    pose(0.801, -0.048, -0.4, 0.96, -6);
    pose(0.87, -0.01, -0.22, 1, 5);
    pose(0.92, 0, 0, 1, -4);
    pose(0.95, 0, 0, 0.94, -2);
    pose(1, 0, 0, 1, 0);
    if (arriving) {
      for (const p of path) p.offset = (p.offset - 0.401) / 0.599;
      path[0].opacity = 0;
      path[1].opacity = 1;
    }
    bird.classList.add("flying");
    flight = feathers.animate(path, { duration: arriving ? 1320 : 2140, easing: "linear" });
    flight.onfinish = () => {
      land();
      if (!arriving) greet();
    };
  }
  bird.addEventListener("click", () => fly());
  function park() {
    if (flight) {
      flight.cancel();
      land();
    }
  }

  function updateMotion() {
    bird.classList.toggle("still", paused);
    if (paused) park();
    motion.dataset.pt = paused ? "Animar a paisagem" : "Pausar animação";
    motion.dataset.en = paused ? "Animate the landscape" : "Pause animation";
    motion.title = motion.dataset[document.documentElement.lang];
    motion.setAttribute("aria-label", motion.title);
    motion.querySelector("use").setAttribute("href", "/assets/icons.svg?v=2#" + (paused ? "play" : "pause"));
    wake();
  }
  motion.addEventListener("click", () => {
    paused = !paused;
    updateMotion();
  });
  reduce.addEventListener("change", () => {
    paused = reduce.matches;
    updateMotion();
  });
  for (const id of Object.keys(triggers)) {
    $(id).addEventListener("click", () => {
      triggers[id] = clock;
      until = clock + 1.7;
      wake();
    });
  }
  $("igloo").addEventListener("click", () => {
    lit = !lit;
    $("igloo").setAttribute("aria-pressed", lit);
    paintFrame();
  });
  new ResizeObserver(resize).observe(scene);
  new MutationObserver(resize).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  new IntersectionObserver((entries) => {
    inside = entries[0].isIntersecting;
    wake();
  }).observe(scene);
  document.addEventListener("visibilitychange", wake);
  updateMotion();
  // Mobile browsers may fire a resize as the initial viewport settles or the address bar hides.
  let widthAtLaunch = document.documentElement.clientWidth;
  window.addEventListener("resize", () => {
    const nextWidth = document.documentElement.clientWidth;
    if (nextWidth !== widthAtLaunch) park();
    widthAtLaunch = nextWidth;
  });
  window.addEventListener("pagehide", park);
  fly(true);
})();
