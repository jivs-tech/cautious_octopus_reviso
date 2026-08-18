import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Maximize2, Minimize2, Clock, Coffee, Sparkles, Star } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function PomodoroWidget({ isExpanded, setIsExpanded, focusStars = 0, onAwardStar }) {
  const [mode, setMode] = useState('focus');
  const [sessionMins, setSessionMins] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [wasPaused, setWasPaused] = useState(false);

  useEffect(() => {
    let interval = null;
    if (isRunning && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0 && isRunning) {
      setIsRunning(false);
      
      // Check if session completed uninterrupted without pausing
      if (!wasPaused && mode === 'focus') {
        onAwardStar(sessionMins);
        try {
          confetti({ particleCount: 120, spread: 80, origin: { y: 0.5 } });
        } catch (e) {}
      }

      try {
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
        audio.play();
      } catch (e) {}
    }
    return () => clearInterval(interval);
  }, [isRunning, secondsLeft, wasPaused, mode, sessionMins, onAwardStar]);

  const handleStart = () => {
    if (!isRunning && secondsLeft === sessionMins * 60) {
      setWasPaused(false); // Reset pause flag at fresh start
    }
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
    setWasPaused(true); // Mark session as interrupted
  };

  const resetTimer = () => {
    setIsRunning(false);
    setWasPaused(false);
    setSecondsLeft(sessionMins * 60);
  };

  const selectCustomTime = (mins) => {
    setSessionMins(mins);
    setIsRunning(false);
    setWasPaused(false);
    setSecondsLeft(mins * 60);
  };

  const formatTime = (totalSecs) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Small Grid View
  if (!isExpanded) {
    return (
      <div 
        onClick={() => setIsExpanded(true)}
        className="neu-card"
        style={{
          padding: '24px', cursor: 'pointer', display: 'flex', flexDirection: 'column',
          justify: 'space-between', minHeight: '260px', position: 'relative'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={20} color="var(--accent-orange)" />
            <span style={{ fontWeight: '700', fontSize: '1.1rem', color: 'var(--text-primary)' }}>
              Pomodoro Focus
            </span>
          </div>

          {/* Stars Pill */}
          <div className="pearl-badge" style={{ color: 'var(--accent-gold)' }}>
            <Star size={16} fill="var(--accent-gold)" />
            <span>{focusStars} Stars</span>
          </div>
        </div>

        {/* Small Clock Display */}
        <div style={{ textAlign: 'center', margin: '14px 0' }}>
          <div style={{
            fontSize: '2.8rem', fontWeight: '800', fontFamily: 'monospace', letterSpacing: '2px',
            color: isRunning ? 'var(--accent-orange)' : 'var(--text-primary)'
          }}>
            {formatTime(secondsLeft)}
          </div>
          <div style={{ fontSize: '0.85rem', fontWeight: '600', color: wasPaused ? 'var(--accent-orange)' : 'var(--text-muted)' }}>
            {wasPaused ? '⚠️ Session Paused (No Star)' : mode === 'focus' ? '⭐ Uninterrupted Focus' : '☕ Rest Break'}
          </div>
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }} onClick={(e) => e.stopPropagation()}>
          <button
            onClick={isRunning ? handlePause : handleStart}
            className="neu-btn neu-btn-primary"
            style={{ padding: '8px 18px', borderRadius: 'var(--radius-full)', fontSize: '0.85rem' }}
          >
            {isRunning ? <Pause size={16} /> : <Play size={16} />}
            <span>{isRunning ? 'Pause' : 'Start Focus'}</span>
          </button>
          <button
            onClick={resetTimer}
            className="neu-btn"
            style={{ padding: '8px 12px', borderRadius: 'var(--radius-full)' }}
          >
            <RotateCcw size={16} color="var(--text-secondary)" />
          </button>
        </div>
      </div>
    );
  }

  // Full Screen Expanded View
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999, background: 'var(--bg-main)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: '30px', backdropFilter: 'blur(20px)', animation: 'fadeIn 0.3s ease'
    }}>
      <div style={{ position: 'absolute', top: '30px', right: '30px', display: 'flex', gap: '14px' }}>
        <button onClick={() => setIsExpanded(false)} className="neu-btn" style={{ padding: '12px', borderRadius: '50%' }}>
          <Minimize2 size={24} color="var(--text-primary)" />
        </button>
      </div>

      {/* Stars Header */}
      <div className="pearl-badge" style={{ fontSize: '1.2rem', padding: '10px 24px', marginBottom: '24px', color: 'var(--accent-gold)' }}>
        <Star size={24} fill="var(--accent-gold)" />
        <span>Total Focus Stars Earned: {focusStars}</span>
      </div>

      {/* Mode / Time Selector */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '32px' }}>
        {[15, 25, 45, 60].map(m => (
          <button
            key={m}
            onClick={() => selectCustomTime(m)}
            className={`neu-btn ${sessionMins === m ? 'neu-btn-primary' : ''}`}
            style={{ borderRadius: 'var(--radius-full)', padding: '10px 24px' }}
          >
            {m} Min Session
          </button>
        ))}
      </div>

      {/* Large Neumorphic Clock Face */}
      <div className="neu-card" style={{
        width: '320px', height: '320px', borderRadius: '50%',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        boxShadow: 'var(--neu-card)', border: '8px solid var(--bg-main)', marginBottom: '32px'
      }}>
        <div style={{
          fontSize: '4.5rem', fontWeight: '800', fontFamily: 'monospace',
          color: isRunning ? 'var(--accent-orange)' : 'var(--text-primary)', letterSpacing: '4px'
        }}>
          {formatTime(secondsLeft)}
        </div>
        <div style={{ fontSize: '1rem', fontWeight: '600', color: wasPaused ? 'var(--accent-orange)' : 'var(--text-muted)' }}>
          {wasPaused ? 'Interrupted (No Star)' : '⭐ Finish Uninterrupted = +1 Star'}
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: '20px' }}>
        <button
          onClick={isRunning ? handlePause : handleStart}
          className="neu-btn neu-btn-primary"
          style={{ padding: '16px 48px', borderRadius: 'var(--radius-full)', fontSize: '1.2rem' }}
        >
          {isRunning ? <Pause size={24} /> : <Play size={24} />}
          <span>{isRunning ? 'PAUSE' : 'START UNINTERRUPTED'}</span>
        </button>
        <button onClick={resetTimer} className="neu-btn" style={{ padding: '16px', borderRadius: '50%' }}>
          <RotateCcw size={24} color="var(--text-secondary)" />
        </button>
      </div>
    </div>
  );
}
