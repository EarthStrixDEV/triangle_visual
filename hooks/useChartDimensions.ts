"use client";

import { useState, useEffect, useRef, useCallback } from "react";

interface Margin {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

interface ChartDimensions {
  width: number;
  height: number;
  margin: Margin;
  boundedWidth: number;
  boundedHeight: number;
}

const DEFAULT_MARGIN: Margin = { top: 20, right: 20, bottom: 40, left: 50 };

export function useChartDimensions(
  margin: Margin = DEFAULT_MARGIN
): [React.RefObject<HTMLDivElement | null>, ChartDimensions] {
  const ref = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState<ChartDimensions>({
    width: 0,
    height: 0,
    margin,
    boundedWidth: 0,
    boundedHeight: 0,
  });

  const update = useCallback(
    (width: number, height: number) => {
      setDimensions({
        width,
        height,
        margin,
        boundedWidth: Math.max(0, width - margin.left - margin.right),
        boundedHeight: Math.max(0, height - margin.top - margin.bottom),
      });
    },
    [margin.top, margin.right, margin.bottom, margin.left]
  );

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        update(entry.contentRect.width, entry.contentRect.height);
      }
    });
    observer.observe(el);
    // Initial measure
    update(el.clientWidth, el.clientHeight);
    return () => observer.disconnect();
  }, [update]);

  return [ref, dimensions];
}
