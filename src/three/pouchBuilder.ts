import * as THREE from 'three';
import { ORDER_CONTACT } from '@/utils/whatsappOrder';
import type { FarsanProduct } from '@/types/farsan';

const POUCH_TEX_WIDTH = 512;
const POUCH_TEX_HEIGHT = 768;

const WINDOW_X = 56;
const WINDOW_Y = 376;
const WINDOW_WIDTH = 400;
const WINDOW_HEIGHT = 310;
const WINDOW_RADIUS = 28;

const loadedImageCache = new Map<string, HTMLImageElement>();
let sharedBumpTexture: THREE.CanvasTexture | null = null;

/**
 * Draw a rounded rectangle path cleanly across browsers without relying on
 * optional CanvasRenderingContext2D.roundRect support.
 */
function traceRoundedRect(
  canvasContext: CanvasRenderingContext2D,
  posX: number,
  posY: number,
  rectWidth: number,
  rectHeight: number,
  cornerRadius: number
): void {
  const clampedRadius = Math.min(cornerRadius, rectWidth / 2, rectHeight / 2);
  canvasContext.beginPath();
  canvasContext.moveTo(posX + clampedRadius, posY);
  canvasContext.lineTo(posX + rectWidth - clampedRadius, posY);
  canvasContext.quadraticCurveTo(posX + rectWidth, posY, posX + rectWidth, posY + clampedRadius);
  canvasContext.lineTo(posX + rectWidth, posY + rectHeight - clampedRadius);
  canvasContext.quadraticCurveTo(
    posX + rectWidth,
    posY + rectHeight,
    posX + rectWidth - clampedRadius,
    posY + rectHeight
  );
  canvasContext.lineTo(posX + clampedRadius, posY + rectHeight);
  canvasContext.quadraticCurveTo(posX, posY + rectHeight, posX, posY + rectHeight - clampedRadius);
  canvasContext.lineTo(posX, posY + clampedRadius);
  canvasContext.quadraticCurveTo(posX, posY, posX + clampedRadius, posY);
  canvasContext.closePath();
}

/**
 * Draw heat-seal horizontal crimp grooves and side tear notches along top and bottom edges.
 */
function drawHeatSealEdges(canvasContext: CanvasRenderingContext2D): void {
  canvasContext.fillStyle = 'rgba(53, 35, 28, 0.16)';
  canvasContext.fillRect(0, 0, POUCH_TEX_WIDTH, 34);
  canvasContext.fillRect(0, POUCH_TEX_HEIGHT - 26, POUCH_TEX_WIDTH, 26);

  canvasContext.strokeStyle = 'rgba(255, 249, 241, 0.22)';
  canvasContext.lineWidth = 1.5;
  for (let lineY = 6; lineY <= 30; lineY += 6) {
    canvasContext.beginPath();
    canvasContext.moveTo(0, lineY);
    canvasContext.lineTo(POUCH_TEX_WIDTH, lineY);
    canvasContext.stroke();
  }

  // Side tear notches near top seal
  canvasContext.fillStyle = '#35231C';
  canvasContext.beginPath();
  canvasContext.moveTo(0, 44);
  canvasContext.lineTo(12, 50);
  canvasContext.lineTo(0, 56);
  canvasContext.closePath();
  canvasContext.fill();

  canvasContext.beginPath();
  canvasContext.moveTo(POUCH_TEX_WIDTH, 44);
  canvasContext.lineTo(POUCH_TEX_WIDTH - 12, 50);
  canvasContext.lineTo(POUCH_TEX_WIDTH, 56);
  canvasContext.closePath();
  canvasContext.fill();
}

/**
 * Paint the transparent snack preview window with either the loaded real product photo
 * (cover-cropped) or a warm fallback while the image loads, topped with cellophane gloss.
 */
