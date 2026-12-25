import { useEffect, useState } from 'react';
import { sounds } from '../audio/sounds';
import type { currentTurn } from '../domain/game';
import { effectiveSize, SIZES } from '../domain/gifts';
import type { Gift } from '../domain/types';
import { useText } from '../i18n/language';
import { revealTitle } from '../i18n/revealTitle';
import { PALETTE } from '../scene/palette';
import type { Dispatch } from '../storage/useGame';

const SHAKE_MS = 1100;

interface Props {
  turn: NonNullable<ReturnType<typeof currentTurn>>;
  playerIndex: number;
  dispatch: Dispatch;
}

export function WinnerOverlay({ turn, playerIndex, dispatch }: Props) {
  const text = useText();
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
  const instruction = size ? text.openSize[size] : text.openAny;

  return (
    <section className="winner" style={{ color: ink }} aria-live="polite">
      <div className="winner-title">
        <h2>{player.name}</h2>
        <p>{isSurprise ? !unwrapped && text.tapTheGift : instruction}</p>
        <p className="left-after">{text.leftAfterThis(player.waiting.length - 1)}</p>
      </div>
      {isSurprise && !unwrapped && (
        <button
          id="unwrap"
          className="unwrap"
          aria-label={text.openTheGift}
          onClick={() => dispatch({ type: 'unwrap' })}
        />
      )}
      <div className="winner-actions">
        {revealed && gift.reveal && <p className="prize">{revealTitle(gift.reveal, text)}</p>}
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
            {text.openedNext}
          </button>
        )}
        {!unwrapped && (
          <button id="again" className="quiet" onClick={() => dispatch({ type: 'cancel-turn' })}>
            {text.dontCount}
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
  const text = useText();
  const choices = [...SIZES, null]
    .map((size) => gifts.find((gift) => gift.size === size && !gift.reveal))
    .filter((gift) => gift !== undefined);
  if (choices.length < 2) return null;

  return (
    <div className="sizes" role="group" aria-label={text.whichGift}>
      {choices.map((gift) => (
        <button
          key={gift.size ?? 'any'}
          aria-pressed={gift.size === current.size}
          onClick={() => onChoose(gift.id)}
        >
          {gift.size ? text.sizeChoice[gift.size] : text.anySize}
        </button>
      ))}
    </div>
  );
}
