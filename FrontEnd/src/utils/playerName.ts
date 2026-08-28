import type { Player } from '../types'

// Player.name only holds the first/given name (surname is a separate field), so
// anywhere a player's full display name is needed should go through this helper
// rather than reading `.name` directly.
export function fullName(player: Player | undefined): string {
  if (!player) return 'Unknown player'
  return [player.name, player.surname].filter(Boolean).join(' ')
}
