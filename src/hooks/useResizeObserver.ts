import { useState, useEffect, useCallback } from 'react';

interface Size {
  width: number;
  height: number;
}

export function useResizeObserver<T extends HTMLElement = HTMLDivElement>(
  ref: React.RefObject<T> | null,
  initialSize: Size = { width: 0, height: 0 }
): Size {
  const [size, setSize] = useState<Size>(initialSize);

  const updateSize = useCallback(() => {
    if (ref?.current) {
      const { width, height } = ref.current.getBoundingClientRect();
      setSize({ width, height });
    }
  }, [ref]);

  useEffect(() => {
    if (!ref?.current) return;

    // Initial size
    updateSize();

    // Set up ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      if (!Array.isArray(entries) || !entries.length) return;
      const { width, height } = entries[0].contentRect;
      setSize({ width, height });
    });

    resizeObserver.observe(ref.current);

    // Fallback for browsers that don't support ResizeObserver
    const handleResize = () => {
      updateSize();
    };
    
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
    };
  }, [ref, updateSize]);

  return size;
}

export function useThrottledResizeObserver<T extends HTMLElement = HTMLDivElement>(
  ref: React.RefObject<T> | null,
  initialSize: Size = { width: 0, height: 0 },
  throttleMs: number = 100
): Size {
  const [size, setSize] = useState<Size>(initialSize);
  const lastUpdate = useRef<number>(0);
  const timeoutRef = useRef<number | null>(null);

  const updateSize = useCallback(() => {
    if (!ref?.current) return;
    
    const now = Date.now();
    if (now - lastUpdate.current >= throttleMs) {
      const { width, height } = ref.current.getBoundingClientRect();
      setSize({ width, height });
      lastUpdate.current = now;
    } else if (timeoutRef.current === null) {
      timeoutRef.current = window.setTimeout(() => {
        const { width, height } = ref.current!.getBoundingClientRect();
        setSize({ width, height });
        lastUpdate.current = Date.now();
        timeoutRef.current = null;
      }, throttleMs - (now - lastUpdate.current));
    }
  }, [ref, throttleMs]);

  useEffect(() => {
    if (!ref?.current) return;

    // Initial size
    updateSize();

    const resizeObserver = new ResizeObserver(() => {
      updateSize();
    });

    resizeObserver.observe(ref.current);

    return () => {
      resizeObserver.disconnect();
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [ref, updateSize]);

  return size;
}
