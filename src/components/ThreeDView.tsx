import { ChevronLeft, ChevronRight, Rotate3D } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import floorsFrontSvg from '../../floors/floors-front.svg?raw';
import type { Floor, MallUnit, UnitStatus } from '../types';
import { statusClasses } from './ViewerPrimitives';

interface Props {
  floors: Floor[];
  units: MallUnit[];
  selectedFloor: string;
  selectedUnit: MallUnit | null;
  onFloorChange: (floorId: string) => void;
  onSelectUnit: (unit: MallUnit) => void;
  onOpenUnit: (unit: MallUnit) => void;
}

type ViewAngle = 'front' | 'back';

interface OverlayFloor {
  id: string;
  path: string;
}

interface PopupState {
  floorId: string;
  x: number;
  y: number;
}

interface AnimationState {
  startFrame: number;
  targetFrame: number;
  startedAt: number;
}

interface FrameLayout {
  left: number;
  top: number;
  width: number;
  height: number;
}

const frameModules = import.meta.glob('../../frames/new/compressO-frame_*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const frames = Object.entries(frameModules)
  .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
  .map(([, src]) => src);

const frontStopIndex = 0;
const backStopIndex = Math.max(0, frames.length - 1);
const animationDurationMs = 780;

const floorPathIds = ['ground', 'first', 'second', 'third'];
const floorPaths = Array.from(floorsFrontSvg.matchAll(/<path[^>]*\sd="([^"]+)"/g)).map(
  (match) => match[1],
);

const frontOverlayFloors: OverlayFloor[] = floorPaths.slice(0, 4).map((path, index) => ({
  id: floorPathIds[index],
  path,
}));

const formatPrice = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
});

function summarizeFloor(units: MallUnit[], floorId: string) {
  const floorUnits = units.filter((unit) => unit.floorId === floorId);
  const available = floorUnits.filter((unit) => unit.status === 'available').length;
  const reserved = floorUnits.filter((unit) => unit.status === 'reserved').length;
  const sold = floorUnits.filter((unit) => unit.status === 'sold').length;
  const area = floorUnits.reduce((sum, unit) => sum + unit.area, 0);
  const status: UnitStatus = available > 0 ? 'available' : reserved > 0 ? 'reserved' : 'sold';

  return {
    total: floorUnits.length,
    available,
    reserved,
    sold,
    area,
    status,
  };
}

function getFrameLayout(
  containerWidth: number,
  containerHeight: number,
  imageWidth: number,
  imageHeight: number,
): FrameLayout {
  const scale = Math.max(containerWidth / imageWidth, containerHeight / imageHeight);
  const width = imageWidth * scale;
  const height = imageHeight * scale;

  return {
    left: (containerWidth - width) / 2,
    top: (containerHeight - height) / 2,
    width,
    height,
  };
}

