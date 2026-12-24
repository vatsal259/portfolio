import { useCallback, useEffect, useRef, useState } from 'react';

const TAP_WINDOW_MS = 1000;
const TAPS_TO_TRIGGER = 3;

export function useTripleTap(onTrigger) {
  const tapRef = useRef({ count: 0, lastTime: 0 });
  const resetTimerRef = useRef(null);
  const [tapCount, setTapCount] = useState(0);
  const onTriggerRef = useRef(onTrigger);
  onTriggerRef.current = onTrigger;

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleTap = useCallback(() => {
    const now = Date.now();
    if (resetTimerRef.current) {
      window.clearTimeout(resetTimerRef.current);
    }

    if (now - tapRef.current.lastTime > TAP_WINDOW_MS) {
      tapRef.current.count = 1;
    } else {
      tapRef.current.count += 1;
    }
    tapRef.current.lastTime = now;

    if (tapRef.current.count >= TAPS_TO_TRIGGER) {
      tapRef.current = { count: 0, lastTime: 0 };
      setTapCount(0);
      onTriggerRef.current();
      return;
    }

    setTapCount(tapRef.current.count);
    resetTimerRef.current = window.setTimeout(() => {
      tapRef.current = { count: 0, lastTime: 0 };
      setTapCount(0);
    }, TAP_WINDOW_MS);
  }, []);

  return { handleTap, tapCount };
}
