import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface HeroIngotCanvasProps {
  onReady?: () => void;
}

export default function HeroIngotCanvas({ onReady }: HeroIngotCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 390;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 5.2);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4, 5, 4);
    scene.add(keyLight);

    const amberRim = new THREE.PointLight(0xf5a623, 8, 12);
    amberRim.position.set(-2.6, -1.2, 2.2);
    scene.add(amberRim);

    const coolFill = new THREE.DirectionalLight(0x7aa7e8, 1.1);
    coolFill.position.set(-4, 2, -3);
    scene.add(coolFill);

    const group = new THREE.Group();
    scene.add(group);

    const shape = new THREE.Shape();
    shape.moveTo(-1.15, -0.45);
    shape.lineTo(1.15, -0.45);
    shape.lineTo(0.88, 0.45);
    shape.lineTo(-0.88, 0.45);
    shape.closePath();

    const ingotGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 1.5,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.1,
      bevelSegments: 4,
    });
    ingotGeo.center();

    const metalMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#c8d3e3'),
      metalness: 0.96,
      roughness: 0.16,
      clearcoat: 0.45,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.6,
    });

    const ingotMesh = new THREE.Mesh(ingotGeo, metalMat);
    ingotMesh.rotation.set(0.32, -0.55, 0.12);
    group.add(ingotMesh);

    const crystalGeo = new THREE.OctahedronGeometry(0.24, 0);
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#f5a623'),
      metalness: 0.92,
      roughness: 0.18,
      clearcoat: 0.6,
      envMapIntensity: 1.5,
    });

    const crystalA = new THREE.Mesh(crystalGeo, crystalMat);
    crystalA.position.set(-1.55, 0.78, 0.45);
    group.add(crystalA);

    const crystalB = new THREE.Mesh(crystalGeo, metalMat);
    crystalB.scale.setScalar(0.75);
    crystalB.position.set(1.5, -0.68, -0.3);
    group.add(crystalB);

    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetPointer.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetPointer.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let inViewport = true;
    let tabVisible = !document.hidden;
    let transitioning = document.documentElement.hasAttribute('data-transitioning');
    let rafId = 0;
    let firstFrameRendered = false;
    const startTime = performance.now();

    const shouldRun = () => !disposed && inViewport && tabVisible && !transitioning;

    const animate = (now: number) => {
      rafId = 0;
      if (!shouldRun()) return;

      const t = (now - startTime) * 0.001;
      currentPointer.x += (targetPointer.x - currentPointer.x) * 0.05;
      currentPointer.y += (targetPointer.y - currentPointer.y) * 0.05;

      group.rotation.y = t * 0.28 + currentPointer.x * 0.35;
      group.rotation.x = Math.sin(t * 0.4) * 0.08 + currentPointer.y * 0.22;
      group.position.y = Math.sin(t * 0.9) * 0.08;

      crystalA.rotation.set(t * 0.5, t * 0.7, 0);
      crystalB.rotation.set(-t * 0.4, t * 0.6, 0.3);

      renderer.render(scene, camera);

      if (!firstFrameRendered) {
        firstFrameRendered = true;
        onReady?.();
      }

      if (shouldRun()) {
        rafId = requestAnimationFrame(animate);
      }
    };

    const startLoop = () => {
      if (!rafId && shouldRun()) {
        rafId = requestAnimationFrame(animate);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inViewport = entries[0]?.isIntersecting ?? true;
        if (inViewport) startLoop();
      },
      { threshold: 0.05 },
    );
    observer.observe(container);

    const onVisibilityChange = () => {
      tabVisible = !document.hidden;
      if (tabVisible) startLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const transitionObserver = new MutationObserver(() => {
      transitioning = document.documentElement.hasAttribute('data-transitioning');
      if (!transitioning) startLoop();
    });
    transitionObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-transitioning'],
    });

    const onContextLost = (e: Event) => {
      e.preventDefault();
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);

    startLoop();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      transitionObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost, false);
      ingotGeo.dispose();
      crystalGeo.dispose();
      metalMat.dispose();
      crystalMat.dispose();
      envTexture.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onReady]);

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 3D metallic ingot visualization"
      className="h-full w-full"
    />
  );
}
