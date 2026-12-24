import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { sounds } from '../audio/sounds';
import { currentTurn } from '../domain/game';
import { wheelSlices } from '../domain/odds';
import type { Game } from '../domain/types';
import { Stage } from '../scene/Stage';
import { useText } from '../i18n/language';
import type { FaceSlice } from '../scene/wheelFace';
import type { Phase } from './useTurnPhase';
import { useWheelDrag } from './useWheelDrag';

const FINALE_TURNS = 0.5;

const finaleSlice = (name: string): FaceSlice => ({
  playerId: 'finale',
  name,
  color: 'snow',
  start: 0,
  share: 1,
});

interface Props {
  game: Game;
  phase: Phase;
  finished: boolean;
  onTurnedByHand: (turns: number, flick?: number) => void;
}

/** Keeps the 3D stage in step with the game. */
export function SceneCanvas({ game, phase, finished, onTurnedByHand }: Props) {
  const { merryChristmas } = useText();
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
    stage.showPlayers(game.players, finished ? [finaleSlice(merryChristmas)] : slices);
    stage.celebrate(finished);
  }, [stage, finished, merryChristmas, game.players, game.opened, game.balance]);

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
    else stage?.restAt(finished ? FINALE_TURNS : game.wheelTurns);
  }, [stage, finished, turn, game.wheelTurns]);

  useWheelDrag({
    enabled: stage !== null && phase === 'ready' && !finished,
    wheelTurns: game.wheelTurns,
    onDrag: (turns) => stage?.holdAt(turns),
    onRelease: onTurnedByHand,
  });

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
