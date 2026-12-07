import { useEffect, useState } from 'react';
import { BUSINESS_CONFIG } from '../config/business';

interface BrandLogoProps {
  /** 'light' renders crisp luminous ivory logo over dark hero sky; 'dark' renders authentic charcoal logo on ivory/gold */
  tone?: 'light' | 'dark';
  /** Visual scale preset preserving exact original proportions of the official SENORUPA DIGITAL mark */
  size?: 'nav' | 'section' | 'monumental';
  className?: string;
}

interface ProcessedLogoCache {
  lightUrl: string;
  darkUrl: string;
  aspectRatio: number;
}

let logoCache: ProcessedLogoCache | null = null;
let logoPromise: Promise<ProcessedLogoCache | null> | null = null;

/**
 * Loads the official SENORUPA DIGITAL PNG once, preserves every pixel of its original
 * lettering and sun symbol, removes its opaque white background into true alpha transparency,
 * and tightly frames the artwork with subtle padding so it never clips or distorts.
 */
function loadTransparentOfficialLogo(): Promise<ProcessedLogoCache | null> {
  if (logoCache) return Promise.resolve(logoCache);
  if (logoPromise) return logoPromise;

  logoPromise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const workSize = 1024;
        const srcCanvas = document.createElement('canvas');
        srcCanvas.width = workSize;
        srcCanvas.height = workSize;
        const srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
        if (!srcCtx) {
          resolve(null);
          return;
        }

        srcCtx.drawImage(img, 0, 0, workSize, workSize);
        const imageData = srcCtx.getImageData(0, 0, workSize, workSize);
        const data = imageData.data;

        let minX = workSize;
        let minY = workSize;
        let maxX = 0;
        let maxY = 0;

        // First pass: detect exact non-white artwork bounds
        for (let y = 0; y < workSize; y++) {
          for (let x = 0; x < workSize; x++) {
            const idx = (y * workSize + x) * 4;
            const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
            const srcA = data[idx + 3];
            if (srcA > 20 && lum < 238) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        if (maxX <= minX || maxY <= minY) {
          resolve(null);
          return;
        }

        const pad = 16;
        const cropX = Math.max(0, minX - pad);
        const cropY = Math.max(0, minY - pad);
        const cropW = Math.min(workSize - cropX, maxX - minX + 1 + pad * 2);
        const cropH = Math.min(workSize - cropY, maxY - minY + 1 + pad * 2);

        const buildVariant = (rgb: [number, number, number]): string => {
          const outCanvas = document.createElement('canvas');
          outCanvas.width = cropW;
          outCanvas.height = cropH;
          const outCtx = outCanvas.getContext('2d');
          if (!outCtx) return BUSINESS_CONFIG.logoSrc;

          const outImg = outCtx.createImageData(cropW, cropH);
          const outData = outImg.data;

          for (let y = 0; y < cropH; y++) {
            for (let x = 0; x < cropW; x++) {
              const srcIdx = ((cropY + y) * workSize + (cropX + x)) * 4;
              const dstIdx = (y * cropW + x) * 4;

              const r = data[srcIdx];
              const g = data[srcIdx + 1];
              const b = data[srcIdx + 2];
              const srcA = data[srcIdx + 3] / 255;
              const lum = 0.299 * r + 0.587 * g + 0.114 * b;

              // Smooth anti-aliased alpha matte from white background (lum ~255) to charcoal ink (lum ~75)
              const inkStrength = Math.max(0, Math.min(1, (246 - lum) / 155));
              const alpha = Math.round(inkStrength * srcA * 255);

              outData[dstIdx] = rgb[0];
              outData[dstIdx + 1] = rgb[1];
              outData[dstIdx + 2] = rgb[2];
              outData[dstIdx + 3] = alpha;
            }
          }

          outCtx.putImageData(outImg, 0, 0);
          return outCanvas.toDataURL('image/png');
        };

        // Authentic charcoal ink (#2C2926) for ivory/gold and luminous ivory (#FDFBF7) for dark hero
        const darkUrl = buildVariant([44, 41, 38]);
        const lightUrl = buildVariant([253, 251, 247]);

        logoCache = {
          darkUrl,
          lightUrl,
          aspectRatio: cropW / cropH,
        };
        resolve(logoCache);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = BUSINESS_CONFIG.logoSrc;
  });

  return logoPromise;
}

export function BrandLogo({
  tone = 'dark',
  size = 'nav',
  className = '',
}: BrandLogoProps) {
  const [processed, setProcessed] = useState<ProcessedLogoCache | null>(logoCache);

  useEffect(() => {
    let active = true;
    if (!processed) {
      loadTransparentOfficialLogo().then((res) => {
        if (active && res) setProcessed(res);
      });
    }
    return () => {
      active = false;
    };
  }, [processed]);

  const widthClass =
    size === 'monumental'
      ? 'w-full max-w-[1040px]'
      : size === 'section'
        ? 'w-52 sm:w-64'
        : 'w-32 sm:w-36';

  if (processed) {
    return (
      <img
        src={tone === 'light' ? processed.lightUrl : processed.darkUrl}
        alt={BUSINESS_CONFIG.brandName}
        referrerPolicy="no-referrer"
        draggable={false}
        style={{ aspectRatio: `${processed.aspectRatio}` }}
        className={`block h-auto object-contain select-none pointer-events-none shrink-0 ${widthClass} ${className}`}
      />
    );
  }

  // Brief initial fallback before canvas matte completes (<30ms)
  return (
    <span
      className={`relative inline-flex items-center justify-center overflow-hidden select-none shrink-0 aspect-[2.45/1] ${widthClass} ${className}`}
    >
      <img
        src={BUSINESS_CONFIG.logoSrc}
        alt={BUSINESS_CONFIG.brandName}
        referrerPolicy="no-referrer"
        draggable={false}
        className={`w-[134%] max-w-none aspect-square object-contain pointer-events-none ${
          tone === 'light' ? 'opacity-0' : 'mix-blend-multiply opacity-95'
        }`}
      />
    </span>
  );
}
