import { useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import type { CSSProperties } from "react";

type FloatingPosition = {
  x: number;
  y: number;
};

type FloatingTimerProps = {
  containerRef: RefObject<HTMLDivElement | null>;
  timeLeft: number;
  turnTimedOut: boolean;
};

type DragState = {
  pointerId: number;
  offsetX: number;
  offsetY: number;
  left: number;
  top: number;
};

type DragPosition = {
  left: number;
  top: number;
};

const STORAGE_KEY = "morpion-timer-position";
const DEFAULT_POSITION: FloatingPosition = { x: 1, y: 0 };
const EDGE_INSET_PX = 1;
const LEGACY_POSITIONS: [string, FloatingPosition][] = [
  ["top-left", { x: 0, y: 0 }],
  ["top-right", { x: 1, y: 0 }],
  ["bottom-left", { x: 0, y: 1 }],
  ["bottom-right", { x: 1, y: 1 }],
];

function isFloatingPosition(value: unknown): value is FloatingPosition {
  if (
    !value ||
    typeof value !== "object" ||
    !("x" in value) ||
    !("y" in value)
  ) {
    return false;
  }

  const { x, y } = value;
  return (
    typeof x === "number" &&
    Number.isFinite(x) &&
    typeof y === "number" &&
    Number.isFinite(y) &&
    x >= 0 &&
    x <= 1 &&
    y >= 0 &&
    y <= 1
  );
}

function readTimerPosition(): FloatingPosition {
  try {
    const savedPosition = window.localStorage.getItem(STORAGE_KEY);
    if (savedPosition === null) return DEFAULT_POSITION;

    const legacyPosition = LEGACY_POSITIONS.find(
      ([corner]) => corner === savedPosition,
    );
    if (legacyPosition) return legacyPosition[1];

    const parsedPosition: unknown = JSON.parse(savedPosition);
    return isFloatingPosition(parsedPosition)
      ? parsedPosition
      : DEFAULT_POSITION;
  } catch (error) {
    console.error("Unable to read the saved timer position.", error);
    return DEFAULT_POSITION;
  }
}

export function FloatingTimer({
  containerRef,
  timeLeft,
  turnTimedOut,
}: FloatingTimerProps) {
  const timerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const [position, setPosition] =
    useState<FloatingPosition>(readTimerPosition);
  const [dragPosition, setDragPosition] = useState<DragPosition | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(position));
    } catch (error) {
      console.error("Unable to save the timer position.", error);
    }
  }, [position]);

  function startDragging(event: PointerEvent<HTMLButtonElement>) {
    const container = containerRef.current;
    const timer = timerRef.current;
    if (!container || !timer) return;

    event.preventDefault();
    const containerRect = container.getBoundingClientRect();
    const timerRect = timer.getBoundingClientRect();
    const left = timerRect.left - containerRect.left;
    const top = timerRect.top - containerRect.top;

    dragRef.current = {
      pointerId: event.pointerId,
      offsetX: event.clientX - timerRect.left,
      offsetY: event.clientY - timerRect.top,
      left,
      top,
    };
    setDragPosition({ left, top });
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveWhileDragging(event: PointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    const container = containerRef.current;
    const timer = timerRef.current;
    if (!drag || drag.pointerId !== event.pointerId || !container || !timer) {
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const timerRect = timer.getBoundingClientRect();
    const left = Math.max(
      0,
      Math.min(
        event.clientX - containerRect.left - drag.offsetX,
        containerRect.width - timerRect.width - EDGE_INSET_PX,
      ),
    );
    const top = Math.max(
      0,
      Math.min(
        event.clientY - containerRect.top - drag.offsetY,
        containerRect.height - timerRect.height - EDGE_INSET_PX,
      ),
    );

    dragRef.current = { ...drag, left, top };
    setDragPosition({ left, top });
  }

  function finishDragging(event: PointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    const container = containerRef.current;
    const timer = timerRef.current;
    if (!drag || drag.pointerId !== event.pointerId || !container || !timer) {
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const timerRect = timer.getBoundingClientRect();
    const maxLeft = Math.max(
      0,
      containerRect.width - timerRect.width - EDGE_INSET_PX,
    );
    const maxTop = Math.max(
      0,
      containerRect.height - timerRect.height - EDGE_INSET_PX,
    );
    setPosition({
      x: maxLeft === 0 ? 0 : drag.left / maxLeft,
      y: maxTop === 0 ? 0 : drag.top / maxTop,
    });
    setDragPosition(null);
    dragRef.current = null;
  }

  function resetPosition() {
    setPosition({ ...DEFAULT_POSITION });
    setDragPosition(null);
    dragRef.current = null;
  }

  const style: CSSProperties = dragPosition
    ? {
        left: dragPosition.left,
        top: dragPosition.top,
        transform: "none",
      }
    : {
        left: `${position.x * 100}%`,
        top: `${position.y * 100}%`,
        transform: `translate(calc(${-position.x * 100}% - ${position.x}px), calc(${-position.y * 100}% - ${position.y}px))`,
      };

  return (
    <div
      ref={timerRef}
      className={`floating-timer${dragPosition ? " floating-timer-dragging" : ""}`}
      style={style}
      role="group"
      aria-label="Chronomètre par tour"
    >
      <button
        type="button"
        className="floating-timer-drag-handle"
        aria-label="Déplacer le chronomètre"
        title="Faire glisser pour déplacer"
        onPointerDown={startDragging}
        onPointerMove={moveWhileDragging}
        onPointerUp={finishDragging}
        onPointerCancel={finishDragging}
      >
        <span
          className={`floating-timer-value${timeLeft <= 5 ? " floating-timer-value-warning" : ""}`}
        >
          {timeLeft}
          <span className="floating-timer-unit">s</span>
        </span>
        <span className="floating-timer-caption">
          {turnTimedOut ? "Temps écoulé" : "Chrono"}
        </span>
      </button>
      <button
        type="button"
        className="floating-timer-reset"
        aria-label="Réinitialiser la position du chronomètre"
        title="Réinitialiser la position"
        onClick={resetPosition}
      >
        ↺
      </button>
    </div>
  );
}
