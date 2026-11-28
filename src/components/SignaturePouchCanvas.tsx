import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { FarsanProduct } from '@/types/farsan';
import { createSculptedPouchMesh, disposeMeshResources } from '@/three/pouchBuilder';
import { startVisibilityAwareRenderLoop } from '@/three/renderLoop';

interface SignaturePouchCanvasProps {
  product: FarsanProduct;
  canvasId?: string;
  autoRotate?: boolean;
  resetSignal?: number;
}

const MAX_TILT_X_RAD = 0.45;
const INERTIA_DAMPING = 0.92;
const IDLE_RESUME_DELAY_MS = 2200;

/**
 * Interactive Three.js 3D 360-degree pouch viewer supporting Studio RoomEnvironment lighting,
 * horizontal + vertical drag rotation with momentum inertia, and smooth auto-turntable resume.
 */
export function SignaturePouchCanvas({
  product,
  canvasId = 'signature-3d-canvas',
  autoRotate = true,
  resetSignal = 0,
}: SignaturePouchCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const activeMeshRef = useRef<THREE.Mesh | null>(null);
  const autoRotateRef = useRef<boolean>(autoRotate);
  const targetRotationRef = useRef<{ x: number; y: number }>({ x: 0.04, y: 0.25 });

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    targetRotationRef.current = { x: 0.04, y: 0.25 };
  }, [resetSignal, product.id]);

  useEffect(() => {
    const canvasElement = canvasRef.current;
    if (!canvasElement) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasElement,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnvironment = new RoomEnvironment();
    const environmentTarget = pmremGenerator.fromScene(roomEnvironment, 0.04);
    scene.environment = environmentTarget.texture;
    roomEnvironment.dispose();

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
    camera.position.set(0, 0.1, 4.25);

    scene.add(new THREE.AmbientLight(0xfff5e8, 0.78));
    const keyLight = new THREE.DirectionalLight(0xfff9f1, 1.18);
    keyLight.position.set(3, 5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xf4b942, 0.9, 12);
    rimLight.position.set(-3, 2, 2);
    scene.add(rimLight);

    const warmFillLight = new THREE.PointLight(0xe97927, 0.45, 10);
    warmFillLight.position.set(3, -1.5, 2.5);
    scene.add(warmFillLight);

    let isDragging = false;
    let previousPointerX = 0;
    let previousPointerY = 0;
    let velocityX = 0;
    let velocityY = 0;
    let lastInteractionTimestamp = 0;

    /** Begin manual 360-degree pouch rotation drag on pointer press. */
    function handlePointerDown(event: PointerEvent): void {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      isDragging = true;
      previousPointerX = event.clientX;
      previousPointerY = event.clientY;
      velocityX = 0;
      velocityY = 0;
      lastInteractionTimestamp = performance.now();
      if (canvasElement) {
        try {
          canvasElement.setPointerCapture(event.pointerId);
        } catch {
          // Ignore if pointer capture is unavailable.
        }
      }
    }

    /** End manual pouch rotation drag when pointer releases. */
    function handlePointerUp(event: PointerEvent): void {
      isDragging = false;
      lastInteractionTimestamp = performance.now();
      if (canvasElement) {
        try {
          if (canvasElement.hasPointerCapture(event.pointerId)) {
            canvasElement.releasePointerCapture(event.pointerId);
          }
        } catch {
          // Ignore if pointer capture already cleared.
        }
      }
    }

    /** Rotate and tilt the spotlight 3D pouch smoothly while dragging. */
    function handlePointerMove(event: PointerEvent): void {
      if (!isDragging) return;
      const deltaX = event.clientX - previousPointerX;
      const deltaY = event.clientY - previousPointerY;

      velocityY = deltaX * 0.013;
      velocityX = deltaY * 0.008;

      targetRotationRef.current.y += velocityY;
      targetRotationRef.current.x = Math.max(
        -MAX_TILT_X_RAD,
        Math.min(MAX_TILT_X_RAD, targetRotationRef.current.x + velocityX)
      );

      previousPointerX = event.clientX;
      previousPointerY = event.clientY;
      lastInteractionTimestamp = performance.now();
    }

    /** Keep the Three.js renderer aspect ratio synchronized with container size. */
    function handleResize(): void {
      if (!canvasElement) return;
      const width = canvasElement.clientWidth;
      const height = canvasElement.clientHeight;
      if (width === 0 || height === 0) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }

    handleResize();
    window.addEventListener('resize', handleResize);
    canvasElement.addEventListener('pointerdown', handlePointerDown);
    canvasElement.addEventListener('pointerup', handlePointerUp);
    canvasElement.addEventListener('pointercancel', handlePointerUp);
    canvasElement.addEventListener('pointermove', handlePointerMove);

    const clock = new THREE.Clock();

    /** Render one frame of the 3D pouch with drag inertia, gentle float, and optional slow idle spin. */
    function renderSignatureScene(): void {
      const elapsedSeconds = reducedMotion ? 0 : clock.getElapsedTime();

      if (!isDragging) {
        if (Math.abs(velocityY) > 0.0005 || Math.abs(velocityX) > 0.0005) {
          targetRotationRef.current.y += velocityY;
          targetRotationRef.current.x = Math.max(
            -MAX_TILT_X_RAD,
            Math.min(MAX_TILT_X_RAD, targetRotationRef.current.x + velocityX)
          );
          velocityY *= INERTIA_DAMPING;
          velocityX *= INERTIA_DAMPING;
        } else if (
          autoRotateRef.current &&
          !reducedMotion &&
          performance.now() - lastInteractionTimestamp > IDLE_RESUME_DELAY_MS
        ) {
          targetRotationRef.current.y += 0.0045;
          targetRotationRef.current.x += (0.04 - targetRotationRef.current.x) * 0.03;
        }
      }

      if (activeMeshRef.current) {
        activeMeshRef.current.rotation.y +=
          (targetRotationRef.current.y - activeMeshRef.current.rotation.y) * 0.18;
        activeMeshRef.current.rotation.x +=
          (targetRotationRef.current.x - activeMeshRef.current.rotation.x) * 0.18;
        activeMeshRef.current.position.y = reducedMotion ? 0 : Math.sin(elapsedSeconds * 1.4) * 0.05;
      }

      renderer.render(scene, camera);
    }

    // Frames are drawn only while this canvas is on screen and the tab is in the foreground.
    const stopRenderLoop = startVisibilityAwareRenderLoop(canvasElement, renderSignatureScene);

    return () => {
      stopRenderLoop();
      window.removeEventListener('resize', handleResize);
      canvasElement.removeEventListener('pointerdown', handlePointerDown);
      canvasElement.removeEventListener('pointerup', handlePointerUp);
      canvasElement.removeEventListener('pointercancel', handlePointerUp);
      canvasElement.removeEventListener('pointermove', handlePointerMove);

      if (activeMeshRef.current) {
        scene.remove(activeMeshRef.current);
        disposeMeshResources(activeMeshRef.current);
        activeMeshRef.current = null;
      }
      sceneRef.current = null;
      environmentTarget.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    if (activeMeshRef.current) {
      scene.remove(activeMeshRef.current);
      disposeMeshResources(activeMeshRef.current);
      activeMeshRef.current = null;
    }

    const nextPouchMesh = createSculptedPouchMesh(product, 0);
    nextPouchMesh.scale.setScalar(1.22);
    nextPouchMesh.rotation.set(targetRotationRef.current.x, targetRotationRef.current.y, 0);
    scene.add(nextPouchMesh);
    activeMeshRef.current = nextPouchMesh;
  }, [product]);

  return (
    <canvas
      ref={canvasRef}
      id={canvasId}
      className="w-full h-full block cursor-grab active:cursor-grabbing touch-none select-none"
      aria-label={`Interactive 360-degree 3D snack pouch for ${product.title}`}
    />
  );
}
