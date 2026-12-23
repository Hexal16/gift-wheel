import type { Game } from '../domain/types';
import type { Dispatch } from '../storage/useGame';

interface Props {
  game: Game;
  dispatch: Dispatch;
}

export function OpenedList({ game, dispatch }: Props) {
  if (game.opened.length === 0) return null;
  const nameOf = (id: string) => game.players.find((player) => player.id === id)?.name;

  return (
    <details className="opened">
      <summary>
        Opened so far <small>{game.opened.length}</small>
      </summary>
      <ol>
        {game.opened.toReversed().map(({ gift, playerId, size }) => (
          <li key={gift.id}>
            <span>
              {nameOf(playerId)}{' '}
              <small>{gift.reveal?.title ?? (size ? `${size} gift` : 'gift')}</small>
            </span>
            <button onClick={() => dispatch({ type: 'put-back', giftId: gift.id })}>
              Put back
            </button>
          </li>
        ))}
      </ol>
    </details>
  );
}
