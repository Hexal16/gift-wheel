import { useEffect, useState } from 'react';
import { sounds } from '../audio/sounds';
import type { currentTurn } from '../domain/game';
import { effectiveSize, SIZES } from '../domain/gifts';
import type { Gift, GiftSize } from '../domain/types';
import { PALETTE } from '../scene/palette';
import type { Dispatch } from '../storage/useGame';

const GIFT_LABEL: Record<GiftSize, string> = {
  small: 'Open a small gift',
  medium: 'Open a medium gift',
  big: 'Open THE big gift!',
};
const SHAKE_MS = 1100;

interface Props {
  turn: NonNullable<ReturnType<typeof currentTurn>>;
  playerIndex: number;
  dispatch: Dispatch;
}

export function WinnerOverlay({ turn, playerIndex, dispatch }: Props) {
  const { player, gift, unwrapped } = turn;
  const [revealed, setRevealed] = useState(unwrapped);
  const size = effectiveSize(player, gift);
  const ink = PALETTE[player.color].ink;

  useEffect(() => {
    if (!unwrapped) sounds.winner(playerIndex);
  }, []);

  useEffect(() => {
    if (!unwrapped || revealed) return;
    sounds.giftShake();
    const timer = setTimeout(() => {
      sounds.giftOpen();
      if (gift.reveal?.kind === 'washing-machine') sounds.washingMachine();
      setRevealed(true);
    }, SHAKE_MS);
    return () => clearTimeout(timer);
  }, [unwrapped]);

  const isSurprise = gift.reveal !== null;
  const instruction = size ? GIFT_LABEL[size] : 'Pick a gift and open it';

  return (
    <section className="winner" style={{ color: ink }} aria-live="polite">
      <div className="winner-title">
        <h2>{player.name}</h2>
        <p>{isSurprise ? !unwrapped && 'Tap the gift' : instruction}</p>
      </div>
      {isSurprise && !unwrapped && (
        <button
          id="unwrap"
          className="unwrap"
          aria-label="Open the gift"
          onClick={() => dispatch({ type: 'unwrap' })}
        />
      )}
      <div className="winner-actions">
        {revealed && gift.reveal && <p className="prize">{gift.reveal.title}</p>}
        {!isSurprise && (
          <OtherSizes
            gifts={player.waiting}
            current={gift}
            onChoose={(giftId) => dispatch({ type: 'choose-gift', giftId })}
          />
        )}
        {(!isSurprise || revealed) && (
          <button
            id="next"
            className="primary"
            onClick={() => dispatch({ type: 'finish-turn', now: Date.now() })}
          >
            Opened, next!
          </button>
        )}
        {!unwrapped && (
          <button id="again" className="quiet" onClick={() => dispatch({ type: 'cancel-turn' })}>
            Don’t count this spin
          </button>
        )}
      </div>
    </section>
  );
}

interface OtherSizesProps {
  gifts: Gift[];
  current: Gift;
  onChoose: (giftId: string) => void;
}

function OtherSizes({ gifts, current, onChoose }: OtherSizesProps) {
  const choices = [...SIZES, null]
    .map((size) => gifts.find((gift) => gift.size === size && !gift.reveal))
    .filter((gift) => gift !== undefined);
  if (choices.length < 2) return null;

  return (
    <div className="sizes" role="group" aria-label="Which gift is it?">
      {choices.map((gift) => (
        <button
          key={gift.size ?? 'any'}
          aria-pressed={gift.size === current.size}
          onClick={() => onChoose(gift.id)}
        >
          {gift.size ?? 'any size'}
        </button>
      ))}
    </div>
  );
}
