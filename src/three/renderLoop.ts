/**
 * Drive a WebGL render callback with requestAnimationFrame only while the canvas is actually
 * visible on screen AND the browser tab is in the foreground. This stops hidden or scrolled-away
 * canvases (including `display:none` ones) from burning GPU, battery and heat on phones.
 * Inputs: the canvas to watch and a function that renders exactly one frame.
 * Returns a stop function that cancels the loop and detaches every observer/listener.
 */
export function startVisibilityAwareRenderLoop(
  canvasElement: HTMLCanvasElement,
  renderFrame: () => void
): () => void {
  let animationFrameId = 0;
  let isLoopRunning = false;
  let isCanvasIntersecting = true;

  /** Schedule the next frame and render the current one. */
  function runFrame(): void {
    animationFrameId = requestAnimationFrame(runFrame);
    renderFrame();
  }

  /** Start or stop the loop so it runs only when the canvas is visible and the tab is active. */
  function evaluateLoopState(): void {
    const shouldRun = isCanvasIntersecting && document.visibilityState === 'visible';
    if (shouldRun && !isLoopRunning) {
      isLoopRunning = true;
      animationFrameId = requestAnimationFrame(runFrame);
    } else if (!shouldRun && isLoopRunning) {
      isLoopRunning = false;
      cancelAnimationFrame(animationFrameId);
    }
  }

  const intersectionObserver = new IntersectionObserver((observedEntries) => {
    const latestEntry = observedEntries[observedEntries.length - 1];
    isCanvasIntersecting = latestEntry.isIntersecting;
    evaluateLoopState();
  });
  intersectionObserver.observe(canvasElement);
  document.addEventListener('visibilitychange', evaluateLoopState);
  evaluateLoopState();

  return () => {
    isLoopRunning = false;
    cancelAnimationFrame(animationFrameId);
    intersectionObserver.disconnect();
    document.removeEventListener('visibilitychange', evaluateLoopState);
  };
}
