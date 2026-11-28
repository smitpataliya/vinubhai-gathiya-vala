import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { useLanguage } from '@/i18n/languageContext';
import type { FarsanProduct } from '@/types/farsan';
import { createSculptedPouchMesh, disposeMeshResources } from '@/three/pouchBuilder';
import { startVisibilityAwareRenderLoop } from '@/three/renderLoop';

interface HeroCarouselCanvasProps {
  products: FarsanProduct[];
  activeIndex: number;
  onSelectIndex: (nextIndex: number) => void;
  /** Called when the browser drops the WebGL context so the page can swap in the photo carousel. */
  onWebGLUnavailable?: () => void;
}

interface FloatingSnackRecord {
  mesh: THREE.Mesh;
  baseY: number;
  phase: number;
  speed: number;
}

const MOBILE_BREAKPOINT_PX = 768;
const TABLET_BREAKPOINT_PX = 1024;
const DRAG_ACTIVATION_PX = 6;
// Fraction of the canvas width the finger must travel to move the carousel by one product.
// Scaling by canvas width keeps the swipe feel consistent from small phones to wide desktops.
const DRAG_WIDTH_FRACTION_PER_STEP_MOBILE = 0.4;
const DRAG_WIDTH_FRACTION_PER_STEP_TABLET = 0.3;
const DRAG_WIDTH_FRACTION_PER_STEP_DESKTOP = 0.25;
const FLICK_DISTANCE_PX = 24;
const WHEEL_SWIPE_COOLDOWN_MS = 260;

/**
 * Real-time Three.js WebGL elliptical 3D carousel stage for snack pouches,
 * supporting Studio RoomEnvironment lighting, 1:1 pointer left/right drag & touch swipe
 * with momentum snap, horizontal trackpad wheel swipe, raycast click-to-focus, and mouse parallax.
 */
