"use client";

import { transform, useTransform, type MotionValue } from "motion/react";

/**
 * Maps a scroll-progress value through keyframes using the function form of `useTransform`.
 *
 * Motion can hand array-form scroll transforms to a native ScrollTimeline for acceleration, and
 * keyframe ranges that do not span 0 to 1 (like "fade out between 22% and 30%") can be mapped
 * wrongly on that path. The function form always runs on the JS path, which is exact and still
 * only touches transform and opacity.
 */
export function useScrollMap<T extends number | string>(
  progress: MotionValue<number>,
  input: number[],
  output: T[],
): MotionValue<T> {
  return useTransform(progress, (p) => transform(p, input, output as never) as T);
}
