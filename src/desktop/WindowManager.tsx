import { useState, useRef, useCallback } from "react";

export interface WindowState {
  id: string;
  title: string;
  ghostMark?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
  isActive: boolean;
}

const Z_START = 100;

export function useWindowManager(): {
  windows: WindowState[];
  openWindow: (
    id: string,
    title: string,
    opts?: Partial<Pick<WindowState, "ghostMark" | "width" | "height" | "x" | "y">>
  ) => void;
  closeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  minimizeWindow: (id: string) => void;
  maximizeWindow: (id: string) => void;
  restoreWindow: (id: string) => void;
  moveWindow: (id: string, x: number, y: number) => void;
  activeWindowId: string | null;
} {
  const [windows, setWindows] = useState<WindowState[]>([]);
  const zCounter = useRef(Z_START);

  const nextZ = useCallback(() => {
    zCounter.current += 1;
    return zCounter.current;
  }, []);

  const openWindow = useCallback(
    (
      id: string,
      title: string,
      opts?: Partial<Pick<WindowState, "ghostMark" | "width" | "height" | "x" | "y">>
    ) => {
      setWindows((prev) => {
        const existing = prev.find((w) => w.id === id);
        if (existing) {
          // Already open — focus it (restore if minimized)
          const z = zCounter.current + 1;
          zCounter.current = z;
          return prev.map((w) =>
            w.id === id
              ? { ...w, minimized: false, z, isActive: true }
              : { ...w, isActive: false }
          );
        }
        const z = zCounter.current + 1;
        zCounter.current = z;
        const maxW = typeof window !== "undefined" ? Math.max(360, window.innerWidth - 48) : 720;
        const maxH = typeof window !== "undefined" ? Math.max(320, window.innerHeight - 88) : 520;
        const w = Math.min(opts?.width ?? 720, maxW);
        const h = Math.min(opts?.height ?? 520, maxH);
        const defaultX = Math.min(110 + prev.length * 24, Math.max(16, (typeof window !== "undefined" ? window.innerWidth : 1280) - w - 16));
        const defaultY = Math.min(48 + prev.length * 24, Math.max(12, (typeof window !== "undefined" ? window.innerHeight : 800) - h - 52));
        const newWindow: WindowState = {
          id,
          title,
          ghostMark: opts?.ghostMark,
          x: opts?.x ?? defaultX,
          y: opts?.y ?? defaultY,
          width: w,
          height: h,
          z,
          minimized: false,
          maximized: false,
          isActive: true,
        };
        return [
          ...prev.map((w) => ({ ...w, isActive: false })),
          newWindow,
        ];
      });
    },
    []
  );

  const closeWindow = useCallback((id: string) => {
    setWindows((prev) => {
      const remaining = prev.filter((w) => w.id !== id);
      // If we closed the active window, make the top-most remaining one active
      const wasActive = prev.find((w) => w.id === id)?.isActive ?? false;
      if (wasActive && remaining.length > 0) {
        const topWindow = remaining.reduce((top, w) => (w.z > top.z ? w : top));
        return remaining.map((w) => ({ ...w, isActive: w.id === topWindow.id }));
      }
      return remaining;
    });
  }, []);

  const focusWindow = useCallback(
    (id: string) => {
      const z = nextZ();
      setWindows((prev) =>
        prev.map((w) =>
          w.id === id
            ? { ...w, z, isActive: true, minimized: false }
            : { ...w, isActive: false }
        )
      );
    },
    [nextZ]
  );

  const minimizeWindow = useCallback((id: string) => {
    setWindows((prev) => {
      const updated = prev.map((w) =>
        w.id === id ? { ...w, minimized: true, isActive: false } : w
      );
      // Activate the next top-most visible window
      const visible = updated.filter((w) => !w.minimized);
      if (visible.length > 0) {
        const top = visible.reduce((t, w) => (w.z > t.z ? w : t));
        return updated.map((w) => ({ ...w, isActive: w.id === top.id }));
      }
      return updated;
    });
  }, []);

  const maximizeWindow = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, maximized: true } : w))
    );
  }, []);

  const restoreWindow = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, maximized: false, minimized: false } : w))
    );
  }, []);

  const moveWindow = useCallback((id: string, x: number, y: number) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, x, y } : w))
    );
  }, []);

  const activeWindowId =
    windows.find((w) => w.isActive && !w.minimized)?.id ?? null;

  return {
    windows,
    openWindow,
    closeWindow,
    focusWindow,
    minimizeWindow,
    maximizeWindow,
    restoreWindow,
    moveWindow,
    activeWindowId,
  };
}
