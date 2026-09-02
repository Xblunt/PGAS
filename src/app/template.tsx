"use client";

import React from "react";

/**
 * template.tsx (в отличие от layout.tsx) пересоздаётся при каждой навигации,
 * поэтому служит единой точкой входной анимации для всех маршрутов — контент
 * страницы плавно проявляется, а не «моргает» при переходе между вкладками.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="route-shell">{children}</div>;
}
