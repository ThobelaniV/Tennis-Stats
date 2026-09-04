const OPPONENT_STICKERS_KEY = 'tennis-matchpoint-opponent-stickers'

export const OPPONENT_STICKERS = ['🦁', '🐯', '🐼', '🐨', '🐺'] as const

type StickerMap = Record<string, string>

function readStickerMap(): StickerMap {
  try {
    return JSON.parse(localStorage.getItem(OPPONENT_STICKERS_KEY) ?? '{}') as StickerMap
  } catch {
    return {}
  }
}

export function saveOpponentSticker(matchId: number | string, sticker: string) {
  const stickers = readStickerMap()
  stickers[String(matchId)] = sticker
  localStorage.setItem(OPPONENT_STICKERS_KEY, JSON.stringify(stickers))
}

export function getOpponentSticker(matchId: number | string) {
  return readStickerMap()[String(matchId)] ?? OPPONENT_STICKERS[0]
}
