"use client";
import { useEffect, useRef } from "react";
import {
  AdditiveBlending,
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  Group,
  Line,
  LineBasicMaterial,
  LineDashedMaterial,
  LineLoop,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  PerspectiveCamera,
  RingGeometry,
  ShaderMaterial,
  DoubleSide,
  PointLight,
  Points,
  PointsMaterial,
  Raycaster,
  Scene,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";

/*
 * GrahaOrbit — interactive 3D explanation of the nine grahas.
 *
 * Props:
 *   selected  Sanskrit graha name, e.g. "Chandra" (also "Surya" for the Sun,
 *             "Rahu" / "Ketu" for the lunar nodes). Null/undefined = none.
 *   onSelect  Called with the Sanskrit name when a body is clicked/tapped.
 *
 * The canvas is transparent so the page's ink background shows through.
 * Planets use procedural canvas textures (craters, bands, swirls, granulation)
 * lit from the Sun so each body has a real terminator; Rahu/Ketu are node
 * markers on the Moon's tilted path, not fake planets. Camera azimuth is
 * tied to scroll progress through the section. Animation pauses off-screen /
 * in a hidden tab, and prefers-reduced-motion renders a single static frame.
 */

const BRASS = "#d9a441";
const TEXT = "#eef0f5";
const MUTED = "#7a8296";
const INK = "#07080d";

// The six orbiting grahas. Radii/speeds are symbolic, not astronomical —
// spaced for legibility, inner bodies moving faster than outer ones.
const ORBITERS = [
  { name: "Budha",   radius: 2.0,  size: 0.16, speed: 0.52, phase: 0.7,  tilt: 0.05 },
  { name: "Shukra",  radius: 2.65, size: 0.26, speed: 0.40, phase: 2.6,  tilt: -0.04, atmosphere: "#e8d9b0" },
  { name: "Chandra", radius: 3.3,  size: 0.22, speed: 0.46, phase: 4.4,  tilt: 0.08 },
  { name: "Mangala",  radius: 3.95, size: 0.20, speed: 0.33, phase: 1.5,  tilt: -0.06, atmosphere: "#d98a5f" },
  { name: "Guru",    radius: 4.7,  size: 0.43, speed: 0.21, phase: 5.5,  tilt: 0.03 },
  { name: "Shani",   radius: 5.55, size: 0.36, speed: 0.15, phase: 3.4,  tilt: -0.03, ring: true },
];

// Rahu & Ketu: shadow grahas — translucent nodes, always opposite each
// other on a ring tilted against the ecliptic (the Moon's orbital plane).
const NODES = [
  { name: "Rahu", phase: 0.9 },
  { name: "Ketu", phase: 0.9 + Math.PI },
];
const NODE_RADIUS = 6.25;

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
function planetTexture(name) {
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
function ringTexture() {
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
function atmosphereShell(size, color) {
  const mat = new ShaderMaterial({
    uniforms: { c: { value: new Color(color) } },
    vertexShader: "varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }",
    fragmentShader: "uniform vec3 c; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 3.0); gl_FragColor = vec4(c, f * 0.5); }",
    transparent: true, depthWrite: false,
  });
  return new Mesh(new SphereGeometry(size * 1.06, 36, 36), mat);
}

function labelTexture(text, fill) {
  const c = document.createElement("canvas");
  c.width = 320;
  c.height = 80;
  const ctx = c.getContext("2d");
  ctx.font = "500 36px 'Instrument Sans', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(7,8,13,0.95)";
  ctx.shadowBlur = 10;
  ctx.fillStyle = fill;
  ctx.fillText(text, 160, 42);
  return new CanvasTexture(c);
}

function orbitLine(radius, color, opacity, dashed = false) {
  const pts = [];
  for (let i = 0; i <= 160; i++) {
    const a = (i / 160) * Math.PI * 2;
    pts.push(new Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
  }
  const geo = new BufferGeometry().setFromPoints(pts);
  const mat = dashed
    ? new LineDashedMaterial({ color, transparent: true, opacity, dashSize: 0.22, gapSize: 0.14 })
    : new LineBasicMaterial({ color, transparent: true, opacity });
  const line = dashed ? new Line(geo, mat) : new LineLoop(geo, mat);
  if (dashed) line.computeLineDistances();
  return line;
}

export default function GrahaOrbit({ selected = null, onSelect }) {
  const hostRef = useRef(null);
  const selectedRef = useRef(selected);
  const onSelectRef = useRef(onSelect);
  const renderStaticRef = useRef(null);
  selectedRef.current = selected;
  onSelectRef.current = onSelect;

  // Reduced-motion / paused scenes still need to reflect a new selection.
  useEffect(() => {
    renderStaticRef.current?.();
  }, [selected]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(new Color(INK), 0); // transparent: page bg shows through
    renderer.domElement.style.display = "block";
    host.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(45, 1, 0.1, 120);
    camera.position.set(0, 4.6, 12);

    // Low ambient so the Sun's point light carves a real terminator on each body.
    scene.add(new AmbientLight(new Color(TEXT), 0.22));
    const sunLight = new PointLight(new Color("#fff1d6"), 90, 0, 1.6);
    scene.add(sunLight);
    const fill = new DirectionalLight(new Color(MUTED), 0.3);
    fill.position.set(-6, 4, 8);
    scene.add(fill);

    // ---- Stars, three magnitude layers ----------------------------------
    const starGroup = new Group();
    scene.add(starGroup);
    const starPalette = [new Color(TEXT), new Color("#c7cede"), new Color(BRASS)];
    for (const layer of [{ n: 0.62, size: 0.045, op: 0.55 }, { n: 0.28, size: 0.075, op: 0.8 }, { n: 0.1, size: 0.115, op: 1 }]) {
      const count = Math.round((window.innerWidth < 640 ? 600 : 1100) * layer.n);
      const pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const r = 15 + Math.random() * 22, t = Math.random() * Math.PI * 2, p = Math.acos(2 * Math.random() - 1);
        pos[i * 3] = r * Math.sin(p) * Math.cos(t);
        pos[i * 3 + 1] = r * Math.sin(p) * Math.sin(t) * 0.7;
        pos[i * 3 + 2] = r * Math.cos(p) - 8;
        const c = starPalette[Math.random() < 0.72 ? 0 : Math.random() < 0.8 ? 1 : 2];
        col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      }
      const geo = new BufferGeometry();
      geo.setAttribute("position", new BufferAttribute(pos, 3));
      geo.setAttribute("color", new BufferAttribute(col, 3));
      starGroup.add(new Points(geo, new PointsMaterial({
        size: layer.size, vertexColors: true, transparent: true, opacity: layer.op, depthWrite: false,
      })));
    }
    const stars = starGroup;

    // ---- Bodies ----------------------------------------------------------
    // Each entry: { name, group, mesh, hit, label, glow, orbit, angle, speed, radius, size, baseOrbitOpacity }
    const bodies = [];
    const hitMeshes = [];

    const makeLabel = (name) => {
      const sprite = new Sprite(new SpriteMaterial({
        map: labelTexture(name, TEXT), transparent: true, opacity: 0.82, depthWrite: false,
      }));
      sprite.scale.set(1.25, 0.31, 1);
      scene.add(sprite);
      return sprite;
    };

    const makeGlowRing = (size) => {
      const ring = new Mesh(
        new TorusGeometry(size * 1.85, 0.014, 8, 72),
        new MeshBasicMaterial({ color: new Color(BRASS), transparent: true, opacity: 0, depthWrite: false })
      );
      scene.add(ring);
      return ring;
    };

    const addHitProxy = (parent, name, size) => {
      // Generous invisible target so small grahas are easy to tap.
      const hit = new Mesh(
        new SphereGeometry(Math.max(size * 2.1, 0.36), 12, 12),
        new MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
      );
      hit.userData.graha = name;
      parent.add(hit);
      hitMeshes.push(hit);
      return hit;
    };

    // Surya — the central Sun.
    const sunGroup = new Group();
    scene.add(sunGroup);
    const sun = new Mesh(
      new SphereGeometry(0.85, 48, 48),
      new MeshBasicMaterial({ map: planetTexture("Surya") })
    );
    sunGroup.add(sun);
    // A whisper of corona only — the surface does the work, not a glow blob.
    const corona = new Mesh(
      new SphereGeometry(0.97, 32, 32),
      new MeshBasicMaterial({ color: new Color(BRASS), transparent: true, opacity: 0.07, blending: AdditiveBlending, depthWrite: false })
    );
    sunGroup.add(corona);
    const sunHalo = corona;
    addHitProxy(sunGroup, "Surya", 0.85);
    bodies.push({
      name: "Surya", group: sunGroup, mesh: sun, size: 0.85, radius: 0, speed: 0,
      angle: 0, orbit: null, baseOrbitOpacity: 0,
      label: makeLabel("Surya"), glow: makeGlowRing(0.85), fixed: true,
    });

    // Orbiting grahas, each on its own slightly tilted orbit ring.
    for (const cfg of ORBITERS) {
      const orbitGroup = new Group();
      orbitGroup.rotation.x = cfg.tilt;
      orbitGroup.rotation.z = cfg.tilt * 0.6;
      scene.add(orbitGroup);

      const orbit = orbitLine(cfg.radius, new Color(TEXT), 0.14);
      orbitGroup.add(orbit);

      const group = new Group();
      orbitGroup.add(group);
      const mesh = new Mesh(
        new SphereGeometry(cfg.size, 40, 40),
        new MeshStandardMaterial({ map: planetTexture(cfg.name), roughness: 0.95, metalness: 0 })
      );
      mesh.rotation.z = cfg.name === "Shani" ? 0.42 : cfg.name === "Mangala" ? 0.44 : 0.12;
      group.add(mesh);
      if (cfg.atmosphere) group.add(atmosphereShell(cfg.size, cfg.atmosphere));

      if (cfg.ring) {
        // Shani's rings: flat annulus, alpha-banded, UVs remapped radially.
        const inner = cfg.size * 1.35, outer = cfg.size * 2.35;
        const ringGeo = new RingGeometry(inner, outer, 96, 1);
        const posAttr = ringGeo.attributes.position, uvAttr = ringGeo.attributes.uv;
        for (let i = 0; i < posAttr.count; i++) {
          const r = Math.hypot(posAttr.getX(i), posAttr.getY(i));
          uvAttr.setXY(i, (r - inner) / (outer - inner), 0.5);
        }
        const ring = new Mesh(ringGeo, new MeshStandardMaterial({
          map: ringTexture(), transparent: true, side: DoubleSide, roughness: 0.9, metalness: 0, depthWrite: false,
        }));
        ring.rotation.x = Math.PI / 2 - 0.42;
        group.add(ring);
      }

      addHitProxy(group, cfg.name, cfg.size);
      bodies.push({
        name: cfg.name, group, mesh, size: cfg.size, radius: cfg.radius,
        speed: cfg.speed, angle: cfg.phase, orbit, baseOrbitOpacity: 0.16,
        label: makeLabel(cfg.name), glow: makeGlowRing(cfg.size), fixed: false,
      });
    }

    // Rahu & Ketu on their tilted nodal ring.
    const nodeGroup = new Group();
    nodeGroup.rotation.set(0.34, 0, 0.22);
    scene.add(nodeGroup);
    const nodeRing = orbitLine(NODE_RADIUS, new Color(MUTED), 0.45, true);
    nodeGroup.add(nodeRing);

    for (const cfg of NODES) {
      const group = new Group();
      nodeGroup.add(group);
      // A node is a crossing point, not a planet: hairline octahedron marker.
      const mesh = new Mesh(
        new OctahedronGeometry(0.17, 0),
        new MeshBasicMaterial({ color: new Color(BRASS), wireframe: true, transparent: true, opacity: 0.9 })
      );
      group.add(mesh);
      const shell = new Mesh(
        new OctahedronGeometry(0.27, 0),
        new MeshBasicMaterial({ color: new Color(MUTED), wireframe: true, transparent: true, opacity: 0.35 })
      );
      group.add(shell);
      const core = new Mesh(
        new SphereGeometry(0.045, 16, 16),
        new MeshBasicMaterial({ color: new Color(TEXT), transparent: true, opacity: 0.95 })
      );
      group.add(core);
      addHitProxy(group, cfg.name, 0.24);
      bodies.push({
        name: cfg.name, group, mesh, shell, size: 0.24, radius: NODE_RADIUS,
        speed: 0.07, angle: cfg.phase, orbit: null, baseOrbitOpacity: 0.4,
        label: makeLabel(cfg.name), glow: makeGlowRing(0.24), fixed: false,
      });
    }

    // ---- Interaction -----------------------------------------------------
    const raycaster = new Raycaster();
    const pointer = new Vector2();
    let parallaxX = 0, parallaxY = 0;      // eased toward target
    let parallaxTX = 0, parallaxTY = 0;    // pointer target, -0.5..0.5
    let hovered = null;
    let downX = 0, downY = 0, downT = 0;

    const pick = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(hitMeshes, false)[0];
      return hit ? hit.object.userData.graha : null;
    };

    const onPointerMove = (e) => {
      const rect = host.getBoundingClientRect();
      parallaxTX = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
      parallaxTY = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
      if (e.pointerType === "mouse") {
        hovered = pick(e.clientX, e.clientY);
        host.style.cursor = hovered ? "pointer" : "";
      }
    };
    const onPointerLeave = () => { parallaxTX = 0; parallaxTY = 0; hovered = null; host.style.cursor = ""; };
    const onPointerDown = (e) => { downX = e.clientX; downY = e.clientY; downT = performance.now(); };
    const onPointerUp = (e) => {
      // A tap/click, not a drag or scroll gesture.
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 7) return;
      if (performance.now() - downT > 600) return;
      const name = pick(e.clientX, e.clientY);
      if (name) onSelectRef.current?.(name);
    };

    host.addEventListener("pointermove", onPointerMove);
    host.addEventListener("pointerleave", onPointerLeave);
    host.addEventListener("pointerdown", onPointerDown);
    host.addEventListener("pointerup", onPointerUp);

    // ---- Sizing ----------------------------------------------------------
    let distScale = 1;
    const resize = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // Pull back on narrow/portrait containers so outer orbits stay in frame.
      distScale = camera.aspect >= 1.25 ? 1 : camera.aspect >= 0.85 ? 1.28 : 1.6;
      if (reduced) renderStaticRef.current?.();
    };
    const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    resizeObserver?.observe(host);
    window.addEventListener("resize", resize);

    // ---- Animation -------------------------------------------------------
    const worldPos = new Vector3();
    const lookTarget = new Vector3();
    const desiredLook = new Vector3();
    let elapsed = 0;

    const updateFrame = (dt, snap = false) => {
      elapsed += dt;
      const sel = selectedRef.current;
      const ease = snap ? 1 : 1 - Math.pow(0.0015, dt); // frame-rate independent

      parallaxX += (parallaxTX - parallaxX) * (snap ? 1 : 0.045);
      parallaxY += (parallaxTY - parallaxY) * (snap ? 1 : 0.045);

      sun.rotation.y += dt * 0.05;
      sunHalo.material.opacity = 0.06 + Math.sin(elapsed * 1.6) * 0.015;
      stars.rotation.y += dt * 0.006;

      let selectedBody = null;
      for (const b of bodies) {
        if (!b.fixed) {
          b.angle += b.speed * dt;
          b.group.position.set(Math.cos(b.angle) * b.radius, 0, Math.sin(b.angle) * b.radius);
          b.mesh.rotation.y += dt * 0.6;
          if (b.shell) { b.shell.rotation.y -= dt * 0.4; b.shell.rotation.x += dt * 0.25; }
        }
        const isSel = b.name === sel;
        if (isSel) selectedBody = b;

        const targetScale = isSel ? 1.5 : b.name === hovered ? 1.18 : 1;
        const s = b.group.scale.x + (targetScale - b.group.scale.x) * ease;
        b.group.scale.setScalar(s);

        b.group.getWorldPosition(worldPos);
        b.label.position.set(worldPos.x, worldPos.y + b.size * s + 0.34, worldPos.z);
        const labelTarget = isSel ? 0.98 : 0.72;
        b.label.material.opacity += (labelTarget - b.label.material.opacity) * ease;
        const ls = isSel ? 1.45 : 1.25;
        b.label.scale.x += (ls - b.label.scale.x) * ease;
        b.label.scale.y = b.label.scale.x * 0.25;

        // Glow ring billboards toward the camera and breathes when selected.
        b.glow.position.copy(worldPos);
        b.glow.quaternion.copy(camera.quaternion);
        const glowTarget = isSel ? 0.75 + Math.sin(elapsed * 3.2) * 0.2 : 0;
        b.glow.material.opacity += (glowTarget - b.glow.material.opacity) * ease;
        const gs = (isSel ? s : 1) * (1 + Math.sin(elapsed * 3.2) * 0.05);
        b.glow.scale.setScalar(gs);

        if (b.orbit) {
          const orbitTarget = isSel ? 0.85 : b.baseOrbitOpacity;
          b.orbit.material.opacity += (orbitTarget - b.orbit.material.opacity) * ease;
          b.orbit.material.color.set(isSel ? BRASS : TEXT);
        }
      }

      // Shared Rahu/Ketu nodal ring highlights when either node is selected.
      const nodeSel = sel === "Rahu" || sel === "Ketu";
      nodeRing.material.opacity += ((nodeSel ? 0.9 : 0.4) - nodeRing.material.opacity) * ease;
      nodeRing.material.color.set(nodeSel ? BRASS : MUTED);

      // Camera eases: gentle parallax, a slight dolly-in and lean toward
      // the selected graha (never locking onto it, to avoid motion sickness).
      if (selectedBody) {
        selectedBody.group.getWorldPosition(worldPos);
        desiredLook.copy(worldPos).multiplyScalar(0.38);
      } else {
        desiredLook.set(0, 0, 0);
      }
      lookTarget.lerp(desiredLook, snap ? 1 : 0.05);
      const dolly = selectedBody ? 0.92 : 1;
      // Scroll progress through the section swings the camera azimuth and
      // lowers it slightly — the orbit is read as you scroll past it.
      const rect = host.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0,
        (window.innerHeight - rect.top) / (window.innerHeight + rect.height)));
      const azimuth = (progress - 0.5) * 0.85;
      const dist = 12 * distScale * dolly;
      camera.position.x += (Math.sin(azimuth) * dist + parallaxX * 1.2 - camera.position.x) * (snap ? 1 : 0.045);
      camera.position.y += (((5.4 - progress * 1.7) - parallaxY * 1.1) * distScale - camera.position.y) * (snap ? 1 : 0.045);
      camera.position.z += (Math.cos(azimuth) * dist - camera.position.z) * (snap ? 1 : 0.045);
      camera.lookAt(lookTarget);

      renderer.render(scene, camera);
    };

    let raf = null;
    let last = performance.now();
    let visible = true;

    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      updateFrame(dt);
    };
    const start = () => {
      if (raf !== null || reduced || !visible || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      if (raf !== null) cancelAnimationFrame(raf);
      raf = null;
    };

    renderStaticRef.current = () => updateFrame(0, true);
    resize();
    if (reduced) updateFrame(0, true);
    else start();

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start(); else stop();
    }, { threshold: 0.02 });
    io.observe(host);
    const onVisibility = () => { if (document.hidden) stop(); else start(); };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      io.disconnect();
      resizeObserver?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", resize);
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      host.removeEventListener("pointerdown", onPointerDown);
      host.removeEventListener("pointerup", onPointerUp);
      renderStaticRef.current = null;
      scene.traverse((obj) => {
        obj.geometry?.dispose?.();
        const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
        for (const m of mats) { m.map?.dispose?.(); m.dispose?.(); }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      role="img"
      aria-label="Interactive 3D model of the nine grahas orbiting Surya, the Sun. Select a graha from the list, or tap a planet in the model."
      style={{ position: "relative", width: "100%", height: "100%", minHeight: 320, touchAction: "pan-y" }}
    />
  );
}
