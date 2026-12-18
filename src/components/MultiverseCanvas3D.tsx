import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { MultiverseNode } from '../types/mcu';

interface MultiverseCanvas3DProps {
  nodes: MultiverseNode[];
  selectedId: string;
  onSelectNode: (id: string) => void;
  zoomSignal: number; // positive increments zoom in, negative increments zoom out, 0 reset
  resetTrigger: number;
}

export function MultiverseCanvas3D({
  nodes,
  selectedId,
  onSelectNode,
  zoomSignal,
  resetTrigger,
}: MultiverseCanvas3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const meshesRef = useRef<Map<string, THREE.Mesh>>(new Map());
  const haloRef = useRef<THREE.Mesh | null>(null);
  const [rendererMode, setRendererMode] = useState<'hardware' | 'software' | 'fallback'>('hardware');
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'default',
        alpha: false,
      });
    } catch {
      setWebglReady(false);
      setRendererMode('fallback');
      return;
    }

    const gl = renderer.getContext();
    let isSoftwareGl = false;
    try {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const rawRenderer = dbg
        ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '')
        : String(gl.getParameter(gl.RENDERER) || '');
      isSoftwareGl = /swiftshader|llvmpipe|softpipe|mesa|microsoft basic render/i.test(
        rawRenderer
      );
    } catch {
      isSoftwareGl = false;
    }

    setRendererMode(isSoftwareGl ? 'software' : 'hardware');

    if (isSoftwareGl) {
      renderer.setPixelRatio(1);
    } else {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    }

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 360);
    renderer.setSize(width, height, false);
    renderer.setClearColor(0x030306, 1);

    container.innerHTML = '';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 200);
    camera.position.set(0, 5.5, 16.5);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 6;
    controls.maxDistance = 32;
    controlsRef.current = controls;

    // Subtle cosmic reference rings
    const ringMat = new THREE.LineBasicMaterial({
      color: 0x3f3f46,
      transparent: true,
      opacity: 0.45,
    });
    for (const r of [4.2, 8.2]) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
      }
      const ringGeo = new THREE.BufferGeometry().setFromPoints(pts);
      scene.add(new THREE.LineLoop(ringGeo, ringMat));
    }

    // Subtle starfield (lightweight points)
    const starCount = isSoftwareGl ? 120 : 360;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 44 - 22;
      starPositions[i * 3 + 1] = (Math.sin(i * 78.233) * 19341.123 % 1) * 28 - 14;
      starPositions[i * 3 + 2] = (Math.cos(i * 39.425) * 28411.73 % 1) * 44 - 22;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xa1a1aa, size: 0.14 });
    scene.add(new THREE.Points(starGeo, starMat));

    // Lighting (cheap ambient + 1 point light)
    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const keyLight = new THREE.PointLight(0xffffff, 1.4, 50);
    keyLight.position.set(8, 12, 10);
    scene.add(keyLight);

    // Node Spheres + Connections
    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    const meshes = new Map<string, THREE.Mesh>();
    const sphereGeo = new THREE.SphereGeometry(0.62, isSoftwareGl ? 14 : 24, isSoftwareGl ? 10 : 18);

    for (const node of nodes) {
      const mat = new THREE.MeshLambertMaterial({
        color: new THREE.Color(node.color),
        emissive: new THREE.Color(node.color),
        emissiveIntensity: 0.35,
      });
      const mesh = new THREE.Mesh(sphereGeo, mat);
      mesh.position.set(node.position3D[0], node.position3D[1], node.position3D[2]);
      mesh.userData = { nodeId: node.id };
      scene.add(mesh);
      meshes.set(node.id, mesh);

      for (const conn of node.connections) {
        const target = nodeMap.get(conn.targetId);
        if (!target) continue;
        const lineGeo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(...node.position3D),
          new THREE.Vector3(...target.position3D),
        ]);
        const lineMat = new THREE.LineBasicMaterial({
          color: new THREE.Color(node.color),
          transparent: true,
          opacity: 0.52,
        });
        scene.add(new THREE.Line(lineGeo, lineMat));
      }
    }
    meshesRef.current = meshes;

    // Selection Halo Ring
    const haloGeo = new THREE.RingGeometry(0.88, 1.04, 32);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
    });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.rotation.x = Math.PI / 2;
    scene.add(halo);
    haloRef.current = halo;

    let rafId = 0;
    let renderPending = false;
    let disposed = false;

    const renderFrame = () => {
      renderPending = false;
      if (disposed) return;
      controls.update();
      renderer.render(scene, camera);
    };

    const requestRender = () => {
      if (disposed || renderPending) return;
      renderPending = true;
      rafId = window.requestAnimationFrame(renderFrame);
    };
    requestRenderRef.current = requestRender;

    controls.addEventListener('change', requestRender);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const onPointerDown = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(Array.from(meshes.values()), false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData?.nodeId as string | undefined;
        if (hitId) {
          onSelectNode(hitId);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 320);
        const h = Math.max(entry.contentRect.height, 360);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        requestRender();
      }
    });
    resizeObserver.observe(container);

    // Initial render
    requestRender();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('change', requestRender);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      controls.dispose();
      sphereGeo.dispose();
      ringMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      haloGeo.dispose();
      haloMat.dispose();
      renderer.dispose();
      container.innerHTML = '';
    };
  }, [nodes, onSelectNode]);

  // Update halo & highlight when selectedId changes
  useEffect(() => {
    const selectedMesh = meshesRef.current.get(selectedId);
    if (selectedMesh && haloRef.current) {
      haloRef.current.position.copy(selectedMesh.position);
    }
    meshesRef.current.forEach((mesh, id) => {
      const mat = mesh.material as THREE.MeshLambertMaterial;
      if (id === selectedId) {
        mesh.scale.set(1.32, 1.32, 1.32);
        mat.emissiveIntensity = 0.85;
      } else {
        mesh.scale.set(1, 1, 1);
        mat.emissiveIntensity = 0.35;
      }
    });
    requestRenderRef.current?.();
  }, [selectedId]);

  // Handle zoom controls
  useEffect(() => {
    if (zoomSignal === 0 || !cameraRef.current || !controlsRef.current) return;
    const cam = cameraRef.current;
    const target = controlsRef.current.target;
    const dir = cam.position.clone().sub(target);
    const factor = zoomSignal > 0 ? 0.82 : 1.22;
    const nextLen = THREE.MathUtils.clamp(dir.length() * factor, 6, 32);
    dir.setLength(nextLen);
    cam.position.copy(target).add(dir);
    requestRenderRef.current?.();
  }, [zoomSignal]);

  // Handle reset camera
  useEffect(() => {
    if (resetTrigger === 0 || !cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.set(0, 5.5, 16.5);
    controlsRef.current.target.set(0, 0, 0);
    requestRenderRef.current?.();
  }, [resetTrigger]);

  if (!webglReady) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-zinc-950 text-zinc-300 text-sm p-6 text-center">
        Interactive 3D WebGL context unavailable on this device. Use the node directory alongside this panel to inspect every reality.
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-selected-node={selectedId}
      data-node-count={nodes.length}
      data-renderer-mode={rendererMode}
      className="w-full h-full bg-[#030306]"
    />
  );
}
