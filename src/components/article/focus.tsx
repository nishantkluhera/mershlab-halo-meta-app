import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

type CalibrationFocusValue = {
  /** Hover wins over a pin, so inspection never needs a second click. */
  active: string | null;
  pinned: string | null;
  /** Regime held by the calibration lab; drives the frontier ring. */
  selected: string;
  hover: (key: string | null) => void;
  toggle: (key: string) => void;
  select: (key: string) => void;
  clear: () => void;
};

const CalibrationFocusContext = createContext<CalibrationFocusValue | null>(null);

/**
 * Shared regime focus for Figure 1, Figure 2 and the Table 1 rows, so a
 * checkpoint can be traced from the lab into the frontier and its exact ledger
 * row without moving either.
 */
export function CalibrationFocusProvider({
  children,
  initial = "base",
}: {
  children: ReactNode;
  initial?: string;
}) {
  const [pinned, setPinned] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState(initial);

  const hover = useCallback((key: string | null) => setHovered(key), []);
  const select = useCallback((key: string) => setSelected(key), []);
  const toggle = useCallback((key: string) => {
    setPinned((current) => (current === key ? null : key));
    setSelected(key);
  }, []);
  const clear = useCallback(() => setPinned(null), []);

  const value = useMemo(
    () => ({ active: hovered ?? pinned, pinned, selected, hover, toggle, select, clear }),
    [hovered, pinned, selected, hover, toggle, select, clear],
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