function paintProductWindow(
  canvasContext: CanvasRenderingContext2D,
  productItem: FarsanProduct,
  productImage: HTMLImageElement | null
): void {
  canvasContext.save();
  traceRoundedRect(
    canvasContext,
    WINDOW_X,
    WINDOW_Y,
    WINDOW_WIDTH,
    WINDOW_HEIGHT,
    WINDOW_RADIUS
  );
  canvasContext.clip();

  canvasContext.fillStyle = '#4A2E20';
  canvasContext.fillRect(WINDOW_X, WINDOW_Y, WINDOW_WIDTH, WINDOW_HEIGHT);

  if (productImage && productImage.complete && productImage.naturalWidth > 0) {
    const sourceRatio = productImage.naturalWidth / productImage.naturalHeight;
    const targetRatio = WINDOW_WIDTH / WINDOW_HEIGHT;
    let drawWidth = WINDOW_WIDTH;
    let drawHeight = WINDOW_HEIGHT;
    let drawX = WINDOW_X;
    let drawY = WINDOW_Y;

    if (sourceRatio > targetRatio) {
      drawHeight = WINDOW_HEIGHT;
      drawWidth = WINDOW_HEIGHT * sourceRatio;
      drawX = WINDOW_X - (drawWidth - WINDOW_WIDTH) / 2;
    } else {
      drawWidth = WINDOW_WIDTH;
      drawHeight = WINDOW_WIDTH / sourceRatio;
      drawY = WINDOW_Y - (drawHeight - WINDOW_HEIGHT) / 2;
    }

    canvasContext.drawImage(productImage, drawX, drawY, drawWidth, drawHeight);

    // Subtle warm inner depth vignette so the window feels recessed behind cellophane
    const innerShadow = canvasContext.createRadialGradient(
      WINDOW_X + WINDOW_WIDTH / 2,
      WINDOW_Y + WINDOW_HEIGHT / 2,
      WINDOW_WIDTH * 0.25,
      WINDOW_X + WINDOW_WIDTH / 2,
      WINDOW_Y + WINDOW_HEIGHT / 2,
      WINDOW_WIDTH * 0.72
    );
    innerShadow.addColorStop(0, 'rgba(53, 35, 28, 0)');
    innerShadow.addColorStop(1, 'rgba(53, 35, 28, 0.34)');
    canvasContext.fillStyle = innerShadow;
    canvasContext.fillRect(WINDOW_X, WINDOW_Y, WINDOW_WIDTH, WINDOW_HEIGHT);
  } else {
    canvasContext.fillStyle = productItem.snackColorHex;
    canvasContext.globalAlpha = 0.35;
    canvasContext.fillRect(WINDOW_X, WINDOW_Y, WINDOW_WIDTH, WINDOW_HEIGHT);
    canvasContext.globalAlpha = 1;
  }

  // Glossy diagonal cellophane window reflection
  const windowGloss = canvasContext.createLinearGradient(
    WINDOW_X,
    WINDOW_Y,
    WINDOW_X + WINDOW_WIDTH,
    WINDOW_Y + WINDOW_HEIGHT
  );
  windowGloss.addColorStop(0, 'rgba(255, 255, 255, 0.26)');
  windowGloss.addColorStop(0.28, 'rgba(255, 255, 255, 0.03)');
  windowGloss.addColorStop(0.62, 'rgba(255, 255, 255, 0.14)');
  windowGloss.addColorStop(1, 'rgba(0, 0, 0, 0.16)');
  canvasContext.fillStyle = windowGloss;
  canvasContext.fillRect(WINDOW_X, WINDOW_Y, WINDOW_WIDTH, WINDOW_HEIGHT);

  canvasContext.restore();

  // Golden border around transparent window
  canvasContext.strokeStyle = '#F4B942';
  canvasContext.lineWidth = 5;
  traceRoundedRect(
    canvasContext,
    WINDOW_X,
    WINDOW_Y,
    WINDOW_WIDTH,
    WINDOW_HEIGHT,
    WINDOW_RADIUS
  );
  canvasContext.stroke();
}

/**
 * Draw wrapped uppercase product title inside the pouch header band cleanly.
 */
