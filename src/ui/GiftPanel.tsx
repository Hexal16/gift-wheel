import { useEffect, useRef, useState } from 'react';
import { sounds } from '../audio/sounds';
import { canReset, MAX_PLAYERS } from '../domain/game';
import type { Game } from '../domain/types';
import { useText } from '../i18n/language';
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
  const text = useText();
  const dialog = useRef<HTMLDialogElement>(null);
  const [preparing, setPreparing] = useState(false);

  useEffect(() => {
    dialog.current!.showModal();
    document.getElementById(`player-${focus}`)?.scrollIntoView({ block: 'start' });
  }, []);

  const prepareNewGame = () => {
    dispatch({ type: 'new-game' });
    setPreparing(true);
    dialog.current!.scrollTop = 0;
  };
  const reset = () => {
    dispatch({ type: 'reset' });
    dialog.current!.close();
  };
  const close = () => {
    if (preparing) dispatch({ type: 'start-game' });
    onClose();
  };

  return (
    <dialog ref={dialog} className="panel" onClose={close} onClick={() => sounds.tap()}>
      <header>
        <h2>{preparing ? text.newGame : text.panelTitle}</h2>
        <button id="done" className="primary" onClick={() => dialog.current!.close()}>
          {preparing ? text.startGame : text.done}
        </button>
      </header>
      {!preparing && (
        <div className="game-controls">
          <ConfirmButton
            label={text.newGame}
            question={text.newGameQuestion}
            onConfirm={prepareNewGame}
          />
          {canReset(game) && (
            <ConfirmButton label={text.reset} question={text.resetQuestion} onConfirm={reset} />
          )}
        </div>
      )}
      <p className="hint">{preparing ? text.newGameHint : text.savedHint}</p>

      {game.players.map((player) => (
        <PlayerEditor
          key={player.id}
          player={player}
          canRemove={game.players.length > 2}
          dispatch={dispatch}
        />
      ))}
      {game.players.length < MAX_PLAYERS && (
        <button
          id="add-player"
          className="wide"
          onClick={() =>
            dispatch({ type: 'add-player', name: text.newPlayer(game.players.length + 1) })
          }
        >
          {text.addPerson}
        </button>
      )}

      <OpenedList game={game} dispatch={dispatch} />

      <fieldset className="balance">
        <legend>{text.balanceTitle}</legend>
        <label>
          <input
            type="radio"
            name="balance"
            checked={game.balance === 'same-count'}
            onChange={() => dispatch({ type: 'set-balance', balance: 'same-count' })}
          />
          {text.sameCount}
        </label>
        <label>
          <input
            type="radio"
            name="balance"
            checked={game.balance === 'finish-together'}
            onChange={() => dispatch({ type: 'set-balance', balance: 'finish-together' })}
          />
          {text.finishTogether}
        </label>
      </fieldset>
    </dialog>
  );
}
