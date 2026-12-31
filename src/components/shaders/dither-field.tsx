"use client";

import { memo, useLayoutEffect, useRef, useState } from "react";
import { ShaderMount, type ShaderComponentProps } from "@paper-design/shaders-react";
import {
  ShaderFitOptions,
  defaultObjectSizing,
  type ShaderSizingParams,
} from "@paper-design/shaders";
import { ditherFieldFragmentShader } from "./dither-field-shader";
import {
  DEFAULT_DITHER_FIELD,
  ditherCells,
  toDitherFieldUniforms,
  type DitherFieldParams,
} from "./dither-field-uniforms";
import { useShaderPolicy } from "./use-shader-policy";

export interface DitherFieldProps
  extends Omit<ShaderComponentProps, "ref">,
    Partial<DitherFieldParams>,
    ShaderSizingParams {
  /** Held at 0 under `prefers-reduced-motion`. */
  speed?: number;
  frame?: number;
}

function DitherFieldImpl({
  className,
  style,
  speed = 0,
  frame = 0,
  maxPixelCount,
  minPixelRatio: _minPixelRatio,
  webGlContextAttributes,

  fit,
  scale = defaultObjectSizing.scale,
  rotation = defaultObjectSizing.rotation,
  originX = defaultObjectSizing.originX,
  originY = defaultObjectSizing.originY,
  offsetX = defaultObjectSizing.offsetX,
  offsetY = defaultObjectSizing.offsetY,
  worldWidth = defaultObjectSizing.worldWidth,
  worldHeight = defaultObjectSizing.worldHeight,
  ...params
}: DitherFieldProps) {
  const policy = useShaderPolicy({ speed, maxPixelCount, fit });
  const frameRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);

  useLayoutEffect(() => {
    const element = frameRef.current;
    if (!element) return;
    const measure = () =>
      setSize((was) => {
        const width = element.clientWidth;
        const height = element.clientHeight;
        return was?.width === width && was.height === height ? was : { width, height };
      });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const drawn = { ...DEFAULT_DITHER_FIELD, ...params };
  const cells =
    size && size.width > 0 && size.height > 0
      ? ditherCells(
          size.width,
          size.height,
          drawn.ditherSize,
          window.devicePixelRatio,
          policy.maxPixelCount,
        )
      : null;

  return (
    // Inherited by the canvas: each cell is one buffer pixel, enlarged with hard edges.
    <div ref={frameRef} className={className} style={{ overflow: "hidden", imageRendering: "pixelated", ...style }}>
      {cells && (
        <ShaderMount
          style={{ width: cells.width, height: cells.height }}
          speed={policy.speed}
          frame={frame}
          // One buffer pixel per cell: the library shrinks the buffer to exactly this many.
          maxPixelCount={cells.count}
          webGlContextAttributes={webGlContextAttributes}
          fragmentShader={ditherFieldFragmentShader}
          uniforms={{
            ...toDitherFieldUniforms(drawn),
            u_fit: ShaderFitOptions[policy.fit],
            u_scale: scale,
            u_rotation: rotation,
            u_originX: originX,
            u_originY: originY,
            u_offsetX: offsetX,
            u_offsetY: offsetY,
            u_worldWidth: worldWidth,
            u_worldHeight: worldHeight,
          }}
        />
      )}
    </div>
  );
}

/** Compares `colors` by value: a literal array would otherwise defeat memo on every render. */
export const DitherField = memo(DitherFieldImpl, (prev, next) => {
  const keys = new Set([...Object.keys(prev), ...Object.keys(next)]) as Set<keyof DitherFieldProps>;
  return [...keys].every((key) =>
    key === "colors"
      ? prev.colors?.join() === next.colors?.join()
      : prev[key] === next[key],
  );
});