function drawCenteredTitle(
  canvasContext: CanvasRenderingContext2D,
  titleText: string,
  centerX: number,
  startY: number
): void {
  const words = titleText.toUpperCase().split(' ');
  if (words.length <= 2 && titleText.length <= 16) {
    canvasContext.font = 'bold 34px Georgia, serif';
    canvasContext.fillText(titleText.toUpperCase(), centerX, startY);
    return;
  }

  const midIndex = Math.ceil(words.length / 2);
  const firstLine = words.slice(0, midIndex).join(' ');
  const secondLine = words.slice(midIndex).join(' ');
  canvasContext.font = 'bold 28px Georgia, serif';
  canvasContext.fillText(firstLine, centerX, startY - 12);
  if (secondLine) {
    canvasContext.fillText(secondLine, centerX, startY + 20);
  }
}

/**
 * Create a shared subtle bump texture simulating heat-seal ridges and satin pouch grain.
 */
function getSharedPouchBumpTexture(): THREE.CanvasTexture {
  if (sharedBumpTexture) return sharedBumpTexture;

  const canvasElement = document.createElement('canvas');
  canvasElement.width = 256;
  canvasElement.height = 384;
  const canvasContext = canvasElement.getContext('2d');

  if (canvasContext) {
    canvasContext.fillStyle = '#808080';
    canvasContext.fillRect(0, 0, 256, 384);

    // Top and bottom crimp ridges
    for (let ridgeY = 0; ridgeY < 20; ridgeY += 3) {
      canvasContext.fillStyle = ridgeY % 6 === 0 ? '#b8b8b8' : '#4a4a4a';
      canvasContext.fillRect(0, ridgeY, 256, 2);
      canvasContext.fillRect(0, 384 - 16 + (ridgeY % 16), 256, 2);
    }

    // Subtle recessed snack window bevel
    canvasContext.strokeStyle = '#d4d4d4';
    canvasContext.lineWidth = 4;
    traceRoundedRect(canvasContext, 28, 188, 200, 155, 14);
    canvasContext.stroke();
  }

  sharedBumpTexture = new THREE.CanvasTexture(canvasElement);
  sharedBumpTexture.needsUpdate = true;
  return sharedBumpTexture;
}

/**
 * Procedurally paint a realistic stand-up snack pouch front label with brand crest,
 * Gujarati subtitle, product title, and real product photo inside the transparent window.
 */
