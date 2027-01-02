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
  PerspectiveCamera,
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
 * The canvas is transparent so the page's deep-aubergine background shows
 * through. Animation pauses off-screen / in a hidden tab, and
 * prefers-reduced-motion renders a single static frame.
 */

const SAFFRON = "#e8a33d";
const PEACOCK = "#35b5a6"; // muted take on #2dd4bf
const IVORY = "#f4ecd8";
const AUBERGINE = "#1d1026";

// The six orbiting grahas. Radii/speeds are symbolic, not astronomical —
// spaced for legibility, inner bodies moving faster than outer ones.
const ORBITERS = [
  { name: "Budha",   radius: 2.0,  size: 0.16, speed: 0.52, phase: 0.7,  tilt: 0.05,  color: "#7fae9d" },
  { name: "Shukra",  radius: 2.65, size: 0.26, speed: 0.40, phase: 2.6,  tilt: -0.04, color: "#ecd9a8" },
  { name: "Chandra", radius: 3.3,  size: 0.22, speed: 0.46, phase: 4.4,  tilt: 0.08,  color: "#f2e8d5" },
  { name: "Mangala",  radius: 3.95, size: 0.20, speed: 0.33, phase: 1.5,  tilt: -0.06, color: "#c65b3a" },
  { name: "Guru",    radius: 4.7,  size: 0.43, speed: 0.21, phase: 5.5,  tilt: 0.03,  color: "#d9a05b", bands: ["#e8c493", "#c98d4e", "#f0d9b0", "#b57a3e", "#e3ba82"] },
  { name: "Shani",   radius: 5.55, size: 0.36, speed: 0.15, phase: 3.4,  tilt: -0.03, color: "#b3a284", ring: true },
];

// Rahu & Ketu: shadow grahas — translucent nodes, always opposite each
// other on a ring tilted against the ecliptic (the Moon's orbital plane).
const NODES = [
  { name: "Rahu", phase: 0.9, color: "#9a7bc8" },
  { name: "Ketu", phase: 0.9 + Math.PI, color: "#5f8f8a" },
];
const NODE_RADIUS = 6.25;

function radialGlowTexture(inner, outer) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, inner);
  g.addColorStop(0.35, outer);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return new CanvasTexture(c);
}

function bandTexture(colors) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d");
  const bandH = c.height / colors.length;
  colors.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, i * bandH);
    for (let x = 0; x <= c.width; x += 16) {
      ctx.lineTo(x, i * bandH + Math.sin(x * 0.05 + i * 1.7) * 3);
    }
    ctx.lineTo(c.width, (i + 1) * bandH + 4);
    ctx.lineTo(0, (i + 1) * bandH + 4);
    ctx.closePath();
    ctx.fill();
  });
  return new CanvasTexture(c);
}

