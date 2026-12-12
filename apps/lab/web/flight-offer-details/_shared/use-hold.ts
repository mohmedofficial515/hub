import { useEffect, useMemo, useState } from 'react';

/**
 * Price hold: counts down from `seconds` to the moment the supplier stops guaranteeing the price. Returns the
 * absolute time it ends (shown as a clock time) and the seconds left. Lab only: `frozen` pins it for screenshots.
 */
export function useHold(seconds: number, frozen = false) {
  const endsAt = useMemo(() => Date.now() + seconds * 1000, [seconds]);
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    if (frozen) return;
    const id = window.setInterval(() => setLeft(Math.max(0, Math.round((endsAt - Date.now()) / 1000))), 1000);
    return () => window.clearInterval(id);
  }, [endsAt, frozen]);
  return { endsAt, left };
}
