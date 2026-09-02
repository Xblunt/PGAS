"use client";

import React, { useEffect, useRef, useState } from "react";
import styled, { css, keyframes } from "styled-components";

/**
 * Крестфейд между разными «состояниями» одного места на странице
 * (лоадер → пустое состояние → список и т.п.). При смене `id` предыдущий
 * контент плавно уходит, новый — проявляется, без резкого «моргания».
 *
 * Уходящий слой получает атрибут `data-fade="out"` — потомки-консьюмеры могут
 * повесить на это свою анимацию ухода (напр. поштучный вылет строк списка).
 * Слои лежат в одной ячейке grid, поэтому во время перехода контейнер держит
 * высоту большего из них.
 */
export interface FadeSwitchProps {
  /** Идентификатор текущего состояния. Его смена запускает переход. */
  id: string;
  children: React.ReactNode;
  className?: string;
  /** Сколько держать уходящий слой в DOM (мс). Больше — для поштучных экзитов. */
  exitMs?: number;
}

const layerOut = keyframes`
  0%, 45% { opacity: 1; }
  100% { opacity: 0; }
`;

const Stack = styled.div`
  display: grid;
  grid-template-columns: 1fr;
`;

const Layer = styled.div<{ $out?: boolean; $ms: number }>`
  grid-area: 1 / 1;
  min-width: 0;
  ${(p) =>
    p.$out
      ? css`
          animation: ${layerOut} ${p.$ms}ms ease forwards;
          pointer-events: none;
        `
      : css`
          animation: fadeIn 0.26s ease both;
        `}
`;

interface Outgoing {
  key: number;
  node: React.ReactNode;
}

const FadeSwitch: React.FC<FadeSwitchProps> = ({ id, children, className, exitMs = 240 }) => {
  const prevId = useRef<string>(id);
  const prevChildren = useRef<React.ReactNode>(children);
  const counter = useRef<number>(0);
  const timers = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());
  const [outgoing, setOutgoing] = useState<Outgoing[]>([]);

  useEffect(() => {
    if (prevId.current !== id) {
      const frozen = prevChildren.current;
      const key = ++counter.current;
      setOutgoing((list) => [...list, { key, node: frozen }]);
      const t = setTimeout(() => {
        setOutgoing((list) => list.filter((o) => o.key !== key));
        timers.current.delete(key);
      }, exitMs + 80);
      timers.current.set(key, t);
      prevId.current = id;
    }
    prevChildren.current = children;
  });

  useEffect(() => {
    const map = timers.current;
    return () => map.forEach(clearTimeout);
  }, []);

  return (
    <Stack className={className}>
      {outgoing.map((o) => (
        <Layer key={`out-${o.key}`} $out $ms={exitMs} data-fade="out" aria-hidden>
          {o.node}
        </Layer>
      ))}
      <Layer key={`in-${id}`} $ms={exitMs} data-fade="in">
        {children}
      </Layer>
    </Stack>
  );
};

export default FadeSwitch;
