export default function AnimatedBackground() {
  return (
    <div className="animated-bg" aria-hidden="true" style={{ color: 'var(--text)' }}>
      <span className="animated-bg__orb animated-bg__orb--one" />
      <span className="animated-bg__orb animated-bg__orb--two" />
      <span className="animated-bg__orb animated-bg__orb--three" />
      
      {/* 🏭 Warehouse Watermark Vibe */}
      <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, zIndex: 0, opacity: 0.04, pointerEvents: 'none' }} preserveAspectRatio="xMidYMax slice" viewBox="0 0 1440 800">
        <g stroke="none" fill="none">
          {/* Left Bay Shelving */}
          <rect x="80" y="150" width="12" height="650" fill="currentColor" />
          <rect x="320" y="150" width="12" height="650" fill="currentColor" />
          <rect x="80" y="300" width="252" height="18" fill="currentColor" />
          <rect x="80" y="550" width="252" height="18" fill="currentColor" />
          {/* Left Bay Boxes */}
          <path d="M 120 200 L 200 200 L 200 300 L 120 300 Z" fill="currentColor" opacity="0.4" />
          <path d="M 220 240 L 300 240 L 300 300 L 220 300 Z" fill="currentColor" opacity="0.6" />
          <path d="M 140 430 L 280 430 L 280 550 L 140 550 Z" fill="currentColor" opacity="0.3" />
          
          {/* Right Bay Shelving */}
          <rect x="1120" y="50" width="12" height="750" fill="currentColor" />
          <rect x="1380" y="50" width="12" height="750" fill="currentColor" />
          <rect x="1120" y="240" width="272" height="18" fill="currentColor" />
          <rect x="1120" y="480" width="272" height="18" fill="currentColor" />
          <rect x="1120" y="700" width="272" height="18" fill="currentColor" />
          {/* Right Bay Boxes */}
          <path d="M 1150 140 L 1320 140 L 1320 240 L 1150 240 Z" fill="currentColor" opacity="0.5" />
          <path d="M 1160 350 L 1270 350 L 1270 480 L 1160 480 Z" fill="currentColor" opacity="0.35" />
          <path d="M 1290 400 L 1350 400 L 1350 480 L 1290 480 Z" fill="currentColor" opacity="0.7" />

          {/* Minimalist Background Forklift Silhouette */}
          <path d="M 680 630 L 740 630 L 740 570 L 800 570 L 830 630 L 890 630 L 890 730 L 680 730 Z" fill="currentColor" opacity="0.25"/>
          <circle cx="730" cy="730" r="35" fill="currentColor" opacity="0.4"/>
          <circle cx="850" cy="730" r="35" fill="currentColor" opacity="0.4"/>
          <path d="M 890 650 L 960 650 L 960 670 L 890 670 Z" fill="currentColor" opacity="0.3"/>
          <path d="M 940 650 L 940 740 L 960 740 L 960 650 Z" fill="currentColor" opacity="0.3"/>
        </g>
      </svg>
      
      <span className="animated-bg__grid" />
    </div>
  );
}