export function createPouchTexture(productItem: FarsanProduct): THREE.CanvasTexture {
  const canvasElement = document.createElement('canvas');
  canvasElement.width = POUCH_TEX_WIDTH;
  canvasElement.height = POUCH_TEX_HEIGHT;
  const canvasContext = canvasElement.getContext('2d');

  const texture = new THREE.CanvasTexture(canvasElement);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  if (!canvasContext) {
    return texture;
  }

  // Base pouch background with subtle studio lighting gradient
  const bgGradient = canvasContext.createLinearGradient(0, 0, POUCH_TEX_WIDTH, POUCH_TEX_HEIGHT);
  bgGradient.addColorStop(0, productItem.pouchBgHex);
  bgGradient.addColorStop(1, productItem.pouchBgHex);
  canvasContext.fillStyle = bgGradient;
  canvasContext.fillRect(0, 0, POUCH_TEX_WIDTH, POUCH_TEX_HEIGHT);

  // Subtle side lighting shading for 3D depth
  const sideVignette = canvasContext.createLinearGradient(0, 0, POUCH_TEX_WIDTH, 0);
  sideVignette.addColorStop(0, 'rgba(53, 35, 28, 0.14)');
  sideVignette.addColorStop(0.14, 'rgba(255, 255, 255, 0.06)');
  sideVignette.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
  sideVignette.addColorStop(0.86, 'rgba(255, 255, 255, 0.04)');
  sideVignette.addColorStop(1, 'rgba(53, 35, 28, 0.16)');

  // Decorative editorial header band
  canvasContext.fillStyle = productItem.pouchBandHex;
  canvasContext.fillRect(0, 34, POUCH_TEX_WIDTH, 312);

  // Thin gold hairline rule separating header from lower pouch
  canvasContext.fillStyle = '#F4B942';
  canvasContext.fillRect(0, 344, POUCH_TEX_WIDTH, 4);

  drawHeatSealEdges(canvasContext);

  // Brand crest emblem
  canvasContext.beginPath();
  canvasContext.arc(256, 94, 28, 0, Math.PI * 2);
  canvasContext.fillStyle = '#781F2B';
  canvasContext.fill();
  canvasContext.lineWidth = 3;
  canvasContext.strokeStyle = '#F4B942';
  canvasContext.stroke();

  canvasContext.fillStyle = '#FFF9F1';
  canvasContext.font = 'bold 18px Georgia, serif';
  canvasContext.textAlign = 'center';
  canvasContext.fillText('VGV', 256, 100);

  const hasDarkBand =
    productItem.pouchBandHex === '#781F2B' || productItem.pouchBandHex === '#35231C';
  const headerTextColor = hasDarkBand ? '#FFF9F1' : '#35231C';

  canvasContext.fillStyle = headerTextColor;
  canvasContext.font = 'bold 20px Georgia, serif';
  canvasContext.fillText('VINUBHAI GATHIYA VALA', 256, 152);

  canvasContext.fillStyle = hasDarkBand ? '#F4B942' : '#781F2B';
  canvasContext.font = '600 19px sans-serif';
  canvasContext.fillText(productItem.gujaratiTitle, 256, 184);

  canvasContext.fillStyle = headerTextColor;
  drawCenteredTitle(canvasContext, productItem.title, 256, 238);

  // Weight & origin seal pill
  canvasContext.fillStyle = '#781F2B';
  traceRoundedRect(canvasContext, 166, 282, 180, 34, 17);
  canvasContext.fill();
  canvasContext.strokeStyle = '#F4B942';
  canvasContext.lineWidth = 1.5;
  canvasContext.stroke();

  canvasContext.fillStyle = '#FFF9F1';
  canvasContext.font = 'bold 14px sans-serif';
  canvasContext.fillText('FRESH • JAMNAGAR', 256, 304);

  // Green pure-veg indicator square at top right
  canvasContext.fillStyle = '#FFF9F1';
  canvasContext.fillRect(444, 54, 24, 24);
  canvasContext.strokeStyle = '#2E6B3E';
  canvasContext.lineWidth = 2.5;
  canvasContext.strokeRect(444, 54, 24, 24);
  canvasContext.beginPath();
  canvasContext.arc(456, 66, 6, 0, Math.PI * 2);
  canvasContext.fillStyle = '#2E6B3E';
  canvasContext.fill();

  // Render real product photo inside window (or async update when loaded)
  const cachedImage = loadedImageCache.get(productItem.imageUrl);
  if (cachedImage && cachedImage.complete && cachedImage.naturalWidth > 0) {
    paintProductWindow(canvasContext, productItem, cachedImage);
    canvasContext.fillStyle = sideVignette;
    canvasContext.fillRect(0, 0, POUCH_TEX_WIDTH, POUCH_TEX_HEIGHT);
    texture.needsUpdate = true;
  } else {
    paintProductWindow(canvasContext, productItem, null);
    canvasContext.fillStyle = sideVignette;
    canvasContext.fillRect(0, 0, POUCH_TEX_WIDTH, POUCH_TEX_HEIGHT);
    texture.needsUpdate = true;

    const imageLoader = cachedImage ?? new Image();
    imageLoader.crossOrigin = 'anonymous';
    loadedImageCache.set(productItem.imageUrl, imageLoader);

    const handleLoaded = () => {
      paintProductWindow(canvasContext, productItem, imageLoader);
      canvasContext.fillStyle = sideVignette;
      canvasContext.fillRect(0, 0, POUCH_TEX_WIDTH, POUCH_TEX_HEIGHT);
      texture.needsUpdate = true;
    };

    imageLoader.addEventListener('load', handleLoaded, { once: true });
    if (!imageLoader.src) {
      imageLoader.src = productItem.imageUrl;
    }
  }

  return texture;
}

