import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Maximize2, Minimize2, Hourglass, Sparkles, Check } from 'lucide-react';

export default function HourglassTimer({ theme = 'sand' }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [customMins, setCustomMins] = useState(5);
  const [customSecs, setCustomSecs] = useState(0);
  const [isEditingTime, setIsEditingTime] = useState(false);

  const [durationSecs, setDurationSecs] = useState(5 * 60);
  const [secondsLeft, setSecondsLeft] = useState(5 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isFlipping, setIsFlipping] = useState(false);

  useEffect(() => {
    let interval = null;
    if (isRunning && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0 && isRunning) {
      setIsRunning(false);
      try {
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
        audio.play();
      } catch (e) {}
    }
    return () => clearInterval(interval);
  }, [isRunning, secondsLeft]);

  const applyCustomDuration = (m, s = 0) => {
    const total = Math.max(1, parseInt(m || 0) * 60 + parseInt(s || 0));
    setIsFlipping(true);
    setIsRunning(false);
    setDurationSecs(total);
    setSecondsLeft(total);
    setIsEditingTime(false);
    setTimeout(() => setIsFlipping(false), 600);
  };

  const resetTimer = () => {
    setIsFlipping(true);
    setIsRunning(false);
    setSecondsLeft(durationSecs);
    setTimeout(() => setIsFlipping(false), 600);
  };

  const formatTime = (totalSecs) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const elapsedSecs = durationSecs - secondsLeft;
  const topPct = (secondsLeft / durationSecs) * 100;
  const bottomPct = (elapsedSecs / durationSecs) * 100;

  const isPearlMode = theme === 'pearl';

  // 1 Pearl transferred EVERY 20 SECONDS!
  const totalPearls = Math.max(1, Math.ceil(durationSecs / 20));
  const transferredPearls = Math.min(totalPearls, Math.floor(elapsedSecs / 20));
  const remainingPearls = Math.max(0, totalPearls - transferredPearls);
  const secondsUntilNextPearl = 20 - (elapsedSecs % 20);

  // --- VISUAL 1: Curvy Glass Hourglass (Sand & Dark Theme) ---
  const renderCurvyHourglass = (size = 'normal') => {
    const isLarge = size === 'large';
    const w = isLarge ? 180 : 120;
    const h = isLarge ? 260 : 170;

    return (
      <div style={{
        position: 'relative', width: `${w}px`, height: `${h}px`, margin: '0 auto',
        transform: isFlipping ? 'rotate(180deg)' : 'rotate(0deg)',
        transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)'
      }}>
        <svg viewBox="0 0 100 150" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
          <defs>
            <linearGradient id="sandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e8b86d" />
              <stop offset="100%" stopColor="#e06d53" />
            </linearGradient>

            <clipPath id="topBulbClip">
              <path d="M 15 15 Q 15 50 46 72 L 54 72 Q 85 50 85 15 Z" />
            </clipPath>
            <clipPath id="bottomBulbClip">
              <path d="M 46 78 L 54 78 Q 85 100 85 135 L 15 135 Q 15 100 46 78 Z" />
            </clipPath>
          </defs>

          <rect x="5" y="5" width="90" height="10" rx="4" fill="#574a40" />
          <rect x="5" y="135" width="90" height="10" rx="4" fill="#574a40" />

          <line x1="12" y1="12" x2="12" y2="138" stroke="#574a40" strokeWidth="4" strokeLinecap="round" />
          <line x1="88" y1="12" x2="88" y2="138" stroke="#574a40" strokeWidth="4" strokeLinecap="round" />

          <path
            d="M 15 15 Q 15 50 46 72 Q 48 75 50 75 Q 52 75 54 72 Q 85 50 85 15 L 85 135 Q 85 100 54 78 Q 52 75 50 75 Q 48 75 46 78 Q 15 100 15 135 Z"
            fill="rgba(255, 255, 255, 0.25)"
            stroke="rgba(255, 255, 255, 0.6)"
            strokeWidth="2.5"
          />

          <g clipPath="url(#topBulbClip)">
            <rect x="0" y={15 + (1 - topPct / 100) * 57} width="100" height="60" fill="url(#sandGrad)" />
          </g>

          {isRunning && (
            <line x1="50" y1="72" x2="50" y2="135" stroke="#e06d53" strokeWidth="2.5" strokeDasharray="3 3" className="sand-grain" />
          )}

          <g clipPath="url(#bottomBulbClip)">
            <rect x="0" y={135 - (bottomPct / 100) * 57} width="100" height="60" fill="url(#sandGrad)" />
          </g>
        </svg>
      </div>
    );
  };

  // --- VISUAL 2: Authentic Peach & Tan Scalloped Oyster Clamshell (Pearl Theme Mode) ---
  const renderPeachClamshellTimer = (size = 'normal') => {
    const isLarge = size === 'large';
    const w = isLarge ? 320 : 200;
    const h = isLarge ? 260 : 170;

    return (
      <div style={{
        position: 'relative', width: `${w}px`, height: `${h}px`, margin: '0 auto',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
      }}>
        <svg viewBox="0 0 200 200" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
          <defs>
            {/* 3D Pearl Radial Gradient with Specular Sheen */}
            <radialGradient id="pearlSphere" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="35%" stopColor="#FFF2F6" />
              <stop offset="70%" stopColor="#E9D5EE" />
              <stop offset="100%" stopColor="#B8A3C7" />
            </radialGradient>

            {/* Tan / Cream Outer Scalloped Shell Gradient */}
            <linearGradient id="tanShell" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F5E4C4" />
              <stop offset="50%" stopColor="#E0C69A" />
              <stop offset="100%" stopColor="#9C7749" />
            </linearGradient>

            {/* Peach / Salmon Silk Inner Cushion Gradient */}
            <linearGradient id="peachSilk" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFA695" />
              <stop offset="50%" stopColor="#F88379" />
              <stop offset="100%" stopColor="#D95A50" />
            </linearGradient>
          </defs>

          {/* LOWER SHELL BASIN & PEACH SILK CUSHION */}
          <g transform="translate(0, 10)">
            {/* Outer Scalloped Shell Base */}
            <path
              d="M 20 110 Q 15 140 30 160 Q 60 185 100 185 Q 140 185 170 160 Q 185 140 180 110 Q 150 120 100 120 Q 50 120 20 110 Z"
              fill="url(#tanShell)"
              stroke="#3A2818"
              strokeWidth="3"
            />
            {/* Rib Lines on Lower Shell */}
            <path d="M 100 185 L 100 120" stroke="#3A2818" strokeWidth="2" opacity="0.7" />
            <path d="M 60 178 Q 75 145 78 120" stroke="#3A2818" strokeWidth="2" opacity="0.7" />
            <path d="M 140 178 Q 125 145 122 120" stroke="#3A2818" strokeWidth="2" opacity="0.7" />

            {/* PEACH SILK CUSHION (Matching user image!) */}
            <path
              d="M 32 122 Q 100 142 168 122 Q 155 158 100 158 Q 45 158 32 122 Z"
              fill="url(#peachSilk)"
              stroke="#3A2818"
              strokeWidth="2.5"
            />

            {/* EXPOSED UNDERLYING PEARLS IN THE PEACH CUSHION BED */}
            {Array.from({ length: Math.min(10, totalPearls) }).map((_, idx) => {
              const row = Math.floor(idx / 5);
              const col = idx % 5;
              const px = 60 + col * 18 + (row % 2) * 9;
              const py = 132 + row * 10;
              const isTransferred = idx < transferredPearls;

              return (
                <g key={idx} transform={`translate(${px}, ${py})`}>
                  <circle
                    r="8.5"
                    fill={isTransferred ? "url(#pearlSphere)" : "rgba(255,255,255,0.25)"}
                    stroke={isTransferred ? "#3A2818" : "rgba(200,200,200,0.3)"}
                    strokeWidth="1.8"
                    style={{
                      filter: isTransferred ? "drop-shadow(0 4px 8px rgba(0,0,0,0.4))" : "none",
                      transition: 'all 0.5s ease'
                    }}
                  />
                  {isTransferred && <circle cx="-3" cy="-3" r="2.5" fill="#ffffff" opacity="0.95" />}
                </g>
              );
            })}
          </g>

          {/* TOP TAN SCALLOPED FAN PETAL LID (HINGES OPEN BEAUTIFULLY!) */}
          <g style={{
            transformOrigin: "100px 118px",
            transform: isRunning ? "rotate(-70deg)" : "rotate(-12deg)",
            transition: "transform 0.85s cubic-bezier(0.34, 1.56, 0.64, 1)"
          }}>
            {/* Scalloped Fan Petal Lid Outline */}
            <path
              d="M 100 118 
                 Q 60 102 25 82 Q 15 52 25 35 Q 40 15 65 10 Q 80 5 100 5 Q 120 5 135 10 Q 160 15 175 35 Q 185 52 175 82 Q 140 102 100 118 Z"
              fill="url(#tanShell)"
              stroke="#3A2818"
              strokeWidth="3"
            />
            {/* Radial Fan Grooves / Rib Lines */}
            <path d="M 100 118 L 100 5" stroke="#3A2818" strokeWidth="2" opacity="0.8" />
            <path d="M 100 118 L 65 10" stroke="#3A2818" strokeWidth="2" opacity="0.8" />
            <path d="M 100 118 L 135 10" stroke="#3A2818" strokeWidth="2" opacity="0.8" />
            <path d="M 100 118 L 35 25" stroke="#3A2818" strokeWidth="2" opacity="0.8" />
            <path d="M 100 118 L 165 25" stroke="#3A2818" strokeWidth="2" opacity="0.8" />
            <path d="M 100 118 L 20 55" stroke="#3A2818" strokeWidth="2" opacity="0.8" />
            <path d="M 100 118 L 180 55" stroke="#3A2818" strokeWidth="2" opacity="0.8" />
          </g>

          {/* INDIVIDUAL PEARL TRANSFER ANIMATION (TRIGGERED EVERY 20 SECONDS SLOWLY!) */}
          {isRunning && (
            <g className="pearl-20s-glide">
              <circle r="10" cx="45" cy="85" fill="url(#pearlSphere)" stroke="#3A2818" strokeWidth="2" style={{ filter: "drop-shadow(0 6px 14px rgba(255, 255, 255, 0.8))" }} />
              <circle cx="42" cy="82" r="3" fill="#ffffff" opacity="0.95" />
            </g>
          )}
        </svg>

        {/* Transfer Count Overlay */}
        <div style={{
          position: 'absolute', bottom: isLarge ? '-12px' : '-6px',
          background: '#080808', padding: '6px 18px', borderRadius: '100px',
          border: '1px solid rgba(255,255,255,0.3)', color: '#ffffff', fontSize: '0.8rem', fontWeight: '700',
          boxShadow: '0 4px 14px rgba(0,0,0,0.6)'
        }}>
          🦪 {transferredPearls} / {totalPearls} Pearls Transferred ({isRunning ? `${secondsUntilNextPearl}s until next pearl` : 'Paused'})
        </div>
      </div>
    );
  };

  // 1. Dashboard View
  if (!isExpanded) {
    return (
      <div className="neu-card" style={{
        padding: '24px', display: 'flex', flexDirection: 'column',
        justify: 'space-between', minHeight: '270px', position: 'relative'
      }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {isPearlMode ? <Sparkles size={20} color="#ffffff" /> : <Hourglass size={20} color="var(--accent-orange)" />}
            <span style={{ fontWeight: '700', fontSize: '1.1rem', color: 'var(--text-primary)' }}>
              {isPearlMode ? '🦪 Clamshell Pearl Timer' : '⏳ Curvy Hourglass'}
            </span>
          </div>

          <button
            onClick={() => setIsExpanded(true)}
            className="neu-btn"
            style={{ padding: '6px', borderRadius: '50%', border: 'none' }}
            title="Expand Timer"
          >
            <Maximize2 size={16} color="var(--text-secondary)" />
          </button>
        </div>

        {/* Visual Timer Display */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', margin: '10px 0' }}>
          {isPearlMode ? renderPeachClamshellTimer('normal') : renderCurvyHourglass('normal')}

          <div style={{ textAlign: 'center' }}>
            {!isEditingTime ? (
              <div
                onClick={() => setIsEditingTime(true)}
                style={{
                  fontSize: '2.4rem', fontWeight: '800', fontFamily: 'monospace',
                  color: isRunning ? (isPearlMode ? '#ffffff' : 'var(--accent-orange)') : 'var(--text-primary)',
                  letterSpacing: '1px', cursor: 'pointer'
                }}
                title="Click to edit duration"
              >
                {formatTime(secondsLeft)}
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <input
                  type="number"
                  min="0"
                  max="180"
                  value={customMins}
                  onChange={(e) => setCustomMins(e.target.value)}
                  style={{ width: '46px', padding: '4px', borderRadius: '8px', textAlign: 'center', background: 'var(--bg-main)', color: 'var(--text-primary)' }}
                />
                <span>m</span>
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={customSecs}
                  onChange={(e) => setCustomSecs(e.target.value)}
                  style={{ width: '46px', padding: '4px', borderRadius: '8px', textAlign: 'center', background: 'var(--bg-main)', color: 'var(--text-primary)' }}
                />
                <span>s</span>
                <button onClick={() => applyCustomDuration(customMins, customSecs)} className="neu-btn" style={{ padding: '4px 8px' }}>
                  <Check size={14} color="var(--accent-mint)" />
                </button>
              </div>
            )}

            <div style={{ fontSize: '0.78rem', fontWeight: '600', color: 'var(--text-muted)', marginTop: '4px' }}>
              {isRunning ? (isPearlMode ? '🦪 Shell Open & Pearl transferring every 20s!' : '⏳ Sand Grains Falling...') : 'Tap time to set custom duration'}
            </div>
          </div>
        </div>

        {/* Controls - Uiverse Pearl Button style applied in Pearl mode */}
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          {isPearlMode ? (
            <button onClick={() => setIsRunning(!isRunning)} className="pearl-uiverse-btn">
              <div className="wrap">
                <p>
                  <span>✧</span>
                  <span>✦</span>
                  {isRunning ? 'Pause Shell' : 'Start Shell'}
                </p>
              </div>
            </button>
          ) : (
            <button onClick={() => setIsRunning(!isRunning)} className="neu-btn neu-btn-primary" style={{ borderRadius: 'var(--radius-full)' }}>
              {isRunning ? <Pause size={16} /> : <Play size={16} />}
              <span>{isRunning ? 'Pause' : 'Start Timer'}</span>
            </button>
          )}

          <button onClick={resetTimer} className="neu-btn" style={{ padding: '10px 14px', borderRadius: 'var(--radius-full)' }}>
            <RotateCcw size={16} color="var(--text-secondary)" />
          </button>
        </div>
      </div>
    );
  }

  // 2. Fullscreen Expanded View
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999, background: 'var(--bg-main)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: '30px', backdropFilter: 'blur(20px)', animation: 'fadeIn 0.3s ease'
    }}>
      <button
        onClick={() => setIsExpanded(false)}
        className="neu-btn"
        style={{ position: 'absolute', top: '30px', right: '30px', padding: '12px', borderRadius: '50%' }}
      >
        <Minimize2 size={24} color="var(--text-primary)" />
      </button>

      {/* Preset Custom Time Pills */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', flexWrap: 'wrap', justifyContent: 'center' }}>
        {[1, 3, 5, 10, 15, 30, 45, 60].map((m) => (
          <button
            key={m}
            onClick={() => applyCustomDuration(m, 0)}
            className={`neu-btn ${durationSecs === m * 60 ? 'neu-btn-primary' : ''}`}
            style={{ borderRadius: 'var(--radius-full)', padding: '10px 20px', fontSize: '0.9rem' }}
          >
            {m} Min
          </button>
        ))}
      </div>

      {/* Large Visual Container */}
      <div className="neu-card" style={{
        padding: '40px 60px', borderRadius: 'var(--radius-lg)', display: 'flex',
        flexDirection: 'column', alignItems: 'center', gap: '20px', marginBottom: '32px'
      }}>
        {isPearlMode ? renderPeachClamshellTimer('large') : renderCurvyHourglass('large')}

        <div style={{
          fontSize: '4.5rem', fontWeight: '800', fontFamily: 'monospace',
          color: isRunning ? (isPearlMode ? '#ffffff' : 'var(--accent-orange)') : 'var(--text-primary)',
          letterSpacing: '3px'
        }}>
          {formatTime(secondsLeft)}
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '20px' }}>
        {isPearlMode ? (
          <button onClick={() => setIsRunning(!isRunning)} className="pearl-uiverse-btn" style={{ minWidth: '220px' }}>
            <div className="wrap" style={{ padding: '18px 45px', fontSize: '1.2rem' }}>
              <p>
                <span>✧</span>
                <span>✦</span>
                {isRunning ? 'PAUSE SHELL' : 'START SHELL'}
              </p>
            </div>
          </button>
        ) : (
          <button onClick={() => setIsRunning(!isRunning)} className="neu-btn neu-btn-primary" style={{ padding: '16px 48px', borderRadius: 'var(--radius-full)', fontSize: '1.2rem' }}>
            {isRunning ? <Pause size={24} /> : <Play size={24} />}
            <span>{isRunning ? 'PAUSE' : 'START TIMER'}</span>
          </button>
        )}

        <button onClick={resetTimer} className="neu-btn" style={{ padding: '16px', borderRadius: '50%' }}>
          <RotateCcw size={24} color="var(--text-secondary)" />
        </button>
      </div>
    </div>
  );
}
