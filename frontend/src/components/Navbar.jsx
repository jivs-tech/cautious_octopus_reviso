import React from 'react';
import { LayoutDashboard, Layers, FolderKanban, PlayCircle } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

export default function Navbar({ activeTab, setActiveTab, onOpenAddModal, onStartInfinityRevision, theme, onChangeTheme }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'inventory', label: 'Inventory', icon: Layers },
    { id: 'bunches', label: 'Bunches', icon: FolderKanban },
    { id: 'revise', label: 'Revise Mode', icon: PlayCircle },
  ];

  return (
    <header style={{
      padding: '20px 32px',
      display: 'flex',
      alignItems: 'center',
      justify: 'space-between',
      maxWidth: '1320px',
      margin: '0 auto',
      width: '100%',
      gap: '20px',
      flexWrap: 'wrap'
    }}>
      {/* Brand Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }} onClick={() => setActiveTab('dashboard')}>
        <div style={{
          width: '46px',
          height: '46px',
          borderRadius: 'var(--radius-md)',
          background: 'linear-gradient(135deg, var(--accent-orange), var(--accent-gold))',
          boxShadow: 'var(--neu-flat-sm)',
          display: 'flex',
          alignItems: 'center',
          justify: 'center',
          color: 'white',
          fontSize: '1.4rem',
          fontWeight: 'bold'
        }}>
          🧠
        </div>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: '800', tracking: '-0.02em', color: 'var(--text-primary)', lineHeight: '1.1' }}>
            Reviso<span style={{ color: 'var(--accent-orange)' }}>.io</span>
          </h1>
          <span style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)' }}>
            Smart Neumorphic Flashcards
          </span>
        </div>
      </div>

      {/* Navigation Pills */}
      <nav style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        background: 'var(--bg-card)',
        padding: '6px 10px',
        borderRadius: 'var(--radius-full)',
        boxShadow: 'var(--neu-flat-sm)'
      }}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`neu-btn ${isActive ? 'active' : ''}`}
              style={{
                borderRadius: 'var(--radius-full)',
                padding: '8px 18px',
                fontSize: '0.9rem',
                border: 'none',
                background: isActive ? 'linear-gradient(135deg, var(--accent-orange), #d1563b)' : 'transparent',
                color: isActive ? '#ffffff' : 'var(--text-secondary)',
                boxShadow: isActive ? '4px 4px 10px rgba(224, 109, 83, 0.35)' : 'none',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <Icon size={16} />
              <span>{item.label}</span>
            </button>
          );
        })}

        {/* UIVERSE PEARL BUTTON FOR INFINITY REVISE */}
        <button
          onClick={onStartInfinityRevision}
          className="pearl-uiverse-btn"
          title="Endless Continuous Revision Loop"
        >
          <div className="wrap" style={{ padding: '8px 18px', fontSize: '0.85rem' }}>
            <p>
              <span>✧</span>
              <span>✦</span>
              Infinity Revise ♾️
            </p>
          </div>
        </button>
      </nav>

      {/* Right Controls: PEARL BUTTON FOR NEW QUESTION */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button
          onClick={onOpenAddModal}
          className="pearl-uiverse-btn add-card-btn"
          title="Add New Card to Inventory"
        >
          <div className="wrap" style={{ padding: '8px 20px', fontSize: '0.88rem' }}>
            <p>
              <span>✧</span>
              <span>✦</span>
              + New Question
            </p>
          </div>
        </button>

        <ThemeToggle theme={theme} onChangeTheme={onChangeTheme} />
      </div>
    </header>
  );
}
