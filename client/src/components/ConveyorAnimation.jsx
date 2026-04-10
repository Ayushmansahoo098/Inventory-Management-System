import { useState, useEffect } from 'react';
import './ConveyorAnimation.css';

const HumanWorker = ({ type, className }) => {
  return (
    <div className={`worker worker-${type} ${className || ''}`}>
      <svg width="48" height="72" viewBox="0 0 32 60" fill="none" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="16" cy="58" rx="12" ry="2" fill="var(--surface-soft)"/>
        <circle cx="16" cy="10" r="7" fill="var(--muted)" />
        <path d="M9 22C9 19.2386 11.2386 17 14 17H18C20.7614 17 23 19.2386 23 22V42C23 44.7614 20.7614 47 18 47H14C11.2386 47 9 44.7614 9 42V22Z" fill="var(--blue)" />
        <rect x="11" y="45" width="4" height="13" rx="2" fill="var(--cyan)" />
        <rect x="17" y="45" width="4" height="13" rx="2" fill="var(--cyan)" />
        
        {type === 'placer' && (
          <path className="arm-placer" d="M16 20 L28 28" stroke="#1e40af" strokeWidth="5" strokeLinecap="round" />
        )}
        {type === 'scanner' && (
          <g className="arm-scanner">
             <path d="M16 20 L26 24" stroke="#1e40af" strokeWidth="5" strokeLinecap="round" />
             <rect x="24" y="22" width="6" height="8" rx="1" fill="#1e293b" />
             <line x1="28" y1="24" x2="32" y2="24" stroke="var(--blue)" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}
        {type === 'monitor' && (
          <g>
            <rect x="18" y="22" width="8" height="12" rx="1" fill="#fff" stroke="var(--line)" />
            <path d="M16 20 L22 26" stroke="#1e40af" strokeWidth="5" strokeLinecap="round" />
            <line x1="20" y1="25" x2="24" y2="25" stroke="var(--muted)" strokeWidth="1" />
            <line x1="20" y1="28" x2="24" y2="28" stroke="var(--muted)" strokeWidth="1" />
          </g>
        )}
      </svg>
    </div>
  );
};

export default function ConveyorAnimation() {
  const [hovered, setHovered] = useState(false);
  const [scanCount, setScanCount] = useState(8492);

  // Sync React counter with the CSS keyframe loop
  // Total cycle is 4.5s. 3 boxes = 1.5s per box. Hover halves the duration to 0.75s.
  useEffect(() => {
    const rate = hovered ? 750 : 1500;
    const interval = setInterval(() => {
      setScanCount(prev => prev + 1);
    }, rate);
    return () => clearInterval(interval);
  }, [hovered]);

  const loopCount = 3;
  const boxes = [
    { scale: 1.0 },
    { scale: 0.8 },
    { scale: 1.2 }
  ];

  return (
    <div 
      className={`conveyor-container ${hovered ? 'hovered' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="animation-stage">
        
        {/* Warehouse Context */}
        <div className="warehouse-bg" />

        {/* UI Labels */}
        <div className="ui-label label-input">Input Log</div>
        <div className="ui-label label-scan">Scanning</div>
        <div className="ui-label label-upload">Processing</div>
        
        {/* Track / Belt */}
        <div className="conveyor-belt">
          <div className="belt-tread" />
        </div>

        {/* Scalable Human Pipeline */}
        <HumanWorker type="placer" />
        <HumanWorker type="scanner" />
        <HumanWorker type="monitor" />

        {/* Active Laser Scanners synchronized to package timing */}
        {boxes.map((_, i) => (
          <div 
            key={`beam-${i}`} 
            className="scan-beam" 
            style={{ animationDelay: `${(i * 4.5) / loopCount}s` }} 
          />
        ))}

        {/* Physical Boxes */}
        {boxes.map((box, i) => (
          <div 
            key={`box-${i}`} 
            className="physical-box" 
            style={{ 
              animationDelay: `${(i * 4.5) / loopCount}s`,
              '--box-scale': box.scale
            }} 
          />
        ))}

        {/* Particle Emission System */}
        {boxes.map((box, i) => {
          // Spawn multiple data particles per box dissolution
          return Array.from({ length: 7 }).map((__, pIdx) => {
            const delay = (i * 4.5) / loopCount;
            // Determine random trajectory arcs flying "into" the computer
            const tx = 60 + (Math.random() * 30);
            const ty = -30 - (Math.random() * 50);
            
            return (
              <div 
                key={`particle-${i}-${pIdx}`} 
                className="particle" 
                style={{ 
                  '--tx': `${tx}px`,
                  '--ty': `${ty}px`,
                  // offset start times slightly so they burst naturally
                  animationDelay: `${delay + (Math.random() * 0.15)}s` 
                }} 
              />
            );
          });
        })}

        {/* Server Rack Destination */}
        <div className="server-rack">
          <div className="server-screen">
            <div className="server-waveform" />
            <span className="data-binary">{scanCount}</span>
          </div>
          <div className="server-leds">
            <div className="led led-green" />
            <div className="led led-blue" />
            <div className="led led-blue" />
          </div>
        </div>

      </div>
    </div>
  );
}
