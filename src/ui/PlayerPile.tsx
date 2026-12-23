import type { Player } from '../domain/types';

interface Props {
  player: Player;
  openedCount: number;
  chance: number;
  disabled: boolean;
  onEdit: () => void;
}

/** The label under a pile. The boxes themselves are drawn in 3D over the empty area. */
export function PlayerPile({ player, openedCount, chance, disabled, onEdit }: Props) {
  const left = player.waiting.length;
  return (
    <button
      className="pile"
      disabled={disabled}
      onClick={onEdit}
      aria-label={`Edit ${player.name}`}
    >
      <span className="pile-space" data-pile={player.id} />
      <strong>{player.name}</strong>
      <span className="pile-left">{left === 0 ? 'All opened' : `${left} left`}</span>
      <span className="pile-more">
        {left > 0 && `${Math.round(chance * 100)}% chance`}
        {left === 0 && `${openedCount} gifts`}
      </span>
    </button>
  );
}