export function HeroCarouselCanvas({
  products,
  activeIndex,
  onSelectIndex,
  onWebGLUnavailable,
}: HeroCarouselCanvasProps) {
  const { t } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeIndexRef = useRef<number>(activeIndex);
  const onSelectIndexRef = useRef(onSelectIndex);
  const onWebGLUnavailableRef = useRef(onWebGLUnavailable);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    onSelectIndexRef.current = onSelectIndex;
  }, [onSelectIndex]);

  useEffect(() => {
    onWebGLUnavailableRef.current = onWebGLUnavailable;
  }, [onWebGLUnavailable]);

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
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnvironment = new RoomEnvironment();
    const environmentTarget = pmremGenerator.fromScene(roomEnvironment, 0.04);
    scene.environment = environmentTarget.texture;
    roomEnvironment.dispose();

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0.55, 8.2);
    camera.lookAt(0, 0, 0);

    // 3-point warm editorial studio lighting
    const ambientLight = new THREE.AmbientLight(0xfff5e8, 0.72);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff9f1, 1.15);
    keyLight.position.set(4.5, 6.5, 7);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xf4b942, 0.95, 18);
    rimLight.position.set(-5, 2.5, 3);
    scene.add(rimLight);

    const maroonBounceLight = new THREE.PointLight(0x781f2b, 0.5, 16);
    maroonBounceLight.position.set(0, -3, -2);
    scene.add(maroonBounceLight);

    // Background Deep Maroon sculptural knot
    const sculptureGeometry = new THREE.TorusKnotGeometry(2.55, 0.36, 128, 24, 2, 3);
    const sculptureMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x781f2b,
      roughness: 0.32,
      metalness: 0.22,
      clearcoat: 0.4,
      clearcoatRoughness: 0.25,
    });
    const sculptureMesh = new THREE.Mesh(sculptureGeometry, sculptureMaterial);
    sculptureMesh.position.set(0, 0.25, -3.4);
    scene.add(sculptureMesh);

    // 3D snack pouch carousel group
    const carouselGroup = new THREE.Group();
    scene.add(carouselGroup);

    const pouchMeshes = products.map((productItem, productIndex) => {
      const pouchMesh = createSculptedPouchMesh(productItem, productIndex);
      carouselGroup.add(pouchMesh);
      return pouchMesh;
    });

    // Subtle golden studio pedestal ring beneath the active front pouch
    const pedestalRingGeometry = new THREE.RingGeometry(1.15, 1.24, 64);
    const pedestalRingMaterial = new THREE.MeshBasicMaterial({
      color: 0xf4b942,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
    });
    const pedestalRingMesh = new THREE.Mesh(pedestalRingGeometry, pedestalRingMaterial);
    pedestalRingMesh.rotation.x = -Math.PI / 2;
    pedestalRingMesh.position.set(0, -1.68, 2.45);
    scene.add(pedestalRingMesh);

    // Floating 3D farsan pieces (gathiya, sev, kachori)
    const foodGroup = new THREE.Group();
    scene.add(foodGroup);
    const floatingSnacks: FloatingSnackRecord[] = [];

    const gathiyaMaterial = new THREE.MeshStandardMaterial({ color: 0xf4b942, roughness: 0.55 });
    const sevMaterial = new THREE.MeshStandardMaterial({ color: 0xe97927, roughness: 0.45 });
    const kachoriMaterial = new THREE.MeshStandardMaterial({ color: 0xc86e29, roughness: 0.6 });

    const floatingItemCount = 18;
    for (let itemIndex = 0; itemIndex < floatingItemCount; itemIndex += 1) {
      let snackMesh: THREE.Mesh;
      if (itemIndex % 3 === 0) {
        const gathiyaCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.22, -0.05, 0),
          new THREE.Vector3(0, 0.08, 0.04),
          new THREE.Vector3(0.22, -0.03, 0),
        ]);
        snackMesh = new THREE.Mesh(
          new THREE.TubeGeometry(gathiyaCurve, 10, 0.048, 8, false),
          gathiyaMaterial
        );
      } else if (itemIndex % 3 === 1) {
        const sevCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.18, 0, 0),
          new THREE.Vector3(-0.04, 0.06, 0.02),
          new THREE.Vector3(0.08, -0.05, -0.02),
          new THREE.Vector3(0.2, 0.02, 0),
        ]);
        snackMesh = new THREE.Mesh(
          new THREE.TubeGeometry(sevCurve, 12, 0.018, 6, false),
          sevMaterial
        );
      } else {
        snackMesh = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), kachoriMaterial);
        snackMesh.scale.set(1.1, 0.72, 1.0);
      }

      const angle = (itemIndex / floatingItemCount) * Math.PI * 2;
      const radialDistance = 3.2 + (itemIndex % 3) * 1.1;
      snackMesh.position.set(
        Math.cos(angle) * radialDistance,
        Math.sin(itemIndex * 1.7) * 1.6,
        Math.sin(angle) * 1.8
      );
      foodGroup.add(snackMesh);
      floatingSnacks.push({
        mesh: snackMesh,
        baseY: snackMesh.position.y,
        phase: itemIndex * 0.8,
        speed: 0.6 + (itemIndex % 4) * 0.15,
      });
    }

    // Soft studio ground contact shadow plane
    const shadowPlaneGeometry = new THREE.PlaneGeometry(24, 12);
    const shadowPlaneMaterial = new THREE.ShadowMaterial({ opacity: 0.14 });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeometry, shadowPlaneMaterial);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.75;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    const stepAngle = (Math.PI * 2) / Math.max(pouchMeshes.length, 1);
    let currentAngle = -activeIndexRef.current * stepAngle;
    let mouseOffsetX = 0;
    let mouseOffsetY = 0;
    let hoveredMesh: THREE.Mesh | null = null;
    let viewportWidth = window.innerWidth;

    let isPointerDown = false;
    let isHorizontalSwipe = false;
    let pointerDownX = 0;
    let pointerDownY = 0;
    let lastPointerX = 0;
    let totalDragDistance = 0;
    let dragVelocity = 0;
    let lastWheelStepTimestamp = 0;

    const raycaster = new THREE.Raycaster();
    const pointerVector = new THREE.Vector2();

    /** Update normalized pointer coordinates and hover state via Three.js raycaster. */
    function updateHoverRaycast(clientX: number, clientY: number): void {
      if (!canvasElement) return;
      const canvasRect = canvasElement.getBoundingClientRect();
      if (canvasRect.width === 0 || canvasRect.height === 0) return;

      mouseOffsetX = ((clientX - canvasRect.left) / canvasRect.width - 0.5) * 2;
      mouseOffsetY = ((clientY - canvasRect.top) / canvasRect.height - 0.5) * 2;
      pointerVector.x = mouseOffsetX;
      pointerVector.y = -mouseOffsetY;

      raycaster.setFromCamera(pointerVector, camera);
      const intersections = raycaster.intersectObjects(pouchMeshes);
      hoveredMesh =
        intersections.length > 0 && intersections[0].object instanceof THREE.Mesh
          ? intersections[0].object
          : null;
      canvasElement.style.cursor = isHorizontalSwipe
        ? 'grabbing'
        : hoveredMesh
          ? 'pointer'
          : 'grab';
    }

    /** Start tracking pointer press for left/right swipe drag or click-to-focus. */
    function handlePointerDown(event: PointerEvent): void {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      isPointerDown = true;
      isHorizontalSwipe = false;
      pointerDownX = event.clientX;
      pointerDownY = event.clientY;
      lastPointerX = event.clientX;
      totalDragDistance = 0;
      dragVelocity = 0;
    }

    /** Scrub carousel rotation 1:1 on horizontal drag and update hover parallax. */
    function handlePointerMove(event: PointerEvent): void {
      if (!isPointerDown) {
        updateHoverRaycast(event.clientX, event.clientY);
        return;
      }

      const deltaX = event.clientX - lastPointerX;
      const totalDeltaX = event.clientX - pointerDownX;
      const totalDeltaY = event.clientY - pointerDownY;
      totalDragDistance = Math.hypot(totalDeltaX, totalDeltaY);

      if (
        !isHorizontalSwipe &&
        totalDragDistance > DRAG_ACTIVATION_PX &&
        Math.abs(totalDeltaX) >= Math.abs(totalDeltaY)
      ) {
        isHorizontalSwipe = true;
        if (canvasElement) {
          canvasElement.style.cursor = 'grabbing';
          try {
            canvasElement.setPointerCapture(event.pointerId);
          } catch {
            // Pointer capture may fail if pointer already released; safe to ignore.
          }
        }
      }

      if (isHorizontalSwipe) {
        const dragWidthFraction =
          viewportWidth < MOBILE_BREAKPOINT_PX
            ? DRAG_WIDTH_FRACTION_PER_STEP_MOBILE
            : viewportWidth < TABLET_BREAKPOINT_PX
              ? DRAG_WIDTH_FRACTION_PER_STEP_TABLET
              : DRAG_WIDTH_FRACTION_PER_STEP_DESKTOP;
        const dragPixelsPerStep = Math.max((canvasElement?.clientWidth ?? 1) * dragWidthFraction, 1);
        const angleStep = (deltaX / dragPixelsPerStep) * stepAngle;
        currentAngle += angleStep;
        dragVelocity = angleStep;
      }

      lastPointerX = event.clientX;
    }

    /** Snap carousel to the nearest or flicked pouch on swipe release, or focus clicked pouch. */
    function handlePointerUp(event: PointerEvent): void {
      if (!isPointerDown) return;
      isPointerDown = false;

      if (canvasElement) {
        try {
          if (canvasElement.hasPointerCapture(event.pointerId)) {
            canvasElement.releasePointerCapture(event.pointerId);
          }
        } catch {
          // Ignore release errors when pointer was canceled externally.
        }
      }

      if (isHorizontalSwipe) {
        const totalDeltaX = event.clientX - pointerDownX;
        const projectedAngle = currentAngle + dragVelocity * 4;
        let snappedIndex = Math.round(-projectedAngle / stepAngle);

        if (
          snappedIndex === activeIndexRef.current &&
          (Math.abs(totalDeltaX) > FLICK_DISTANCE_PX || Math.abs(dragVelocity) > 0.012)
        ) {
          snappedIndex =
            totalDeltaX < 0 ? activeIndexRef.current + 1 : activeIndexRef.current - 1;
        }

        const totalPouches = pouchMeshes.length;
        const normalizedIndex = ((snappedIndex % totalPouches) + totalPouches) % totalPouches;
        isHorizontalSwipe = false;
        onSelectIndexRef.current(normalizedIndex);
      } else if (totalDragDistance < DRAG_ACTIVATION_PX) {
        updateHoverRaycast(event.clientX, event.clientY);
        if (hoveredMesh && typeof hoveredMesh.userData.index === 'number') {
          onSelectIndexRef.current(hoveredMesh.userData.index);
        }
      }

      isHorizontalSwipe = false;
      if (canvasElement) {
        canvasElement.style.cursor = hoveredMesh ? 'pointer' : 'grab';
      }
    }

    /** Scroll 3D carousel models left or right on horizontal trackpad/wheel gestures. */
    function handleWheelSwipe(event: WheelEvent): void {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) || Math.abs(event.deltaX) < 14) {
        return;
      }
      event.preventDefault();

      const nowMs = performance.now();
      if (nowMs - lastWheelStepTimestamp < WHEEL_SWIPE_COOLDOWN_MS) return;
      lastWheelStepTimestamp = nowMs;

      const totalPouches = pouchMeshes.length;
      const nextIndex =
        event.deltaX > 0
          ? (activeIndexRef.current + 1) % totalPouches
          : (activeIndexRef.current - 1 + totalPouches) % totalPouches;
      onSelectIndexRef.current(nextIndex);
    }

    /** Apply subtle vertical scroll parallax to the sculptural knot and carousel. */
    function handleScrollParallax(): void {
      if (reducedMotion) return;
      const scrollRatio = Math.min(window.scrollY / 600, 1);
      sculptureMesh.position.y = 0.25 + scrollRatio * 0.6;
      carouselGroup.position.y = -scrollRatio * 0.35;
    }

    /** Synchronize renderer viewport and camera framing across mobile, tablet, and desktop widths. */
    function handleResize(): void {
      if (!canvasElement) return;
      const width = canvasElement.clientWidth;
      const height = canvasElement.clientHeight;
      if (width === 0 || height === 0) return;

      viewportWidth = window.innerWidth;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z =
        viewportWidth < MOBILE_BREAKPOINT_PX
          ? 6.9
          : viewportWidth < TABLET_BREAKPOINT_PX
            ? 7.7
            : 8.3;
      camera.updateProjectionMatrix();
    }

    /** Tell the page the GPU context was lost so it can show the photo carousel instead. */
    function handleContextLost(contextEvent: Event): void {
      contextEvent.preventDefault();
      onWebGLUnavailableRef.current?.();
    }

    handleResize();
    canvasElement.addEventListener('webglcontextlost', handleContextLost);
    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleScrollParallax, { passive: true });
    canvasElement.addEventListener('pointerdown', handlePointerDown);
    canvasElement.addEventListener('pointermove', handlePointerMove);
    canvasElement.addEventListener('pointerup', handlePointerUp);
    canvasElement.addEventListener('pointercancel', handlePointerUp);
    canvasElement.addEventListener('wheel', handleWheelSwipe, { passive: false });

    const clock = new THREE.Clock();

    /** Render one frame, smoothly interpolating pouch positions and lighting depth. */
    function renderFrame(): void {
      const elapsedSeconds = reducedMotion ? 0 : clock.getElapsedTime();

      if (!isHorizontalSwipe) {
        const desiredAngle = -activeIndexRef.current * stepAngle;
        let angleDelta = desiredAngle - currentAngle;
        while (angleDelta > Math.PI) angleDelta -= Math.PI * 2;
        while (angleDelta < -Math.PI) angleDelta += Math.PI * 2;
        currentAngle += reducedMotion ? angleDelta : angleDelta * 0.1;
      }

      const isMobileViewport = viewportWidth < MOBILE_BREAKPOINT_PX;
      const isTabletViewport =
        viewportWidth >= MOBILE_BREAKPOINT_PX && viewportWidth < TABLET_BREAKPOINT_PX;

      const radiusX = isMobileViewport ? 2.15 : isTabletViewport ? 3.35 : 4.35;
      const radiusZ = isMobileViewport ? 1.55 : isTabletViewport ? 2.05 : 2.45;
      const baseScale = isMobileViewport ? 0.56 : isTabletViewport ? 0.66 : 0.72;
      const depthScaleRange = 0.44;

      pedestalRingMesh.position.z = radiusZ;
      pedestalRingMesh.scale.setScalar(isMobileViewport ? 0.78 : isTabletViewport ? 0.9 : 1);
      sculptureMesh.scale.setScalar(isMobileViewport ? 0.65 : isTabletViewport ? 0.84 : 1);

      pouchMeshes.forEach((pouchMesh, pouchIndex) => {
        const theta = currentAngle + pouchIndex * stepAngle;
        const posX = Math.sin(theta) * radiusX;
        const posZ = Math.cos(theta) * radiusZ;
        const depthFactor = (posZ + radiusZ) / (2 * radiusZ);
        const isHovered = !isHorizontalSwipe && pouchMesh === hoveredMesh;
        const scale = baseScale + depthFactor * depthScaleRange + (isHovered ? 0.08 : 0);

        const floatOffsetY = reducedMotion ? 0 : Math.sin(elapsedSeconds * 1.4 + pouchIndex) * 0.08;
        pouchMesh.position.set(posX, floatOffsetY + (isHovered ? 0.14 : 0), posZ);
        pouchMesh.scale.setScalar(scale);
        pouchMesh.rotation.y =
          Math.sin(theta) * 0.36 + (isMobileViewport || isHorizontalSwipe ? 0 : mouseOffsetX * 0.2);
        pouchMesh.rotation.x = isMobileViewport || isHorizontalSwipe ? 0 : -mouseOffsetY * 0.12;
      });

      sculptureMesh.rotation.y = elapsedSeconds * 0.14 + mouseOffsetX * 0.18;
      sculptureMesh.rotation.x = Math.sin(elapsedSeconds * 0.2) * 0.12 + mouseOffsetY * 0.12;

      floatingSnacks.forEach((snackItem) => {
        snackItem.mesh.visible = !isMobileViewport || snackItem.phase < 4;
        if (!reducedMotion) {
          snackItem.mesh.position.y =
            snackItem.baseY + Math.sin(elapsedSeconds * snackItem.speed + snackItem.phase) * 0.18;
          snackItem.mesh.rotation.x += 0.006;
          snackItem.mesh.rotation.y += 0.008;
        }
      });

      camera.position.x += (mouseOffsetX * 0.42 - camera.position.x) * 0.05;
      camera.position.y += (0.55 - mouseOffsetY * 0.22 - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    }

    // Frames are drawn only while the hero canvas is on screen and the tab is in the foreground.
    const stopRenderLoop = startVisibilityAwareRenderLoop(canvasElement, renderFrame);

    return () => {
      stopRenderLoop();
      canvasElement.removeEventListener('webglcontextlost', handleContextLost);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScrollParallax);
      canvasElement.removeEventListener('pointerdown', handlePointerDown);
      canvasElement.removeEventListener('pointermove', handlePointerMove);
      canvasElement.removeEventListener('pointerup', handlePointerUp);
      canvasElement.removeEventListener('pointercancel', handlePointerUp);
      canvasElement.removeEventListener('wheel', handleWheelSwipe);

      pouchMeshes.forEach(disposeMeshResources);
      floatingSnacks.forEach((snackItem) => snackItem.mesh.geometry.dispose());
      gathiyaMaterial.dispose();
      sevMaterial.dispose();
      kachoriMaterial.dispose();
      sculptureGeometry.dispose();
      sculptureMaterial.dispose();
      pedestalRingGeometry.dispose();
      pedestalRingMaterial.dispose();
      shadowPlaneGeometry.dispose();
      shadowPlaneMaterial.dispose();
      environmentTarget.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
    };
  }, [products]);

  return (
    <canvas
      ref={canvasRef}
      id="hero-3d-canvas"
      className="w-full h-full block cursor-grab active:cursor-grabbing touch-pan-y select-none"
      aria-label={t('hero.canvasAria', { count: products.length })}
    />
  );
}
