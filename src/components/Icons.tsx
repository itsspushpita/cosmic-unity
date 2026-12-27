export function PodiumSvg({ className }: { className?: string }) {
  // Cylinder: top ellipse 500x96 (rx=250, ry=48) centred at cy=48, side wall 150 tall (48..198), curved bottom arc (198..246)
  const sidePath = 'M 0 48 L 0 198 A 250 48 0 0 0 500 198 L 500 48 A 250 48 0 0 1 0 48 Z';
  const fullPath = 'M 0 48 A 250 48 0 0 1 500 48 L 500 198 A 250 48 0 0 1 0 198 Z';
  return (
    <svg
      className={className}
      viewBox="-4 -4 508 254"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="podiumSideGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" className="pod-stop-left" />
          <stop offset="35%" className="pod-stop-mid" />
          <stop offset="100%" className="pod-stop-right" />
        </linearGradient>
        <clipPath id="podiumClip">
          <path d={fullPath} />
        </clipPath>
        <filter id="stoneGrain" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>

      {/* Side wall */}
      <path d={sidePath} fill="url(#podiumSideGrad)" />

      {/* Top surface */}
      <ellipse
        cx="250"
        cy="48"
        rx="250"
        ry="48"
        className="pod-top"
      />

      {/* Clipped feTurbulence stone grain at 7% opacity */}
      <g clipPath="url(#podiumClip)" opacity="0.07">
        <rect x="0" y="0" width="500" height="246" filter="url(#stoneGrain)" />
      </g>

      {/* 1u white highlight just inside the top rim */}
      <ellipse
        cx="250"
        cy="48"
        rx="247.5"
        ry="45.5"
        fill="none"
        stroke="rgba(255, 255, 255, 0.8)"
        strokeWidth="1"
      />

      {/* 2u accent line around the top edge */}
      <ellipse
        cx="250"
        cy="48"
        rx="250"
        ry="48"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2"
      />
    </svg>
  );
}

export function BallBadgeSvg() {
  return (
    <svg className="badge-ball-svg" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <defs>
        <clipPath id="badgeBallClip">
          <circle cx="32" cy="32" r="30.5" />
        </clipPath>
      </defs>
      <g clipPath="url(#badgeBallClip)">
        <circle cx="32" cy="32" r="30.5" fill="var(--ball)" />
        <g stroke="var(--seam)" strokeWidth="2.2" strokeOpacity="0.72" fill="none">
          <line x1="32" y1="0" x2="32" y2="64" />
          <line x1="0" y1="32" x2="64" y2="32" />
          <path d="M 12 3 C 23 18, 23 46, 12 61" />
          <path d="M 52 3 C 41 18, 41 46, 52 61" />
        </g>
      </g>
      <circle cx="32" cy="32" r="30.5" stroke="var(--seam)" strokeWidth="1.5" strokeOpacity="0.4" />
    </svg>
  );
}

export function CloudIcon() {
  return (
    <svg className="feat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6.8 18.5h10.8a4.2 4.2 0 0 0 .8-8.33A5.8 5.8 0 0 0 7.1 8.8a3.8 3.8 0 0 0-.3 9.7Z" />
    </svg>
  );
}

export function KnitDotsIcon() {
  const dots: Array<[number, number]> = [
    [12, 3.2],
    [7.6, 7.6], [12, 7.6], [16.4, 7.6],
    [3.2, 12], [7.6, 12], [12, 12], [16.4, 12], [20.8, 12],
    [7.6, 16.4], [12, 16.4], [16.4, 16.4],
    [12, 20.8],
  ];
  return (
    <svg className="feat-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {dots.map(([cx, cy], idx) => (
        <circle key={idx} cx={cx} cy={cy} r="1.45" />
      ))}
    </svg>
  );
}

export function LeafIcon() {
  return (
    <svg className="feat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19.5 4.5C13 4.5 5.5 7.5 5.5 16c0 1.4.3 2.5.6 3.5 1 .3 2.1.5 3.4.5 8.5 0 11.5-7.5 10-15.5Z" />
      <path d="M6.2 19.3C9 14.5 13 11 18.2 7" />
    </svg>
  );
}

export function ChevronUpIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10.5 L8 5.5 L13 10.5" />
    </svg>
  );
}

export function ChevronDownIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 5.5 L8 10.5 L13 5.5" />
    </svg>
  );
}

export function ChevronLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 5l-7 7 7 7" />
    </svg>
  );
}

export function ChevronRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

export function TruckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.5 6.5h11v10h-11z" />
      <path d="M13.5 9.5h4.2l3.3 3.5v3.5h-7.5z" />
      <circle cx="7" cy="17.5" r="2" fill="var(--bg)" />
      <circle cx="17.5" cy="17.5" r="2" fill="var(--bg)" />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function HeartIcon({ filled = false }: { filled?: boolean }) {
  return (
    <svg className="wish-mark" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20s-7.5-4.7-9.2-9.2C1.6 7.5 3.8 4.5 7 4.5c2 0 3.7 1.1 5 2.7 1.3-1.6 3-2.7 5-2.7 3.2 0 5.4 3 4.2 6.3C19.5 15.3 12 20 12 20Z" />
    </svg>
  );
}
