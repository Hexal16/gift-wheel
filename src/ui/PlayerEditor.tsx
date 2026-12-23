import type { CSSProperties } from 'react';
import { countOf, MAX_GIFTS, SIZES } from '../domain/gifts';
import { COLOR_ORDER } from '../domain/presets';
import type { Player } from '../domain/types';
import { useText } from '../i18n/language';
import { PALETTE } from '../scene/palette';
import type { Dispatch } from '../storage/useGame';
import { ConfirmButton } from './ConfirmButton';
import { RevealEditor } from './RevealEditor';
import { Stepper } from './Stepper';

interface Props {
  player: Player;
  canRemove: boolean;
  dispatch: Dispatch;
}

export function PlayerEditor({ player, canRemove, dispatch }: Props) {
  const text = useText();
  const playerId = player.id;
  const unsized = countOf(player, null);
  const colors = { '--base': PALETTE[player.color].base } as CSSProperties;

  return (
    <section className="player" id={`player-${playerId}`} style={colors}>
      <input
        id={`name-${playerId}`}
        className="name"
        aria-label={text.name}
        maxLength={18}
        value={player.name}
        onChange={(event) => dispatch({ type: 'edit-player', playerId, name: event.target.value })}
        onBlur={() => {
          if (!player.name.trim()) dispatch({ type: 'edit-player', playerId, name: text.someone });
        }}
      />
      <div className="colors" role="group" aria-label={text.color}>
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
        label={text.giftsLeft}
        value={player.waiting.length}
        max={MAX_GIFTS}
        onChange={(total) => dispatch({ type: 'set-total', playerId, total })}
      />
      <details>
        <summary>
          {text.sizes} <small>{text.optional}</small>
        </summary>
        {SIZES.map((size) => (
          <Stepper
            key={size}
            label={text.sizeLabel[size]}
            value={countOf(player, size)}
            max={MAX_GIFTS}
            onChange={(count) => dispatch({ type: 'set-size-count', playerId, size, count })}
          />
        ))}
        <p className="hint">
          {unsized > 0 && `${text.withoutSize(unsized)} `}
          {text.lastIsBig}
        </p>
      </details>
      <RevealEditor player={player} dispatch={dispatch} />
      {canRemove && (
        <ConfirmButton
          label={text.removePerson}
          question={text.removeQuestion(player.name)}
          onConfirm={() => dispatch({ type: 'remove-player', playerId })}
        />
      )}
    </section>
  );
}
