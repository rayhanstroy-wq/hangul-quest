/** Hearts: how many wrong answers a player can make in one level before stopping. */
export const MAX_HEARTS = 3;

export function loseHeart(hearts: number): number {
  return Math.max(0, hearts - 1);
}
