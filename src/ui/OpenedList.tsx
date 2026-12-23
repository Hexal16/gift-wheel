import type { Game, Gift, GiftSize } from '../domain/types';
import { useText } from '../i18n/language';
import { revealTitle } from '../i18n/revealTitle';
import type { Dispatch } from '../storage/useGame';

interface Props {
  game: Game;
  dispatch: Dispatch;
}

export function OpenedList({ game, dispatch }: Props) {
  const text = useText();
  if (game.opened.length === 0) return null;
  const nameOf = (id: string) => game.players.find((player) => player.id === id)?.name;

  const labelOf = (gift: Gift, size: GiftSize | null) => {
    if (gift.reveal) return revealTitle(gift.reveal, text);
    return size ? text.sized[size] : text.gift;
  };

  return (
    <details className="opened">
      <summary>
        {text.openedSoFar} <small>{game.opened.length}</small>
      </summary>
      <ol>
        {game.opened.toReversed().map(({ gift, playerId, size }) => (
          <li key={gift.id}>
            <span>
              {nameOf(playerId)} <small>{labelOf(gift, size)}</small>
            </span>
            <button onClick={() => dispatch({ type: 'put-back', giftId: gift.id })}>
              {text.putBack}
            </button>
          </li>
        ))}
      </ol>
    </details>
  );
}