function labelTexture(text, fill) {
  const c = document.createElement("canvas");
  c.width = 320;
  c.height = 80;
  const ctx = c.getContext("2d");
  ctx.font = "600 38px Georgia, 'Times New Roman', serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(20,8,32,0.9)";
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
    renderer.setClearColor(new Color(AUBERGINE), 0); // transparent: page bg shows through
    renderer.domElement.style.display = "block";
    host.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(45, 1, 0.1, 120);
    camera.position.set(0, 4.6, 12);

    scene.add(new AmbientLight(new Color(IVORY), 0.55));
    const sunLight = new PointLight(new Color(SAFFRON), 60, 0, 1.4);
    scene.add(sunLight);
    const fill = new DirectionalLight(new Color(PEACOCK), 0.35);
    fill.position.set(-6, 4, 8);
    scene.add(fill);

    // ---- Stars -----------------------------------------------------------
    const starCount = window.innerWidth < 640 ? 500 : 950;
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    const palette = [new Color(IVORY), new Color("#e8c987"), new Color(PEACOCK), new Color("#9a8cff")];
    for (let i = 0; i < starCount; i++) {
      const r = 15 + Math.random() * 22;
      const t = Math.random() * Math.PI * 2;
      const p = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(p) * Math.cos(t);
      starPos[i * 3 + 1] = r * Math.sin(p) * Math.sin(t) * 0.7;
      starPos[i * 3 + 2] = r * Math.cos(p) - 8;
      const c = palette[Math.random() < 0.62 ? 0 : 1 + Math.floor(Math.random() * 3)];
      starCol[i * 3] = c.r; starCol[i * 3 + 1] = c.g; starCol[i * 3 + 2] = c.b;
    }
    const starGeo = new BufferGeometry();
    starGeo.setAttribute("position", new BufferAttribute(starPos, 3));
    starGeo.setAttribute("color", new BufferAttribute(starCol, 3));
    const stars = new Points(starGeo, new PointsMaterial({
      size: 0.07, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false,
    }));
    scene.add(stars);

    // ---- Bodies ----------------------------------------------------------
    // Each entry: { name, group, mesh, hit, label, glow, orbit, angle, speed, radius, size, baseOrbitOpacity }
    const bodies = [];
    const hitMeshes = [];

    const makeLabel = (name) => {
      const sprite = new Sprite(new SpriteMaterial({
        map: labelTexture(name, IVORY), transparent: true, opacity: 0.82, depthWrite: false,
      }));
      sprite.scale.set(1.25, 0.31, 1);
      scene.add(sprite);
      return sprite;
    };

    const makeGlowRing = (size) => {
      const ring = new Mesh(
        new TorusGeometry(size * 1.85, 0.014, 8, 72),
        new MeshBasicMaterial({ color: new Color(SAFFRON), transparent: true, opacity: 0, depthWrite: false })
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
      new MeshBasicMaterial({ map: bandTexture(["#f7c65c", "#e8a33d", "#f9d488", "#e0952f", "#f3b84e"]) })
    );
    sunGroup.add(sun);
    const corona = new Sprite(new SpriteMaterial({
      map: radialGlowTexture("rgba(255,214,140,0.95)", "rgba(232,163,61,0.38)"),
      transparent: true, blending: AdditiveBlending, depthWrite: false,
    }));
    corona.scale.set(4.6, 4.6, 1);
    sunGroup.add(corona);
    const sunHalo = new Mesh(
      new SphereGeometry(1.02, 32, 32),
      new MeshBasicMaterial({ color: new Color(SAFFRON), transparent: true, opacity: 0.16, blending: AdditiveBlending, depthWrite: false })
    );
    sunGroup.add(sunHalo);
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

      const orbit = orbitLine(cfg.radius, new Color(IVORY), 0.16);
      orbitGroup.add(orbit);

      const group = new Group();
      orbitGroup.add(group);
      const color = new Color(cfg.color);
      const mesh = new Mesh(
        new SphereGeometry(cfg.size, 36, 36),
        new MeshStandardMaterial({
          color,
          map: cfg.bands ? bandTexture(cfg.bands) : null,
          roughness: 0.72,
          metalness: 0.05,
          emissive: color.clone().multiplyScalar(0.16),
        })
      );
      group.add(mesh);

      if (cfg.ring) {
        // Shani's ring.
        const ring = new Mesh(
          new TorusGeometry(cfg.size * 1.75, cfg.size * 0.16, 10, 72),
          new MeshStandardMaterial({
            color: new Color("#c9b48a"),
            roughness: 0.9, transparent: true, opacity: 0.85,
          })
        );
        ring.rotation.x = Math.PI / 2.4;
        ring.scale.z = 0.35;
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
    const nodeRing = orbitLine(NODE_RADIUS, new Color(PEACOCK), 0.4, true);
    nodeGroup.add(nodeRing);

    for (const cfg of NODES) {
      const group = new Group();
      nodeGroup.add(group);
      const color = new Color(cfg.color);
      const mesh = new Mesh(
        new SphereGeometry(0.24, 32, 32),
        new MeshStandardMaterial({
          color, transparent: true, opacity: 0.5, roughness: 0.35,
          emissive: color.clone().multiplyScalar(0.45), depthWrite: false,
        })
      );
      group.add(mesh);
      const shell = new Mesh(
        new SphereGeometry(0.34, 18, 12),
        new MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.32 })
      );
      group.add(shell);
      const core = new Mesh(
        new SphereGeometry(0.07, 16, 16),
        new MeshBasicMaterial({ color: new Color(IVORY), transparent: true, opacity: 0.9 })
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
      const pulse = 1 + Math.sin(elapsed * 1.6) * 0.045;
      corona.scale.set(4.6 * pulse, 4.6 * pulse, 1);
      sunHalo.material.opacity = 0.13 + Math.sin(elapsed * 1.6) * 0.035;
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
          b.orbit.material.color.set(isSel ? SAFFRON : b.name === "Rahu" || b.name === "Ketu" ? PEACOCK : IVORY);
        }
      }

      // Shared Rahu/Ketu nodal ring highlights when either node is selected.
      const nodeSel = sel === "Rahu" || sel === "Ketu";
      nodeRing.material.opacity += ((nodeSel ? 0.9 : 0.4) - nodeRing.material.opacity) * ease;
      nodeRing.material.color.set(nodeSel ? SAFFRON : PEACOCK);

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
      camera.position.x += (parallaxX * 1.6 - camera.position.x) * (snap ? 1 : 0.045);
      camera.position.y += ((4.6 - parallaxY * 1.1) * distScale - camera.position.y) * (snap ? 1 : 0.045);
      camera.position.z += (12 * distScale * dolly - camera.position.z) * (snap ? 1 : 0.045);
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
