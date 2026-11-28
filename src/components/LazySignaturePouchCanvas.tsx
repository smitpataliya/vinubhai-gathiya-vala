import { Suspense, lazy, type ComponentType } from 'react';
import { isWebGLAvailable } from '@/three/webglSupport';
import type { FarsanProduct } from '@/types/farsan';

interface LazySignaturePouchCanvasProps {
  product: FarsanProduct;
  canvasId?: string;
  resetSignal?: number;
}

// three.js (~120 kB gzip) is downloaded only when a 3D viewer is first shown, and a failed
// download degrades to the plain product photo instead of breaking the page.
const SignaturePouchCanvasChunk = lazy(
  (): Promise<{ default: ComponentType<LazySignaturePouchCanvasProps> }> =>
    import('@/components/SignaturePouchCanvas')
      .then((loadedModule) => ({ default: loadedModule.SignaturePouchCanvas }))
      .catch(() => ({ default: ProductPhotoFallback }))
);

const IS_WEBGL_AVAILABLE = isWebGLAvailable();

/**
 * Product photo shown while the 3D viewer chunk loads and whenever WebGL is unavailable.
 */
function ProductPhotoFallback({ product }: { product: FarsanProduct }) {
  return (
    <div className="w-full h-full flex items-center justify-center">
      <img
        src={product.imageUrl}
        alt={product.title}
        className="h-full max-h-full w-auto max-w-full object-contain rounded-md"
      />
    </div>
  );
}

/**
 * Lazy-loaded wrapper around the interactive 360-degree pouch viewer. Shows the product photo while
 * the 3D code loads, and permanently when the browser cannot create a WebGL context.
 */
export function LazySignaturePouchCanvas({
  product,
  canvasId,
  resetSignal,
}: LazySignaturePouchCanvasProps) {
  if (!IS_WEBGL_AVAILABLE) return <ProductPhotoFallback product={product} />;

  return (
    <Suspense fallback={<ProductPhotoFallback product={product} />}>
      <SignaturePouchCanvasChunk product={product} canvasId={canvasId} resetSignal={resetSignal} />
    </Suspense>
  );
}