export default function ThreeDView({
  floors,
  units,
  selectedFloor,
  onFloorChange,
}: Props) {
  const [frameIndex, setFrameIndex] = useState(frontStopIndex);
  const [activeView, setActiveView] = useState<ViewAngle>('front');
  const [isAnimating, setIsAnimating] = useState(false);
  const [framesReady, setFramesReady] = useState(false);
  const [frameLayout, setFrameLayout] = useState<FrameLayout | null>(null);
  const [showColoredFloors, setShowColoredFloors] = useState(true);
  const [hoveredFloorId, setHoveredFloorId] = useState<string | null>(null);
  const [popup, setPopup] = useState<PopupState | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const animationStateRef = useRef<AnimationState | null>(null);
  const viewerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameImagesRef = useRef<HTMLImageElement[]>([]);
  const lastDrawnFrameRef = useRef<number>(frontStopIndex);

  const floorIndex = useMemo(
    () => new Map(floors.map((floor) => [floor.id, floor])),
    [floors],
  );
  const floorSummaries = useMemo(
    () => new Map(floors.map((floor) => [floor.id, summarizeFloor(units, floor.id)])),
    [floors, units],
  );

  const canInteractWithFloors =
    activeView === 'front' && frameIndex === frontStopIndex && !isAnimating && frontOverlayFloors.length > 0;

  const drawFrame = (index: number) => {
    const canvas = canvasRef.current;
    const viewer = viewerRef.current;
    const image = frameImagesRef.current[index];
    if (!canvas || !viewer || !image || !image.complete || image.naturalWidth === 0 || image.naturalHeight === 0) {
      return false;
    }

    const rect = viewer.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return false;

    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const targetWidth = Math.round(rect.width * dpr);
    const targetHeight = Math.round(rect.height * dpr);

    if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
      canvas.width = targetWidth;
      canvas.height = targetHeight;
    }

    const context = canvas.getContext('2d');
    if (!context) return false;

    const layout = getFrameLayout(rect.width, rect.height, image.naturalWidth, image.naturalHeight);

    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';

    context.clearRect(0, 0, rect.width, rect.height);
    context.drawImage(image, layout.left, layout.top, layout.width, layout.height);
    setFrameLayout((current) => {
      if (
        current &&
        current.left === layout.left &&
        current.top === layout.top &&
        current.width === layout.width &&
        current.height === layout.height
      ) {
        return current;
      }
      return layout;
    });
    lastDrawnFrameRef.current = index;
    return true;
  };

  useEffect(() => {
    return () => {
      if (animationFrameRef.current !== null) window.cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const preloadFrames = async () => {
      const waitForImageLoad = (image: HTMLImageElement) => {
        if (image.complete) return Promise.resolve();
        return new Promise<void>((resolve, reject) => {
          image.onload = () => resolve();
          image.onerror = () => reject(new Error('Frame failed to load'));
        });
      };

      const images: HTMLImageElement[] = frames.map((src) => {
        const image = new Image();
        image.decoding = 'async';
        image.src = src;
        return image;
      });

      frameImagesRef.current = images;

      await Promise.all(
        images.map(async (image: HTMLImageElement) => {
          try {
            await image.decode();
          } catch {
            await waitForImageLoad(image).catch(() => undefined);
          }
        }),
      );

      if (cancelled) return;
      setFramesReady(true);
      window.requestAnimationFrame(() => {
        drawFrame(frontStopIndex);
      });
    };

    preloadFrames();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!framesReady) return;
    drawFrame(frameIndex);
  }, [frameIndex, framesReady]);

  useEffect(() => {
    if (!framesReady) return;

    const redraw = () => {
      drawFrame(lastDrawnFrameRef.current);
    };

    window.addEventListener('resize', redraw);
    return () => {
      window.removeEventListener('resize', redraw);
    };
  }, [framesReady]);

  useEffect(() => {
    if (framesReady) return;

    frames.forEach((src) => {
      const image = new Image();
      image.src = src;
      if ('decode' in image) {
        image.decode().catch(() => undefined);
      }
    });
  }, [framesReady]);

  const animateToFrame = (targetIndex: number) => {
    if (isAnimating || targetIndex === frameIndex || frames.length === 0) return;

    if (animationFrameRef.current !== null) window.cancelAnimationFrame(animationFrameRef.current);
    const startFrame = frameIndex;

    setIsAnimating(true);
    setHoveredFloorId(null);
    setPopup(null);
    animationStateRef.current = {
      startFrame,
      targetFrame: targetIndex,
      startedAt: performance.now(),
    };

    const tick = (now: number) => {
      const animationState = animationStateRef.current;
      if (!animationState) return;

      const elapsed = now - animationState.startedAt;
      const progress = Math.min(elapsed / animationDurationMs, 1);
      const easedProgress = 0.5 - Math.cos(progress * Math.PI) / 2;
      const nextFrame = Math.round(
        animationState.startFrame +
          (animationState.targetFrame - animationState.startFrame) * easedProgress,
      );

      setFrameIndex((current) => (current === nextFrame ? current : nextFrame));

      if (progress >= 1) {
        setFrameIndex(animationState.targetFrame);
        setActiveView(animationState.targetFrame === frontStopIndex ? 'front' : 'back');
        setIsAnimating(false);
        animationStateRef.current = null;
        animationFrameRef.current = null;
        return;
      }

      animationFrameRef.current = window.requestAnimationFrame(tick);
    };

    animationFrameRef.current = window.requestAnimationFrame(tick);
  };

  const updatePopup = (event: React.MouseEvent<SVGPathElement>, floorId: string) => {
    const rect = viewerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPopup({
      floorId,
      x: event.clientX - rect.left + 18,
      y: event.clientY - rect.top + 18,
    });
  };

  return (
    <main className='min-h-screen overflow-hidden bg-[#f7f7f7] px-20 pb-10 pt-24 max-md:px-5'>
      <div className='mb-6 flex flex-wrap items-end justify-between gap-5'>
        <div>
          <p className='flex items-center gap-2 text-sm font-medium text-neutral-500'>
            <Rotate3D size={18} /> 360 exterior preview
          </p>
          <h1 className='mt-1 text-3xl font-semibold text-neutral-950'>Once Mall interactive facade</h1>
        </div>
        <div className='rounded-md border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-neutral-600 shadow-sm'>
          {activeView === 'front' ? 'Front view' : 'Back view'}
        </div>
      </div>

      <section
        ref={viewerRef}
        className='relative min-h-[calc(100vh-12rem)] overflow-hidden rounded-lg border border-gray-200 bg-black shadow-sm'
      >
        {frames.length > 0 ? (
          <canvas
            ref={canvasRef}
            aria-label={`Once Mall ${activeView} exterior frame`}
            className='block h-full min-h-[calc(100vh-12rem)] w-full'
          />
        ) : (
          <div className='grid min-h-[calc(100vh-12rem)] place-items-center bg-white text-neutral-500'>
            No frames found in the WebP sequence folder.
          </div>
        )}

        {!framesReady && frames.length > 0 && (
          <div className='pointer-events-none absolute inset-0 grid place-items-center bg-black/30 text-sm font-semibold text-white'>
            Loading views...
          </div>
        )}

        <svg
          viewBox='0 0 1920 1080'
          className={`${canInteractWithFloors ? 'pointer-events-auto' : 'pointer-events-none opacity-0'} absolute`}
          aria-label='Front facade floor selector'
          style={
            frameLayout
              ? {
                  left: `${frameLayout.left}px`,
                  top: `${frameLayout.top}px`,
                  width: `${frameLayout.width}px`,
                  height: `${frameLayout.height}px`,
                }
              : undefined
          }
          onMouseLeave={() => {
            setHoveredFloorId(null);
            setPopup(null);
          }}
        >
          {frontOverlayFloors.map((floorShape) => {
            const summary = floorSummaries.get(floorShape.id);
            const floor = floorIndex.get(floorShape.id);
            const hovered = hoveredFloorId === floorShape.id;
            const fill = statusClasses[summary?.status ?? 'available'].fill;
            const baseOpacity = showColoredFloors ? 0.28 : 0.01;

            return (
              <path
                key={floorShape.id}
                d={floorShape.path}
                role='button'
                tabIndex={canInteractWithFloors ? 0 : -1}
                aria-label={`Select ${floor?.name ?? floorShape.id}`}
                fill={fill}
                fillOpacity={hovered ? 0.42 : baseOpacity}
                stroke={hovered || selectedFloor === floorShape.id ? '#111111' : 'transparent'}
                strokeWidth={hovered ? 3 : 1.5}
                className='cursor-pointer transition-[fill-opacity,stroke-width] duration-150 outline-none'
                onMouseEnter={(event) => {
                  setHoveredFloorId(floorShape.id);
                  updatePopup(event, floorShape.id);
                }}
                onMouseMove={(event) => updatePopup(event, floorShape.id)}
                onMouseLeave={() => {
                  setHoveredFloorId((current) => (current === floorShape.id ? null : current));
                  setPopup((current) => (current?.floorId === floorShape.id ? null : current));
                }}
                onFocus={() => setHoveredFloorId(floorShape.id)}
                onBlur={() => {
                  setHoveredFloorId(null);
                  setPopup(null);
                }}
                onClick={() => onFloorChange(floorShape.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onFloorChange(floorShape.id);
                  }
                }}
              />
            );
          })}
        </svg>

        {popup && canInteractWithFloors && (
          <FloorPopup
            floor={floorIndex.get(popup.floorId)}
            summary={floorSummaries.get(popup.floorId)}
            x={popup.x}
            y={popup.y}
          />
        )}

        <div className='absolute bottom-6 left-1/2 z-20 -translate-x-1/2 rounded-[18px] border border-white/70 bg-white/92 p-2 shadow-xl backdrop-blur-sm'>
          <div className='flex items-center gap-2'>
            <button
              type='button'
              onClick={() => animateToFrame(frontStopIndex)}
              disabled={isAnimating || frameIndex === frontStopIndex}
              className='grid h-11 w-11 place-items-center rounded-[14px] bg-white text-neutral-900 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-45'
              aria-label='Move to front view'
            >
              <ChevronLeft size={22} />
            </button>
            <button
              type='button'
              onClick={() => animateToFrame(backStopIndex)}
              disabled={isAnimating || frameIndex === backStopIndex}
              className='grid h-11 w-11 place-items-center rounded-[14px] bg-white text-neutral-900 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-45'
              aria-label='Move to back view'
            >
              <ChevronRight size={22} />
            </button>
          </div>
        </div>

        <button
          type='button'
          onClick={() => setShowColoredFloors((current) => !current)}
          className='absolute bottom-6 right-6 z-20 flex h-12 items-center gap-3 rounded-[18px] border border-white/70 bg-white/92 px-3 shadow-xl backdrop-blur-sm transition-colors hover:bg-white'
          aria-pressed={showColoredFloors}
          aria-label={showColoredFloors ? 'Hide colored floors' : 'Show colored floors'}
        >
          <span
            className={`relative block h-6 w-11 rounded-full transition-colors ${
              showColoredFloors ? 'bg-[#ddf5d7]' : 'bg-neutral-200'
            }`}
          >
            <span
              className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                showColoredFloors ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </span>
          <span className='flex items-center gap-1.5'>
            <span className='h-3.5 w-3.5 rounded-[4px] bg-[#54df39]' />
            <span className='h-3.5 w-3.5 rounded-[4px] bg-[#e6f500]' />
            <span className='h-3.5 w-3.5 rounded-[4px] bg-[#ff4b12]' />
          </span>
        </button>

        {isAnimating && (
          <div className='pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 rounded-md bg-black/70 px-4 py-2 text-sm font-semibold text-white shadow-lg'>
            Moving camera...
          </div>
        )}

        {!isAnimating && activeView === 'back' && (
          <div className='pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 rounded-md bg-black/70 px-4 py-2 text-sm font-semibold text-white shadow-lg'>
            Back view
          </div>
        )}
      </section>
    </main>
  );
}

