/**
 * Check once whether this browser can create a WebGL context, so the site can show a photo-based
 * experience instead of a blank 3D stage on devices or settings without WebGL (blocked GPU,
 * hardware acceleration off, very old phones). Creates and immediately releases a throwaway canvas.
 */
export function isWebGLAvailable(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const probeContext =
      probeCanvas.getContext('webgl2') ??
      probeCanvas.getContext('webgl') ??
      probeCanvas.getContext('experimental-webgl');
    if (!probeContext) return false;
    (probeContext as WebGLRenderingContext)
      .getExtension('WEBGL_lose_context')
      ?.loseContext();
    return true;
  } catch {
    return false;
  }
}
