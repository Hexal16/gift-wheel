import { useEffect, useEffectEvent } from 'react';
import { isFlick } from '../domain/spin';

const SPEED_WINDOW_MS = 90;

interface Options {
  enabled: boolean;
  wheelTurns: number;
  onDrag: (turns: number) => void;
  /** `flick` is the speed in turns per second, or undefined when the wheel was only moved. */
  onRelease: (turns: number, flick?: number) => void;
}

/** Lets a finger or mouse turn the wheel and measures how fast it is let go. */
export function useWheelDrag({ enabled, wheelTurns, onDrag, onRelease }: Options) {
  const drag = useEffectEvent(onDrag);
  const release = useEffectEvent(onRelease);

  useEffect(() => {
    if (!enabled) return;
    const area = document.querySelector<HTMLElement>('[data-wheel]')!;
    let pointer: number | null = null;
    let angle = 0;
    let turns = wheelTurns;
    let trail: { time: number; turns: number }[] = [];

    const start = (event: PointerEvent) => {
      const { angle: grabbed, isOnWheel } = locate(area, event);
      const isFree = pointer === null && event.button === 0;
      if (!isFree || !isOnWheel || event.target !== area) return;
      pointer = event.pointerId;
      area.setPointerCapture(pointer);
      angle = grabbed;
      turns = wheelTurns;
      trail = [{ time: event.timeStamp, turns }];
    };

    const follow = (event: PointerEvent) => {
      const next = locate(area, event).angle;
      const step = next - angle;
      turns += step - Math.round(step);
      angle = next;
      trail.push({ time: event.timeStamp, turns });
    };

    /** Slow screens bundle several movements into one event; the speed needs each of them. */
    const move = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return;
      const bundled = event.getCoalescedEvents();
      for (const sample of bundled.length > 0 ? bundled : [event]) follow(sample);
      drag(turns);
    };

    const end = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return;
      pointer = null;
      const recent = trail.filter(({ time }) => event.timeStamp - time <= SPEED_WINDOW_MS);
      const speed = event.type === 'pointerup' ? speedOf(recent) : 0;
      if (turns !== wheelTurns) release(turns, isFlick(speed) ? speed : undefined);
    };

    area.addEventListener('pointerdown', start);
    area.addEventListener('pointermove', move);
    area.addEventListener('pointerup', end);
    area.addEventListener('pointercancel', end);
    return () => {
      area.removeEventListener('pointerdown', start);
      area.removeEventListener('pointermove', move);
      area.removeEventListener('pointerup', end);
      area.removeEventListener('pointercancel', end);
    };
  }, [enabled, wheelTurns]);
}

/** The pointer's angle around the middle of the wheel, in turns, clockwise. */
function locate(area: HTMLElement, event: PointerEvent) {
  const box = area.getBoundingClientRect();
  const x = event.clientX - box.x - box.width / 2;
  const y = event.clientY - box.y - box.height / 2;
  return {
    angle: Math.atan2(y, x) / (2 * Math.PI),
    isOnWheel: Math.hypot(x, y) <= box.width / 2,
  };
}

function speedOf(trail: { time: number; turns: number }[]) {
  const first = trail.at(0);
  const last = trail.at(-1);
  if (!first || !last || first.time === last.time) return 0;
  return ((last.turns - first.turns) / (last.time - first.time)) * 1000;
}
