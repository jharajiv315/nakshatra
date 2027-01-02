"use client";
import {CanvasTexture,Color,Mesh,SphereGeometry,ShaderMaterial} from "three";
/* Shared procedural planet surfaces: hero sky + graha orbit use the same
   realistic bodies (craters, bands, swirls, granulation, Saturn rings). */
/* Procedural planet surfaces. Seeded RNG so every visit renders the same sky. */
function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function makeCanvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; }
function speckle(ctx, rand, w, h, n, colors, rMin, rMax, alpha) {
  for (let i = 0; i < n; i++) {
    ctx.globalAlpha = alpha * (0.4 + rand() * 0.6);
    ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
    const r = rMin + rand() * (rMax - rMin);
    ctx.beginPath(); ctx.ellipse(rand() * w, rand() * h, r, r * (0.5 + rand() * 0.6), rand() * 3, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function craters(ctx, rand, w, h, n, dark, light) {
  for (let i = 0; i < n; i++) {
    const x = rand() * w, y = h * 0.08 + rand() * h * 0.84, r = 2 + rand() * rand() * 15;
    ctx.globalAlpha = 0.5; ctx.fillStyle = dark;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.globalAlpha = 0.55; ctx.strokeStyle = light; ctx.lineWidth = Math.max(1, r * 0.16);
    ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 0.9, Math.PI * 1.9); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
function bands(ctx, rand, w, h, colors, wobble) {
  let y = 0;
  for (let i = 0; y < h; i++) {
    const bh = h * (0.05 + rand() * 0.09);
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath(); ctx.moveTo(0, y);
    for (let x = 0; x <= w; x += 16) ctx.lineTo(x, y + Math.sin(x * 0.02 + i * 2.1) * wobble);
    ctx.lineTo(w, y + bh + wobble); ctx.lineTo(0, y + bh + wobble); ctx.closePath(); ctx.fill();
    y += bh;
  }
}
export function planetTexture(name) {
  const [c, ctx] = makeCanvas(512, 256);
  const rand = rng({ Surya: 11, Budha: 23, Shukra: 37, Chandra: 41, Mangala: 53, Guru: 67, Shani: 71 }[name] || 7);
  const W = 512, H = 256;
  if (name === "Surya") {           // granulation + darker limb spots
    ctx.fillStyle = "#e8a83e"; ctx.fillRect(0, 0, W, H);
    speckle(ctx, rand, W, H, 2600, ["#f6c453", "#d98f2b", "#ffdf8a", "#c97a1e"], 2, 7, 0.5);
    speckle(ctx, rand, W, H, 26, ["#a85f14", "#8f4f0e"], 3, 9, 0.65);
  } else if (name === "Budha") {    // cratered grey
    ctx.fillStyle = "#8d857c"; ctx.fillRect(0, 0, W, H);
    speckle(ctx, rand, W, H, 500, ["#7a7268", "#9c948a", "#6e665c"], 4, 26, 0.4);
    craters(ctx, rand, W, H, 240, "#5f584f", "#b5aca0");
  } else if (name === "Shukra") {   // creamy sulphur swirls, no surface detail
    ctx.fillStyle = "#e3cf9e"; ctx.fillRect(0, 0, W, H);
    bands(ctx, rand, W, H, ["#ecd9a8", "#ddc48d", "#f2e3b8", "#d6ba7e"], 9);
    speckle(ctx, rand, W, H, 160, ["#f6ecc9", "#cdb27c"], 14, 52, 0.28);
  } else if (name === "Chandra") {  // maria + craters
    ctx.fillStyle = "#b8b4ac"; ctx.fillRect(0, 0, W, H);
    speckle(ctx, rand, W, H, 46, ["#7e7a72", "#8a867e", "#6f6b63"], 16, 58, 0.55);
    speckle(ctx, rand, W, H, 700, ["#c9c5bc", "#a5a19a"], 2, 9, 0.4);
    craters(ctx, rand, W, H, 200, "#8f8b83", "#d8d4ca");
  } else if (name === "Mangala") {  // rust, dark basalt patches, polar cap
    ctx.fillStyle = "#b45a32"; ctx.fillRect(0, 0, W, H);
    speckle(ctx, rand, W, H, 90, ["#8a3f22", "#6e3a28", "#c9743f", "#d98a52"], 12, 54, 0.5);
    speckle(ctx, rand, W, H, 900, ["#9c4c2a", "#cd7a45"], 2, 8, 0.4);
    craters(ctx, rand, W, H, 70, "#7c3c20", "#e09a66");
    ctx.fillStyle = "#f2e9dc"; ctx.globalAlpha = 0.92;
    ctx.beginPath(); ctx.ellipse(W / 2, -6, W * 0.62, 30, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  } else if (name === "Guru") {     // belts, zones, Great Red Spot
    bands(ctx, rand, W, H, ["#e6d3ae", "#c49a68", "#f0e2c2", "#b4834f", "#e0c69a", "#a97a4c"], 4);
    speckle(ctx, rand, W, H, 420, ["#f4e8cb", "#b98d5c"], 5, 20, 0.3);
    ctx.fillStyle = "#c2532f";
    ctx.beginPath(); ctx.ellipse(W * 0.66, H * 0.64, 34, 17, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = "#e8d9b8"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(W * 0.66, H * 0.64, 40, 21, 0, 0, 7); ctx.stroke();
  } else {                          // Shani — pale, muted bands
    bands(ctx, rand, W, H, ["#d8c69c", "#c6b184", "#e4d4ae", "#bda678"], 3);
    speckle(ctx, rand, W, H, 260, ["#efe2c0", "#b39d70"], 5, 18, 0.28);
  }
  const tex = new CanvasTexture(c);
  tex.colorSpace = "srgb";
  return tex;
}
/* Saturn's rings: concentric alpha bands (bright B ring, Cassini gap, faint A/C). */
export function ringTexture() {
  const [c, ctx] = makeCanvas(512, 16);
  const rand = rng(97);
  for (let x = 0; x < 512; x++) {
    const t = x / 512;
    let a = t < 0.12 ? t / 0.12 * 0.35 : t < 0.55 ? 0.95 : t < 0.63 ? 0.18 : t < 0.9 ? 0.62 : (1 - t) / 0.1 * 0.4;
    a *= 0.82 + rand() * 0.18;
    ctx.fillStyle = `rgba(216,198,160,${a.toFixed(3)})`;
    ctx.fillRect(x, 0, 1, 16);
  }
  const tex = new CanvasTexture(c);
  tex.colorSpace = "srgb";
  return tex;
}
/* Subtle fresnel atmosphere rim — a shell, not a bloom. */
export function atmosphereShell(size, color) {
  const mat = new ShaderMaterial({
    uniforms: { c: { value: new Color(color) } },
    vertexShader: "varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }",
    fragmentShader: "uniform vec3 c; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 3.0); gl_FragColor = vec4(c, f * 0.5); }",
    transparent: true, depthWrite: false,
  });
  return new Mesh(new SphereGeometry(size * 1.06, 36, 36), mat);
}