/**
 * Paint a clean, authentic back-of-pouch label so 360-degree 3D rotation reveals
 * Jamnagar heritage details, storage tips, and direct WhatsApp ordering hotline.
 */
export function createPouchBackTexture(productItem: FarsanProduct): THREE.CanvasTexture {
  const canvasElement = document.createElement('canvas');
  canvasElement.width = POUCH_TEX_WIDTH;
  canvasElement.height = POUCH_TEX_HEIGHT;
  const canvasContext = canvasElement.getContext('2d');

  const texture = new THREE.CanvasTexture(canvasElement);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  if (!canvasContext) {
    return texture;
  }

  canvasContext.fillStyle = productItem.pouchBgHex;
  canvasContext.fillRect(0, 0, POUCH_TEX_WIDTH, POUCH_TEX_HEIGHT);
  drawHeatSealEdges(canvasContext);

  // Cream editorial back info card
  canvasContext.fillStyle = '#FFF9F1';
  traceRoundedRect(canvasContext, 42, 66, 428, 636, 22);
  canvasContext.fill();
  canvasContext.strokeStyle = '#DEC0B5';
  canvasContext.lineWidth = 3;
  canvasContext.stroke();

  canvasContext.textAlign = 'center';
  canvasContext.fillStyle = '#781F2B';
  canvasContext.font = 'bold 22px Georgia, serif';
  canvasContext.fillText('VINUBHAI GATHIYA VALA', 256, 122);

  canvasContext.fillStyle = '#57423A';
  canvasContext.font = '600 16px sans-serif';
  canvasContext.fillText(productItem.gujaratiTitle, 256, 152);

  canvasContext.fillStyle = '#E97927';
  canvasContext.fillRect(96, 174, 320, 2);

  canvasContext.textAlign = 'left';
  canvasContext.fillStyle = '#781F2B';
  canvasContext.font = 'bold 16px sans-serif';
  canvasContext.fillText('CRAFTED IN JAMNAGAR', 72, 220);

  canvasContext.fillStyle = '#35231C';
  canvasContext.font = '15px sans-serif';
  canvasContext.fillText('Authentic Gujarati farsan prepared fresh with', 72, 248);
  canvasContext.fillText('traditional spices & time-honoured technique.', 72, 272);

  canvasContext.fillStyle = '#781F2B';
  canvasContext.font = 'bold 16px sans-serif';
  canvasContext.fillText('AVAILABLE PACK SIZES', 72, 330);

  canvasContext.fillStyle = '#35231C';
  canvasContext.font = '16px sans-serif';
  canvasContext.fillText(productItem.availableWeights.join('  •  '), 72, 358);

  canvasContext.fillStyle = '#781F2B';
  canvasContext.font = 'bold 16px sans-serif';
  canvasContext.fillText('STORAGE & FRESHNESS', 72, 416);

  canvasContext.fillStyle = '#35231C';
  canvasContext.font = '15px sans-serif';
  canvasContext.fillText('Store in a cool, dry, airtight container', 72, 444);
  canvasContext.fillText('away from direct sunlight to lock in crispness.', 72, 468);

  // Direct WhatsApp Order box
  canvasContext.fillStyle = '#781F2B';
  traceRoundedRect(canvasContext, 72, 520, 368, 128, 16);
  canvasContext.fill();

  canvasContext.textAlign = 'center';
  canvasContext.fillStyle = '#F4B942';
  canvasContext.font = 'bold 15px sans-serif';
  canvasContext.fillText('DIRECT WHATSAPP & PHONE ORDERS', 256, 558);

  canvasContext.fillStyle = '#FFF9F1';
  canvasContext.font = 'bold 26px Georgia, serif';
  canvasContext.fillText(ORDER_CONTACT.displayPhone, 256, 598);

  canvasContext.fillStyle = '#FFEED8';
  canvasContext.font = '14px sans-serif';
  canvasContext.fillText('Mandavi Tower Road, Jamnagar, Gujarat', 256, 628);

  texture.needsUpdate = true;
  return texture;
}

