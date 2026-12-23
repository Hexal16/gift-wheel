import type { CSSProperties } from 'react';
import { countOf, MAX_GIFTS, SIZES } from '../domain/gifts';
import { COLOR_ORDER } from '../domain/presets';
import type { GiftSize, Player } from '../domain/types';
import { PALETTE } from '../scene/palette';
import type { Dispatch } from '../storage/useGame';
import { ConfirmButton } from './ConfirmButton';
import { RevealEditor } from './RevealEditor';
import { Stepper } from './Stepper';

const SIZE_LABEL: Record<GiftSize, string> = {
  small: 'Small',
  medium: 'Medium',
  big: 'THE big gift',
};

interface Props {
  player: Player;
  canRemove: boolean;
  dispatch: Dispatch;
}

export function PlayerEditor({ player, canRemove, dispatch }: Props) {
  const playerId = player.id;
  const unsized = countOf(player, null);
  const colors = { '--base': PALETTE[player.color].base } as CSSProperties;

  return (
    <section className="player" id={`player-${playerId}`} style={colors}>
      <input
        id={`name-${playerId}`}
        className="name"
        aria-label="Name"
        maxLength={18}
        value={player.name}
        onChange={(event) => dispatch({ type: 'edit-player', playerId, name: event.target.value })}
      />
      <div className="colors" role="group" aria-label="Colour">
        {COLOR_ORDER.map((color) => (
          <button
            key={color}
            aria-label={color}
            aria-pressed={color === player.color}
            style={{ background: PALETTE[color].base }}
            onClick={() => dispatch({ type: 'edit-player', playerId, color })}
          />
        ))}
      </div>

      <Stepper
        label="Gifts left"
        value={player.waiting.length}
        max={MAX_GIFTS}
        onChange={(total) => dispatch({ type: 'set-total', playerId, total })}
      />
      <details>
        <summary>
          Sizes <small>optional</small>
        </summary>
        {SIZES.map((size) => (
          <Stepper
            key={size}
            label={SIZE_LABEL[size]}
            value={countOf(player, size)}
            max={MAX_GIFTS}
            onChange={(count) => dispatch({ type: 'set-size-count', playerId, size, count })}
          />
        ))}
        <p className="hint">
          {unsized > 0 && `${unsized} without a size. `}
          The last gift without a size becomes the big one.
        </p>
      </details>
      <RevealEditor player={player} dispatch={dispatch} />
      {canRemove && (
        <ConfirmButton
          label="Remove this person"
          question={`Remove ${player.name} and all their gifts?`}
          onConfirm={() => dispatch({ type: 'remove-player', playerId })}
        />
      )}
    </section>
  );
}
