import { useEffect, useRef, useState } from 'react';
import { sounds } from '../audio/sounds';
import { MAX_PLAYERS, resetToBeginning } from '../domain/game';
import { newGame } from '../domain/presets';
import type { Game } from '../domain/types';
import { useText } from '../i18n/language';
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
  const text = useText();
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
  const freshGame = (): Game => ({ ...newGame(text.defaultNames), balance: game.balance });

  return (
    <dialog ref={dialog} className="panel" onClose={onClose} onClick={() => sounds.tap()}>
      <header>
        <h2>{text.panelTitle}</h2>
        <button id="done" className="primary" onClick={() => dialog.current!.close()}>
          {text.done}
        </button>
      </header>
      <p className="hint">{text.savedHint}</p>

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

      <footer>
        {game.opened.length > 0 && (
          <ConfirmButton
            label={text.reset}
            question={text.resetQuestion}
            onConfirm={() => replaceGame(resetToBeginning(game))}
          />
        )}
        <ConfirmButton
          label={text.newGame}
          question={text.newGameQuestion}
          onConfirm={() => replaceGame(freshGame())}
        />
        {replaced && (
          <ConfirmButton
            label={text.bringBack}
            question={text.bringBackQuestion}
            onConfirm={() => replaceGame(replaced)}
          />
        )}
      </footer>
    </dialog>
  );
}
