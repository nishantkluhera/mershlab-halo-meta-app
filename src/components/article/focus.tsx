import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

type CalibrationFocusValue = {
  /** Hover wins over a pin, so inspection never needs a second click. */
  active: string | null;
  pinned: string | null;
  hover: (key: string | null) => void;
  toggle: (key: string) => void;
  clear: () => void;
};

const CalibrationFocusContext = createContext<CalibrationFocusValue | null>(null);

/**
 * Shared regime focus for Figure 1 and the Table 1 rows, so a checkpoint can be
 * traced from the frontier into its exact ledger row without moving either.
 */
export function CalibrationFocusProvider({ children }: { children: ReactNode }) {
  const [pinned, setPinned] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  const hover = useCallback((key: string | null) => setHovered(key), []);
  const toggle = useCallback((key: string) => {
    setPinned((current) => (current === key ? null : key));
  }, []);
  const clear = useCallback(() => setPinned(null), []);

  const value = useMemo(
    () => ({ active: hovered ?? pinned, pinned, hover, toggle, clear }),
    [hovered, pinned, hover, toggle, clear],
  );

  return (
    <CalibrationFocusContext.Provider value={value}>{children}</CalibrationFocusContext.Provider>
  );
}

export function useCalibrationFocus(): CalibrationFocusValue {
  const value = useContext(CalibrationFocusContext);
  if (!value) {
    throw new Error("useCalibrationFocus must be rendered inside CalibrationFocusProvider");
  }
  return value;
}
