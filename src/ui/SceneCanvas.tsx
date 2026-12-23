import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { sounds } from '../audio/sounds';
import { currentTurn } from '../domain/game';
import { wheelSlices } from '../domain/odds';
import type { Game } from '../domain/types';
import { Stage } from '../scene/Stage';
import type { Phase } from './useTurnPhase';

interface Props {
  game: Game;
  phase: Phase;
}

/** Keeps the 3D stage in step with the game. */
export function SceneCanvas({ game, phase }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [stage, setStage] = useState<Stage | null>(null);
  const turn = useMemo(() => currentTurn(game), [game]);
  const presentedTurn = useRef<number | null>(null);

  useEffect(() => {
    const created = new Stage(canvas.current!);
    created.wheel.onTick = sounds.peg;
    setStage(created);
    return () => created.dispose();
  }, []);

  useLayoutEffect(() => {
    if (!stage) return;
    const slices = wheelSlices(game).map((slice) => {
      const { name, color } = game.players.find((player) => player.id === slice.playerId)!;
      return { ...slice, name, color };
    });
    stage.showPlayers(game.players, slices);
  }, [stage, game.players, game.opened, game.balance]);

  useLayoutEffect(() => {
    if (!stage) return;
    const layout = () => stage.layout(measurePage());
    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(canvas.current!);
    document
      .querySelectorAll('[data-pile], [data-wheel]')
      .forEach((area) => observer.observe(area));
    return () => observer.disconnect();
  }, [stage, game.players]);

  useEffect(() => {
    if (turn) stage?.playTurn(turn);
    else stage?.restAt(game.wheelTurns);
  }, [stage, turn, game.wheelTurns]);

  useEffect(() => {
    if (!stage) return;
    if (phase !== 'won' || !turn) {
      presentedTurn.current = null;
      stage.presentation.dismiss();
      return;
    }
    const isNew = presentedTurn.current !== turn.startedAt;
    if (isNew) {
      presentedTurn.current = turn.startedAt;
      stage.presentation.present({ color: turn.player.color, reveal: turn.gift.reveal });
    }
    if (turn.unwrapped && isNew) stage.presentation.showOpened();
    else if (turn.unwrapped) stage.presentation.open();
  }, [stage, phase, turn]);

  return <canvas ref={canvas} className="scene" aria-hidden="true" />;
}

function measurePage() {
  const piles = [...document.querySelectorAll<HTMLElement>('[data-pile]')];
  return {
    wheel: document.querySelector('[data-wheel]')!.getBoundingClientRect(),
    piles: new Map(piles.map((area) => [area.dataset.pile!, area.getBoundingClientRect()])),
  };
}
