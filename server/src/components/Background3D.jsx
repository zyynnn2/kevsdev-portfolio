import { useEffect, useRef } from "react";
import * as THREE from "three";

const cssColor = (name, fallback) => {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  if (!v) return new THREE.Color(fallback);
  const [h, s, l] = v.split(/\s+/);
  return new THREE.Color(`hsl(${h}, ${s}, ${l})`);
};

// nx: -1..1 across the visible width, y: world height, z: depth
const SHAPES = [
  { geo: () => new THREE.IcosahedronGeometry(1.8, 0), nx: -1.25, y: 0, z: -6 },
  { geo: () => new THREE.TorusKnotGeometry(0.9, 0.3, 90, 12), nx: 0.86, y: -3.5, z: -2 },
  { geo: () => new THREE.OctahedronGeometry(1.3), nx: -0.74, y: -9, z: -1 },
  { geo: () => new THREE.DodecahedronGeometry(1.2), nx: 0.8, y: -14, z: -5 },
  { geo: () => new THREE.BoxGeometry(1.6, 1.6, 1.6), nx: -0.86, y: -19, z: -3 },
  { geo: () => new THREE.TetrahedronGeometry(1.6), nx: 0.72, y: -24, z: -2 },
  { geo: () => new THREE.TorusGeometry(1.2, 0.35, 12, 40), nx: -0.6, y: -28, z: -6 },
  { geo: () => new THREE.IcosahedronGeometry(1.1, 0), nx: 0.92, y: 7, z: -9 },
  { geo: () => new THREE.BoxGeometry(0.9, 0.9, 0.9), nx: 0.55, y: -7, z: 1 },
  { geo: () => new THREE.OctahedronGeometry(0.8), nx: -0.5, y: -22, z: 1 },
];
const TRAVEL = 30; // how far the camera drops over the full page scroll

export default function Background3D() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
    } catch (e) {
      return; // no WebGL: the page still looks fine without it
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.set(0, 0, 14);

    const bg = cssColor("--background", "#0b0916");
    scene.fog = new THREE.Fog(bg, 14, 34);
    scene.add(new THREE.HemisphereLight(0xcfc3ff, 0x1a1030, 1.2));
    const key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(4, 6, 8);
    scene.add(key);

    const solid = cssColor("--secondary", "#1d1738");
    const lineMat = new THREE.LineBasicMaterial({ color: cssColor("--primary", "#a78bfa"), transparent: true, opacity: 0.5 });

    const solidMats = [];
    const meshes = SHAPES.map((spec, i) => {
      const geo = spec.geo();
      const mat = new THREE.MeshStandardMaterial({ color: solid, flatShading: true, roughness: 0.65, metalness: 0.1 });
      solidMats.push(mat);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), lineMat));
      mesh.userData = { spec, spin: (0.08 + (i % 4) * 0.035) * (i % 2 ? 1 : -1), phase: i * 1.7 };
      mesh.rotation.set(i, i * 0.6, 0);
      scene.add(mesh);
      return mesh;
    });

    // tiny dust
    const N = 260;
    const arr = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 40;
      arr[i * 3 + 1] = Math.random() * -40 + 8;
      arr[i * 3 + 2] = Math.random() * -18 + 3;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    const dustMat = new THREE.PointsMaterial({ size: 0.07, color: cssColor("--muted-foreground", "#9a93b8"), transparent: true, opacity: 0.55 });
    scene.add(new THREE.Points(dustGeo, dustMat));

    let aspect = 1, visW = 20;
    function layout() {
      const w = window.innerWidth, h = window.innerHeight;
      renderer.setSize(w, h, false);
      aspect = w / h;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      visW = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z * aspect;
      const s = aspect < 1 ? 0.55 : 1;
      meshes.forEach((m) => {
        const { spec } = m.userData;
        m.userData.baseY = spec.y;
        m.position.set(spec.nx * (visW / 2), spec.y, spec.z);
        m.scale.setScalar(s);
      });
    }

    let mx = 0;
    function onMove(e) { mx = (e.clientX / window.innerWidth) * 2 - 1; }
    function scrollY01() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return max > 0 ? window.scrollY / max : 0;
    }
    function draw(t) {
      meshes.forEach((m) => {
        if (!reduced) {
          m.rotation.x += m.userData.spin * 0.016;
          m.rotation.y += m.userData.spin * 0.022;
          m.position.y = m.userData.baseY + Math.sin(t * 0.0006 + m.userData.phase) * 0.3;
        }
      });
      camera.position.y += (-scrollY01() * TRAVEL - camera.position.y) * 0.08;
      camera.position.x += (mx * 0.9 - camera.position.x) * 0.04;
      camera.lookAt(camera.position.x * 0.3, camera.position.y, 0);
      renderer.render(scene, camera);
    }

    function recolor() {
      scene.fog.color.copy(cssColor("--background", "#0b0916"));
      solidMats.forEach((m) => m.color.copy(cssColor("--secondary", "#1d1738")));
      lineMat.color.copy(cssColor("--primary", "#a78bfa"));
      dustMat.color.copy(cssColor("--muted-foreground", "#9a93b8"));
      if (reduced) draw(0);
    }

    layout();
    window.addEventListener("resize", layout);
    window.addEventListener("themechange", recolor);

    let raf;
    if (reduced) {
      const redraw = () => draw(0);
      window.addEventListener("scroll", redraw, { passive: true });
      window.addEventListener("resize", redraw);
      redraw();
      return () => {
        window.removeEventListener("scroll", redraw);
        window.removeEventListener("resize", redraw);
        window.removeEventListener("resize", layout);
        window.removeEventListener("themechange", recolor);
        renderer.dispose();
      };
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    const loop = (t) => {
      if (!document.hidden) draw(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", layout);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("themechange", recolor);
      meshes.forEach((m) => { m.geometry.dispose(); m.children.forEach((c) => c.geometry?.dispose()); m.material.dispose(); });
      lineMat.dispose(); dustGeo.dispose(); dustMat.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 -z-10 h-full w-full opacity-40 md:opacity-60 dark:opacity-60 dark:md:opacity-90" />;
}
