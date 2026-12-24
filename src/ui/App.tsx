import { useEffect, useState } from 'react';
import { sounds, unlockSound } from '../audio/sounds';
import { currentTurn } from '../domain/game';
import { wheelSlices } from '../domain/odds';
import { spinMs } from '../domain/spin';
import type { Player } from '../domain/types';
import { useText } from '../i18n/language';
import { useGame } from '../storage/useGame';
import { ConfirmButton } from './ConfirmButton';
import { GiftPanel } from './GiftPanel';
import { Header } from './Header';
import { PlayerPile } from './PlayerPile';
import { randomFraction } from './random';
import { SceneCanvas } from './SceneCanvas';
import { useKeepScreenOn } from './useKeepScreenOn';
import { useTurnPhase } from './useTurnPhase';
import { WinnerOverlay } from './WinnerOverlay';

const DRUM_ROLL_SECONDS = 3;

export function App() {
  const text = useText();
  const { game, saved, dispatch } = useGame(text.defaultNames);
  const [editing, setEditing] = useState<string | 'all' | null>(null);
  const turn = currentTurn(game);
  const phase = useTurnPhase(turn);
  const slices = wheelSlices(game);
  const everythingOpened = slices.length === 0 && game.opened.length > 0;
  const isCrowded = game.players.length > 4;
  const lastSpin = game.opened.at(-1);
  const lastWinner = game.players.find((player) => player.id === lastSpin?.playerId);
  const half = Math.ceil(game.players.length / 2);

  useKeepScreenOn();
  useEffect(() => {
    window.addEventListener('pointerdown', unlockSound);
    window.addEventListener('keydown', unlockSound);
    return () => {
      window.removeEventListener('pointerdown', unlockSound);
      window.removeEventListener('keydown', unlockSound);
    };
  }, []);

  useEffect(() => {
    if (phase !== 'spinning' || !turn) return;
    const untilRoll = turn.startedAt + spinMs(turn) - DRUM_ROLL_SECONDS * 1000 - Date.now();
    if (untilRoll < 0) return;
    const timer = setTimeout(() => sounds.drumRoll(DRUM_ROLL_SECONDS), untilRoll);
    return () => clearTimeout(timer);
  }, [phase, turn?.startedAt]);

  useEffect(() => {
    if (everythingOpened) sounds.finale();
  }, [everythingOpened]);

  const spin = (flick?: number) => {
    unlockSound();
    sounds.spinStart();
    dispatch({
      type: 'spin',
      wheelChance: randomFraction(),
      giftChance: randomFraction(),
      now: Date.now(),
      flick,
    });
  };

  const turnByHand = (turns: number, flick?: number) => {
    dispatch({ type: 'turn-wheel', turns });
    if (flick !== undefined) spin(flick);
  };

  const pile = (player: Player) => (
    <PlayerPile
      key={player.id}
      player={player}
      openedCount={game.opened.filter((entry) => entry.playerId === player.id).length}
      chance={slices.find((slice) => slice.playerId === player.id)?.share ?? 0}
      disabled={phase !== 'ready'}
      onEdit={() => setEditing(player.id)}
    />
  );

  return (
    <>
      <SceneCanvas
        game={game}
        phase={phase}
        finished={everythingOpened}
        onTurnedByHand={turnByHand}
      />
      <main className={isCrowded ? 'table crowded' : 'table'} inert={phase === 'won'}>
        <Header saved={saved} disabled={phase !== 'ready'} onEdit={() => setEditing('all')} />
        {phase === 'ready' && lastSpin && lastWinner && (
          <div className="undo" key={lastSpin.gift.id}>
            <ConfirmButton
              label={text.undoLast}
              question={text.undoQuestion(lastWinner.name)}
              onConfirm={() => dispatch({ type: 'put-back', giftId: lastSpin.gift.id })}
            />
          </div>
        )}
        <div className="piles left">{game.players.slice(0, half).map(pile)}</div>
        <div className="wheel" data-wheel>
          <button
            id="spin"
            className="spin"
            disabled={phase !== 'ready' || slices.length === 0}
            onClick={() => spin()}
          >
            {everythingOpened ? text.theEnd : text.spin}
          </button>
        </div>
        <div className="piles right">{game.players.slice(half).map(pile)}</div>
      </main>
      {phase === 'won' && turn && (
        <WinnerOverlay
          key={turn.startedAt}
          turn={turn}
          playerIndex={game.players.indexOf(turn.player)}
          dispatch={dispatch}
        />
      )}
      {editing && (
        <GiftPanel
          game={game}
          focus={editing}
          dispatch={dispatch}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