function FloorPopup({
  floor,
  summary,
  x,
  y,
}: {
  floor?: Floor;
  summary?: ReturnType<typeof summarizeFloor>;
  x: number;
  y: number;
}) {
  if (!floor || !summary) return null;

  return (
    <div
      className='pointer-events-none absolute z-20 w-64 rounded-lg border border-gray-200 bg-white p-4 text-sm text-neutral-800 shadow-2xl'
      style={{
        left: Math.min(x, window.innerWidth - 320),
        top: y,
      }}
    >
      <div className='flex items-start justify-between gap-3'>
        <div>
          <p className='text-xs font-semibold uppercase tracking-wide text-neutral-500'>Floor</p>
          <h2 className='mt-1 text-lg font-bold text-neutral-950'>{floor.name}</h2>
        </div>
        <span className={`rounded px-2 py-1 text-xs font-semibold ${statusClasses[summary.status].soft}`}>
          {summary.status}
        </span>
      </div>
      <div className='mt-4 grid grid-cols-3 gap-2 text-center text-xs'>
        <Stat label='Available' value={summary.available} />
        <Stat label='Reserved' value={summary.reserved} />
        <Stat label='Sold' value={summary.sold} />
      </div>
      <div className='mt-4 flex items-center justify-between border-t border-gray-100 pt-3'>
        <span className='text-neutral-500'>{summary.total} units</span>
        <strong>{formatPrice.format(summary.area)} m²</strong>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className='rounded-md bg-neutral-100 px-2 py-2'>
      <p className='font-bold text-neutral-950'>{value}</p>
      <p className='mt-1 text-[10px] uppercase tracking-wide text-neutral-500'>{label}</p>
    </div>
  );
}
