import React from 'react';

export default function ThemeToggle({ theme = 'sand', onChangeTheme }) {
  const themes = [
    { id: 'sand', label: 'Sand', icon: '⏳' },
    { id: 'dark', label: 'Dark', icon: '🌙' },
    { id: 'pearl', label: 'Pearl 🦪', icon: '✧' }
  ];

  return (
    <div style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      background: 'var(--bg-card)',
      padding: '6px',
      borderRadius: 'var(--radius-full)',
      boxShadow: 'var(--neu-flat-sm)',
      border: 'var(--card-border)'
    }}>
      {themes.map(t => {
        const isActive = theme === t.id;
        return (
          <button
            key={t.id}
            onClick={() => onChangeTheme(t.id)}
            title={`Switch to ${t.label} Theme`}
            style={{
              border: 'none',
              background: isActive
                ? (t.id === 'pearl' ? 'linear-gradient(135deg, #a855f7, #6366f1)' : 'linear-gradient(135deg, var(--accent-orange), #d1563b)')
                : 'transparent',
              color: isActive ? '#ffffff' : 'var(--text-secondary)',
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              fontWeight: '700',
              fontSize: '0.85rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: isActive ? '0 4px 12px rgba(0,0,0,0.3)' : 'none',
              transition: 'all 0.2s ease'
            }}
          >
            <span>{t.icon}</span>
            <span>{t.label}</span>
          </button>
        );
      })}
    </div>
  );
}
