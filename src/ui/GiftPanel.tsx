import { useEffect, useRef, useState } from 'react';
import { sounds } from '../audio/sounds';
import { MAX_PLAYERS } from '../domain/game';
import { newGame } from '../domain/presets';
import type { Game } from '../domain/types';
import { keepReplacedGame, loadReplacedGame } from '../storage/gameStorage';
import type { Dispatch } from '../storage/useGame';
import { ConfirmButton } from './ConfirmButton';
import { OpenedList } from './OpenedList';
import { PlayerEditor } from './PlayerEditor';

interface Props {
  game: Game;
  focus: string | 'all';
  dispatch: Dispatch;
  onClose: () => void;
}

export function GiftPanel({ game, focus, dispatch, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [replaced, setReplaced] = useState(loadReplacedGame);

  useEffect(() => {
    dialog.current!.showModal();
    document.getElementById(`player-${focus}`)?.scrollIntoView({ block: 'start' });
  }, []);

  const replaceGame = (next: Game) => {
    keepReplacedGame(game);
    setReplaced(game);
    dispatch({ type: 'load', game: next });
  };
  const freshGame = (): Game => ({ ...newGame(), balance: game.balance });

  return (
    <dialog ref={dialog} className="panel" onClose={onClose} onClick={() => sounds.tap()}>
      <header>
        <h2>Gifts and players</h2>
        <button id="done" className="primary" onClick={() => dialog.current!.close()}>
          Done
        </button>
      </header>
      <p className="hint">Every change is saved right away. Change numbers whenever you like.</p>

      {game.players.map((player) => (
        <PlayerEditor
          key={player.id}
          player={player}
          canRemove={game.players.length > 2}
          dispatch={dispatch}
        />
      ))}
      {game.players.length < MAX_PLAYERS && (
        <button id="add-player" className="wide" onClick={() => dispatch({ type: 'add-player' })}>
          Add a person
        </button>
      )}

      <OpenedList game={game} dispatch={dispatch} />

      <fieldset className="balance">
        <legend>What should the wheel even out?</legend>
        <label>
          <input
            type="radio"
            name="balance"
            checked={game.balance === 'same-count'}
            onChange={() => dispatch({ type: 'set-balance', balance: 'same-count' })}
          />
          Everyone opens the same number of gifts
        </label>
        <label>
          <input
            type="radio"
            name="balance"
            checked={game.balance === 'finish-together'}
            onChange={() => dispatch({ type: 'set-balance', balance: 'finish-together' })}
          />
          Everyone finishes around the same time
        </label>
      </fieldset>

      <footer>
        <ConfirmButton
          label="Start over"
          question="Replace this game with a new one?"
          onConfirm={() => replaceGame(freshGame())}
        />
        {replaced && (
          <ConfirmButton
            label="Bring back the previous game"
            question="Swap this game for the previous one?"
            onConfirm={() => replaceGame(replaced)}
          />
        )}
      </footer>
    </dialog>
  );
}
