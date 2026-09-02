"use client";

import React, { useEffect, useState } from "react";

interface AppBootProps {
  /** Сторы инициализированы — заставку можно убирать. */
  ready: boolean;
}

/**
 * Полноэкранная стартовая заставка. Рендерится сразу (в т.ч. в SSR-разметке),
 * поэтому при перезагрузке страницы пользователь видит логотип, а не пустой фон,
 * а затем — плавный переход к приложению вместо резкого появления контента.
 */
const AppBoot: React.FC<AppBootProps> = ({ ready }) => {
  const [mounted, setMounted] = useState<boolean>(true);

  useEffect(() => {
    if (!ready) return;
    // держим узел в DOM на время fade-out, потом убираем
    const t = setTimeout(() => setMounted(false), 400);
    return () => clearTimeout(t);
  }, [ready]);

  if (!mounted) return null;

  return (
    <div className="app-boot" data-ready={ready ? "true" : "false"} aria-hidden={ready}>
      <img className="app-boot__logo" src="/vstu-logo.svg" alt="" />
    </div>
  );
};

export default AppBoot;
