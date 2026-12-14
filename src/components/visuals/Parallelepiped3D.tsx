import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

interface Props {
  v1: [number, number, number];
  v2: [number, number, number];
  v3: [number, number, number];
}

/** Visualiza en 3D el paralelepípedo generado por las tres columnas de una matriz 3×3. */
export function Parallelepiped3D({ v1, v2, v3 }: Props) {
  const mount = useRef<HTMLDivElement>(null);
  const action = useRef<(name: string) => void>(() => {});
  const [error, setError] = useState(false);
  const signature = JSON.stringify([v1, v2, v3]);

  useEffect(() => {
    const container = mount.current;
    if (!container) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      setError(true);
      return;
    }
    setError(false);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#101f29');

    const a = new THREE.Vector3(...v1);
    const b = new THREE.Vector3(...v2);
    const c = new THREE.Vector3(...v3);
    const vertices = [
      new THREE.Vector3(0, 0, 0),
      a,
      b,
      c,
      a.clone().add(b),
      a.clone().add(c),
      b.clone().add(c),
      a.clone().add(b).add(c),
    ];
    const maxCoord = Math.max(
      ...vertices.flatMap((p) => [Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)]),
      3,
    );
    const extent = maxCoord * 1.4;

    const camera = new THREE.PerspectiveCamera(45, 1, extent / 10000, extent * 100);
    const initial = new THREE.Vector3(1.1, 0.9, 1.3).normalize().multiplyScalar(extent * 2.8);
    camera.position.copy(initial);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

    const canvas = renderer.domElement;
    canvas.tabIndex = 0;
    canvas.setAttribute(
      'aria-label',
      'Escena 3D del paralelepípedo generado por las columnas de la matriz 3×3. Usa las flechas o el ratón para orbitar.',
    );
    canvas.setAttribute('role', 'img');
    container.appendChild(canvas);

    const render = () => renderer.render(scene, camera);
    const controls = new OrbitControls(camera, canvas);
    controls.enablePan = false;
    controls.minDistance = extent * 0.2;
    controls.maxDistance = extent * 8;
    controls.addEventListener('change', render);

    scene.add(new THREE.GridHelper(extent * 2, 12, 0x426275, 0x253a48));
    scene.add(new THREE.AxesHelper(extent));

    const addArrow = (vec: THREE.Vector3, color: number) => {
      const length = vec.length();
      if (length > 0) {
        scene.add(
          new THREE.ArrowHelper(
            vec.clone().normalize(),
            new THREE.Vector3(),
            length,
            color,
            Math.min(length * 0.2, extent * 0.12),
            Math.min(length * 0.08, extent * 0.05),
          ),
        );
      }
    };
    addArrow(a, 0x55b9e7);
    addArrow(b, 0xf4ad4e);
    addArrow(c, 0xb8e986);

    const [p0, pA, pB, pC, pAB, pAC, pBC, pABC] = vertices;
    const facePairs: [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3][] = [
      [p0, pA, pAB, pB],
      [pC, pAC, pABC, pBC],
      [p0, pA, pAC, pC],
      [pB, pAB, pABC, pBC],
      [p0, pB, pBC, pC],
      [pA, pAB, pABC, pAC],
    ];
    const triPoints: THREE.Vector3[] = [];
    for (const [q0, q1, q2, q3] of facePairs) {
      triPoints.push(q0, q1, q2, q0, q2, q3);
    }
    const meshGeo = new THREE.BufferGeometry().setFromPoints(triPoints);
    const meshMat = new THREE.MeshBasicMaterial({
      color: 0x3b8fb8,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    scene.add(new THREE.Mesh(meshGeo, meshMat));

    const edges: [THREE.Vector3, THREE.Vector3][] = [
      [p0, pA],
      [p0, pB],
      [p0, pC],
      [pA, pAB],
      [pA, pAC],
      [pB, pAB],
      [pB, pBC],
      [pC, pAC],
      [pC, pBC],
      [pAB, pABC],
      [pAC, pABC],
      [pBC, pABC],
    ];
    const lineGeo = new THREE.BufferGeometry().setFromPoints(edges.flat());
    const lineMat = new THREE.LineBasicMaterial({ color: 0x9fd2ea });
    scene.add(new THREE.LineSegments(lineGeo, lineMat));

    const resize = () => {
      const width = container.clientWidth || 400;
      const height = container.clientHeight || 300;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      render();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();

    const orbit = (dx: number, dy: number) => {
      const offset = camera.position.clone().sub(controls.target);
      const spherical = new THREE.Spherical().setFromVector3(offset);
      spherical.theta += dx;
      spherical.phi = Math.max(0.15, Math.min(Math.PI - 0.15, spherical.phi + dy));
      camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(spherical));
      controls.update();
    };
    const zoom = (factor: number) => {
      const offset = camera.position.clone().sub(controls.target).multiplyScalar(factor);
      const length = offset.length();
      if (length >= controls.minDistance && length <= controls.maxDistance) {
        camera.position.copy(controls.target).add(offset);
        controls.update();
      }
    };
    action.current = (name: string) => {
      if (name === 'in') zoom(0.8);
      if (name === 'out') zoom(1.25);
      if (name === 'reset') {
        camera.position.copy(initial);
        controls.target.set(0, 0, 0);
        controls.update();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') orbit(0.15, 0);
      else if (e.key === 'ArrowRight') orbit(-0.15, 0);
      else if (e.key === 'ArrowUp') orbit(0, -0.15);
      else if (e.key === 'ArrowDown') orbit(0, 0.15);
      else return;
      e.preventDefault();
    };
    canvas.addEventListener('keydown', onKey);

    return () => {
      observer.disconnect();
      canvas.removeEventListener('keydown', onKey);
      controls.dispose();
      meshGeo.dispose();
      meshMat.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, [signature]);

  if (error) {
    return (
      <div className="empty-result">
        <p>Tu navegador no pudo abrir la escena 3D WebGL.</p>
      </div>
    );
  }

  return (
    <div className="viewport-frame">
      <div ref={mount} className="viewport-canvas" />
      <div className="viewport-controls">
        <button type="button" onClick={() => action.current('in')}>
          Acercar
        </button>
        <button type="button" onClick={() => action.current('out')}>
          Alejar
        </button>
        <button type="button" onClick={() => action.current('reset')}>
          Restablecer vista
        </button>
      </div>
    </div>
  );
}
