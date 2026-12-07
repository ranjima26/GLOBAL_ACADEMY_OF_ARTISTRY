"use client";

import { useEffect, useState } from "react";
import { PRELOADER_CONFIG } from "@/components/preloader/preloader.config";

interface AssetPreloaderState {
  progress: number;
  isReady: boolean;
  logoDecoded: boolean;
}

function preloadImage(src: string, decodeImage = false): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    const finish = () => resolve();

    img.onload = () => {
      if (decodeImage && typeof img.decode === "function") {
        img.decode().then(finish).catch(finish);
      } else {
        finish();
      }
    };
    img.onerror = finish;
    img.src = src;

    if (img.complete) {
      if (decodeImage && typeof img.decode === "function") {
        img.decode().then(finish).catch(finish);
      } else {
        finish();
      }
    }
  });
}

export function useAssetPreloader(enabled: boolean): AssetPreloaderState {
  const [state, setState] = useState<AssetPreloaderState>({
    progress: enabled ? 0 : 1,
    isReady: !enabled,
    logoDecoded: !enabled,
  });

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;
    const assets = PRELOADER_CONFIG.criticalAssets;
    const totalTasks = assets.length + 1; // +1 for document.fonts.ready
    let completed = 0;
    let logoDecoded = false;

    const bump = (isLogo = false) => {
      if (cancelled) return;
      completed += 1;
      if (isLogo) logoDecoded = true;
      const ratio = Math.min(1, completed / totalTasks);
      setState({
        progress: ratio,
        isReady: completed >= totalTasks,
        logoDecoded,
      });
    };

    assets.forEach((src) => {
      const isLogo = src === PRELOADER_CONFIG.logoSrc;
      preloadImage(src, isLogo).then(() => bump(isLogo));
    });

    const fontsPromise =
      typeof document !== "undefined" && document.fonts?.ready
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve();
    fontsPromise.then(() => bump(false));

    const fallbackTimer = window.setTimeout(() => {
      if (cancelled) return;
      setState({
        progress: 1,
        isReady: true,
        logoDecoded: true,
      });
    }, PRELOADER_CONFIG.assetTimeoutMs);

    return () => {
      cancelled = true;
      window.clearTimeout(fallbackTimer);
    };
  }, [enabled]);

  return state;
}