/**
 * Construct a sculpted 3D stand-up Doypack pouch mesh with pinched top heat-seal,
 * organic rounded belly across X and Y, bottom standing gusset flare, and
 * separate photorealistic front + authentic back labels.
 */
export function createSculptedPouchMesh(
  productItem: FarsanProduct,
  productIndex: number
): THREE.Mesh {
  const pouchGeometry = new THREE.BoxGeometry(1.58, 2.24, 0.5, 20, 28, 8);
  const positionAttribute = pouchGeometry.attributes.position;

  for (let vertexIndex = 0; vertexIndex < positionAttribute.count; vertexIndex += 1) {
    const posX = positionAttribute.getX(vertexIndex);
    const posY = positionAttribute.getY(vertexIndex);
    const posZ = positionAttribute.getZ(vertexIndex);
    const normalizedY = posY / 1.12;
    const normalizedX = Math.min(Math.abs(posX / 0.79), 1);
    const edgeTaper = 1 - Math.pow(normalizedX, 2.4) * 0.38;

    if (normalizedY > 0.74) {
      const pinchFactor = (normalizedY - 0.74) / 0.26;
      positionAttribute.setZ(vertexIndex, posZ * (1 - pinchFactor * 0.9) * edgeTaper);
      positionAttribute.setX(vertexIndex, posX * (1 + pinchFactor * 0.035));
    } else if (normalizedY < -0.66) {
      const gussetFactor = (-0.66 - normalizedY) / 0.34;
      positionAttribute.setZ(vertexIndex, posZ * (1 + gussetFactor * 0.32) * (0.85 + 0.15 * edgeTaper));
    } else {
      const bellyCurve = Math.cos(normalizedY * 1.35) * 0.28;
      positionAttribute.setZ(vertexIndex, posZ * (1 + bellyCurve) * edgeTaper);
    }
  }
  pouchGeometry.computeVertexNormals();

  const bumpTexture = getSharedPouchBumpTexture();
  const frontTexture = createPouchTexture(productItem);
  const backTexture = createPouchBackTexture(productItem);

  const sideMaterial = new THREE.MeshPhysicalMaterial({
    color: productItem.pouchBgHex,
    roughness: 0.38,
    metalness: 0.08,
    clearcoat: 0.25,
    clearcoatRoughness: 0.32,
    bumpMap: bumpTexture,
    bumpScale: 0.012,
  });

  const frontMaterial = new THREE.MeshPhysicalMaterial({
    map: frontTexture,
    roughness: 0.3,
    metalness: 0.06,
    clearcoat: 0.38,
    clearcoatRoughness: 0.22,
    bumpMap: bumpTexture,
    bumpScale: 0.015,
  });

  const backMaterial = new THREE.MeshPhysicalMaterial({
    map: backTexture,
    roughness: 0.36,
    metalness: 0.06,
    clearcoat: 0.24,
    clearcoatRoughness: 0.3,
    bumpMap: bumpTexture,
    bumpScale: 0.012,
  });

  const pouchMesh = new THREE.Mesh(pouchGeometry, [
    sideMaterial,
    sideMaterial,
    sideMaterial,
    sideMaterial,
    frontMaterial,
    backMaterial,
  ]);
  pouchMesh.castShadow = true;
  pouchMesh.receiveShadow = true;
  pouchMesh.userData = { index: productIndex, product: productItem };
  return pouchMesh;
}

/**
 * Dispose geometries, materials, and textures attached to a Three.js mesh to prevent GPU leaks.
 */
export function disposeMeshResources(targetMesh: THREE.Mesh): void {
  targetMesh.geometry.dispose();
  const materialList = Array.isArray(targetMesh.material)
    ? targetMesh.material
    : [targetMesh.material];

  materialList.forEach((materialEntry) => {
    if (
      materialEntry instanceof THREE.MeshStandardMaterial ||
      materialEntry instanceof THREE.MeshPhysicalMaterial
    ) {
      if (materialEntry.map) {
        materialEntry.map.dispose();
      }
    }
    materialEntry.dispose();
  });
}
