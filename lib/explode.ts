/** explode(): 0 assembled → 1 fully apart → 0 again at the end of the section */
export function explodeAmount(p: number) {
  if (p < 0.12) return 0;
  if (p < 0.4) return (p - 0.12) / 0.28;
  if (p < 0.78) return 1;
  if (p < 0.95) return 1 - (p - 0.78) / 0.17;
  return 0;
}

