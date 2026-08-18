import React, { useState, useEffect } from 'react';
import { Clock as ClockIcon, Maximize2, Minimize2, Calendar } from 'lucide-react';

export default function RealClockWidget() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = time.getHours();
  const minutes = time.getMinutes();
  const seconds = time.getSeconds();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;

  const dateString = time.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const secondDeg = (seconds / 60) * 360;
  const minuteDeg = ((minutes + seconds / 60) / 60) * 360;
  const hourDeg = (((hours % 12) + minutes / 60) / 12) * 360;

  // 1. Dashboard Tile View
  if (!isExpanded) {
    return (
      <div
        onClick={() => setIsExpanded(true)}
        className="neu-card"
        style={{
          padding: '24px',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          justify: 'space-between',
          minHeight: '220px',
          position: 'relative',
          transition: 'transform 0.3s ease'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ClockIcon size={20} color="var(--accent-orange)" />
            <span style={{ fontWeight: '700', fontSize: '1.1rem', color: 'var(--text-primary)' }}>
              Official Local Clock
            </span>
          </div>
          <button className="neu-btn" style={{ padding: '6px', borderRadius: '50%', border: 'none' }}>
            <Maximize2 size={16} color="var(--text-secondary)" />
          </button>
        </div>

        {/* Live Digital Display */}
        <div style={{ textAlign: 'center', margin: '12px 0' }}>
          <div style={{
            fontSize: '2.6rem', fontWeight: '800', fontFamily: 'monospace',
            color: 'var(--text-primary)', letterSpacing: '2px'
          }}>
            {displayHours.toString().padStart(2, '0')}:{minutes.toString().padStart(2, '0')}
            <span style={{ fontSize: '1.2rem', marginLeft: '6px', color: 'var(--accent-orange)' }}>
              {ampm}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            <Calendar size={14} />
            <span>{dateString}</span>
          </div>
        </div>

        <div style={{ textAlign: 'center', fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)' }}>
          Tap to zoom full-screen 🔍
        </div>
      </div>
    );
  }

  // 2. Fullscreen Expanded View (Zoomed Up)
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999, background: 'var(--bg-main)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: '30px', backdropFilter: 'blur(20px)', animation: 'zoomUp 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)'
    }}>
      <style>{`
        @keyframes zoomUp {
          0% { transform: scale(0.6); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>

      <button
        onClick={() => setIsExpanded(false)}
        className="neu-btn"
        style={{ position: 'absolute', top: '30px', right: '30px', padding: '12px', borderRadius: '50%' }}
      >
        <Minimize2 size={24} color="var(--text-primary)" />
      </button>

      {/* Analog Clock Dial */}
      <div className="neu-card" style={{
        width: '260px', height: '260px', borderRadius: '50%',
        position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: '32px', border: '6px solid var(--bg-main)', boxShadow: 'var(--neu-card)'
      }}>
        {/* Center Pivot */}
        <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--accent-orange)', zIndex: 10 }} />

        {/* Hour Hand */}
        <div style={{
          position: 'absolute', bottom: '50%', left: 'calc(50% - 3px)', width: '6px', height: '70px',
          background: 'var(--text-primary)', borderRadius: '6px', transformOrigin: 'bottom center',
          transform: `rotate(${hourDeg}deg)`, transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
        }} />

        {/* Minute Hand */}
        <div style={{
          position: 'absolute', bottom: '50%', left: 'calc(50% - 2px)', width: '4px', height: '95px',
          background: 'var(--text-secondary)', borderRadius: '4px', transformOrigin: 'bottom center',
          transform: `rotate(${minuteDeg}deg)`, transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
        }} />

        {/* Second Hand */}
        <div style={{
          position: 'absolute', bottom: '50%', left: 'calc(50% - 1px)', width: '2px', height: '105px',
          background: 'var(--accent-orange)', transformOrigin: 'bottom center',
          transform: `rotate(${secondDeg}deg)`
        }} />
      </div>

      {/* Huge Digital Clock */}
      <div style={{
        fontSize: '5rem', fontWeight: '800', fontFamily: 'monospace',
        color: 'var(--text-primary)', letterSpacing: '4px', textAlign: 'center'
      }}>
        {displayHours.toString().padStart(2, '0')}:{minutes.toString().padStart(2, '0')}:
        <span style={{ fontSize: '3.5rem', color: 'var(--accent-orange)' }}>
          {seconds.toString().padStart(2, '0')}
        </span>{' '}
        <span style={{ fontSize: '2.5rem', color: 'var(--text-muted)' }}>{ampm}</span>
      </div>

      <div style={{ fontSize: '1.4rem', fontWeight: '600', color: 'var(--text-secondary)', marginTop: '12px' }}>
        {dateString}
      </div>
    </div>
  );
}
