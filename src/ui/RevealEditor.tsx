import { useState } from 'react';
import { sizesForReveal } from '../domain/gifts';
import { WASHING_MACHINE } from '../domain/presets';
import type { GiftSize, Player, Reveal } from '../domain/types';
import { useText } from '../i18n/language';
import { revealTitle } from '../i18n/revealTitle';
import type { Dispatch } from '../storage/useGame';
import { PhotoInput } from './PhotoInput';

const hasPicture = (reveal: Reveal) => reveal.kind === 'washing-machine' || !!reveal.photo;

interface Props {
  player: Player;
  dispatch: Dispatch;
}

/** Prepares gifts that open on the screen. Titles stay hidden until someone asks to see them. */
export function RevealEditor({ player, dispatch }: Props) {
  const text = useText();
  const playerId = player.id;
  const surprises = player.waiting.filter((gift) => gift.reveal);
  const [peeking, setPeeking] = useState(false);
  const [title, setTitle] = useState('');
  const [photo, setPhoto] = useState<string>();
  const [wantedSize, setWantedSize] = useState<GiftSize>('big');
  const sizes = sizesForReveal(player.waiting);
  const size = sizes.includes(wantedSize) ? wantedSize : sizes[0];

  const addCustom = () => {
    const reveal = { kind: 'custom' as const, title: title.trim(), photo };
    dispatch({ type: 'add-reveal', playerId, size, reveal });
    setTitle('');
    setPhoto(undefined);
  };

  return (
    <details>
      <summary>
        {text.surprises}{' '}
        <small>{surprises.length ? text.surprisesReady(surprises.length) : text.optional}</small>
      </summary>
      {surprises.map((gift) => (
        <div className="surprise" key={gift.id}>
          <span>
            {peeking ? revealTitle(gift.reveal!, text) : text.hiddenSurprise}{' '}
            {gift.size && <small>{text.sized[gift.size]}</small>}
          </span>
          <button onClick={() => setPeeking(!peeking)}>{peeking ? text.hide : text.peek}</button>
          <PhotoInput
            label={hasPicture(gift.reveal!) ? text.changePhoto : text.addPhoto}
            onChoose={(chosen) =>
              dispatch({ type: 'set-reveal-photo', playerId, giftId: gift.id, photo: chosen })
            }
          />
          <button onClick={() => dispatch({ type: 'remove-reveal', playerId, giftId: gift.id })}>
            {text.removeSurprise}
          </button>
        </div>
      ))}
      <p className="hint">{text.revealHint}</p>
      <p className="note">
        {sizes.length > 0 ? text.countStays(player.waiting.length) : text.noGiftForSurprise}
      </p>
      {sizes.length > 0 && (
        <>
          <label className="field">
            {text.surpriseSize}
            <select
              id={`size-${playerId}`}
              value={size}
              onChange={(event) => setWantedSize(event.target.value as GiftSize)}
            >
              {sizes.map((option) => (
                <option key={option} value={option}>
                  {text.sized[option]}
                </option>
              ))}
            </select>
          </label>
          <button
            className="wide"
            onClick={() =>
              dispatch({ type: 'add-reveal', playerId, size, reveal: WASHING_MACHINE })
            }
          >
            {text.addWashingMachine}
          </button>
          <label className="field">
            {text.ownSurprise}
            <input
              id={`title-${playerId}`}
              value={title}
              maxLength={60}
              placeholder={text.whatIsInside}
              onChange={(event) => setTitle(event.target.value)}
            />
          </label>
          <div className="row">
            <PhotoInput label={photo ? text.photoAdded : text.addPhoto} onChoose={setPhoto} />
            <button disabled={!title.trim()} onClick={addCustom}>
              {text.addSurprise}
            </button>
          </div>
        </>
      )}
    </details>
  );
}
