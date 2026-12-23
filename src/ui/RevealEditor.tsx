import { type ChangeEvent, useState } from 'react';
import { SIZES } from '../domain/gifts';
import { WASHING_MACHINE } from '../domain/presets';
import type { GiftSize, Player } from '../domain/types';
import type { Dispatch } from '../storage/useGame';
import { shrinkPhoto } from './shrinkPhoto';

interface Props {
  player: Player;
  dispatch: Dispatch;
}

/** Prepares gifts that open on the screen. Titles stay hidden until someone asks to see them. */
export function RevealEditor({ player, dispatch }: Props) {
  const playerId = player.id;
  const surprises = player.waiting.filter((gift) => gift.reveal);
  const [peeking, setPeeking] = useState(false);
  const [title, setTitle] = useState('');
  const [photo, setPhoto] = useState<string>();
  const [size, setSize] = useState<GiftSize>('big');

  const choosePhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) setPhoto(await shrinkPhoto(file));
  };
  const addCustom = () => {
    const reveal = { kind: 'custom' as const, title: title.trim(), photo };
    dispatch({ type: 'add-reveal', playerId, size, reveal });
    setTitle('');
    setPhoto(undefined);
  };

  return (
    <details>
      <summary>
        Surprise reveal <small>{surprises.length ? `${surprises.length} ready` : 'optional'}</small>
      </summary>
      {surprises.map((gift) => (
        <div className="surprise" key={gift.id}>
          <span>{peeking ? gift.reveal!.title : 'Hidden surprise'}</span>
          <button onClick={() => setPeeking(!peeking)}>{peeking ? 'Hide' : 'Peek'}</button>
          <button onClick={() => dispatch({ type: 'remove-reveal', playerId, giftId: gift.id })}>
            Remove
          </button>
        </div>
      ))}
      <p className="hint">The wheel shows a closed gift. Tap it and it opens on the screen.</p>
      <label className="field">
        This surprise is a
        <select
          id={`size-${playerId}`}
          value={size}
          onChange={(event) => setSize(event.target.value as GiftSize)}
        >
          {SIZES.map((option) => (
            <option key={option} value={option}>
              {option} gift
            </option>
          ))}
        </select>
      </label>
      <button
        className="wide"
        onClick={() => dispatch({ type: 'add-reveal', playerId, size, reveal: WASHING_MACHINE })}
      >
        Add Samsung washing machine
      </button>
      <label className="field">
        Or your own surprise
        <input
          id={`title-${playerId}`}
          value={title}
          maxLength={60}
          placeholder="What is inside?"
          onChange={(event) => setTitle(event.target.value)}
        />
      </label>
      <div className="row">
        <label className="file">
          {photo ? 'Photo added' : 'Add a photo'}
          <input type="file" accept="image/*" onChange={choosePhoto} />
        </label>
        <button disabled={!title.trim()} onClick={addCustom}>
          Add surprise
        </button>
      </div>
    </details>
  );
}
