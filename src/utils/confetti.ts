export function fireConfetti() {
  if (typeof window === 'undefined') return;
  const confetti = (window as unknown as { confetti?: (opts: Record<string, unknown>) => void })
    .confetti;
  if (typeof confetti !== 'function') return;

  try {
    confetti({
      particleCount: 70,
      spread: 68,
      origin: { y: 0.62 },
    });
  } catch {
    // ignore
  }
}
