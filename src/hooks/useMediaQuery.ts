import { useEffect, useState } from 'react';

/**
 * Track whether a CSS media query currently matches so components can mount only the layout
 * (and, importantly, only the WebGL canvas) that is actually visible.
 * Updates live when the viewport changes. Returns false during server-side rendering.
 */
export function useMediaQuery(mediaQueryText: string): boolean {
  const [doesQueryMatch, setDoesQueryMatch] = useState<boolean>(() =>
    typeof window === 'undefined' ? false : window.matchMedia(mediaQueryText).matches
  );

  useEffect(() => {
    const mediaQueryList = window.matchMedia(mediaQueryText);
    setDoesQueryMatch(mediaQueryList.matches);

    /** Sync React state whenever the browser re-evaluates the media query. */
    function handleMediaQueryChange(changeEvent: MediaQueryListEvent): void {
      setDoesQueryMatch(changeEvent.matches);
    }

    mediaQueryList.addEventListener('change', handleMediaQueryChange);
    return () => mediaQueryList.removeEventListener('change', handleMediaQueryChange);
  }, [mediaQueryText]);

  return doesQueryMatch;
}
