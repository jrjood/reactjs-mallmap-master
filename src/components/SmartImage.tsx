import React, { useState } from 'react';

interface Props {
  src: string;
  alt: string;
  className?: string;
  /** Show a shimmering skeleton placeholder until the image loads. */
  withSkeleton?: boolean;
  /** Fallback seed used to generate a unique SVG gradient if the URL fails. */
  fallbackSeed?: string;
}

/**
 * Resilient <img> wrapper:
 *  - lazy-loads remote images
 *  - shows a shimmer skeleton while loading
 *  - on error, swaps to a deterministic gold SVG/gradient placeholder
 *    (so nothing ever shows a broken image, even offline)
 */
export default function SmartImage({
  src,
  alt,
  className = '',
  withSkeleton = true,
  fallbackSeed = 'unit',
}: Props) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  if (errored) {
    return (
      <div
        className={`relative overflow-hidden ${className}`}
        role='img'
        aria-label={alt}
      >
        <FallbackSvg seed={fallbackSeed} />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {withSkeleton && !loaded && (
        <div className='absolute inset-0 skeleton' aria-hidden='true' />
      )}
      <img
        src={src}
        alt={alt}
        loading='lazy'
        decoding='async'
        onLoad={() => setLoaded(true)}
        onError={() => setErrored(true)}
        className={`h-full w-full object-cover transition-opacity duration-500 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}

/** Deterministic gradient + label placeholder generated from a seed string. */
function FallbackSvg({ seed }: { seed: string }) {
  // hash the seed into two hues
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  const hueA = Math.abs(hash) % 360;
  const hueB = (hueA + 40) % 360;

  return (
    <svg
      viewBox='0 0 400 300'
      preserveAspectRatio='xMidYMid slice'
      className='h-full w-full'
      aria-hidden='true'
    >
      <defs>
        <linearGradient id={`g-${seed}`} x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stopColor={`hsl(${hueA}, 25%, 22%)`} />
          <stop offset='100%' stopColor={`hsl(${hueB}, 30%, 12%)`} />
        </linearGradient>
      </defs>
      <rect width='400' height='300' fill={`url(#g-${seed})`} />
      <circle cx='200' cy='120' r='42' fill='rgba(212,175,55,0.18)' />
      <rect
        x='140'
        y='180'
        width='120'
        height='14'
        rx='7'
        fill='rgba(212,175,55,0.35)'
      />
      <rect
        x='160'
        y='206'
        width='80'
        height='10'
        rx='5'
        fill='rgba(255,255,255,0.15)'
      />
    </svg>
  );
}
