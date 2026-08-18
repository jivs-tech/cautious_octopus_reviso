import React from 'react';
import { Play, Sparkles, Layers, Award, AlertTriangle, ArrowRight, Star, Trash2 } from 'lucide-react';
import PomodoroWidget from './PomodoroWidget';
import HourglassTimer from './HourglassTimer';
import RealClockWidget from './RealClockWidget';

export default function Dashboard({
  stats,
  smartBunches = [],
  questions = [],
  onStartRevision,
  onStartInfinityRevision,
  onOpenAddModal,
  onNavigate,
  onResetInventory,
  isClockExpanded,
  setIsClockExpanded,
  focusStars = 0,
  onAwardStar,
  theme = 'sand'
}) {
  const weakCount = smartBunches.find(b => b.id === 'smart-needs-work')?.question_count || 0;
  const criticalCount = smartBunches.find(b => b.id === 'smart-critical-focus')?.question_count || 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Hero Welcome Banner */}
      <div className="neu-card" style={{
        padding: '32px 40px',
        display: 'flex',
        justify: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '24px',
        background: 'linear-gradient(135deg, var(--bg-card), var(--bg-card-hover))'
      }}>
        <div style={{ maxWidth: '600px' }}>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="pearl-badge">
              <Sparkles size={14} color="var(--accent-gold)" /> Neumorphic Study Space
            </span>
            <span className="pearl-badge" style={{ color: 'var(--accent-gold)' }}>
              <Star size={14} fill="var(--accent-gold)" /> {focusStars} Focus Stars Earned
            </span>
          </div>

          <h2 style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--text-primary)', marginTop: '12px', lineHeight: '1.2' }}>
            Master Your Inventory & Revise Smart
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '8px', lineHeight: '1.5' }}>
            Permanent SQL database storage, live falling-sand Hourglass timer, zoomable Real Clock, Pomodoro Focus Stars, 3 themes (Sand, Dark, Pearl), and <strong>Infinity Endless Revision Mode ♾️</strong>.
          </p>

          <div style={{ display: 'flex', gap: '14px', marginTop: '24px', flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              disabled={questions.length === 0}
              onClick={() => onStartRevision(questions, 'All Inventory Cards')}
              className="neu-btn neu-btn-primary"
              style={{ borderRadius: 'var(--radius-full)', padding: '12px 24px', opacity: questions.length === 0 ? 0.6 : 1 }}
            >
              <Play size={18} /> Standard Deck ({questions.length})
            </button>

            {/* EXACT UIVERSE PEARL BUTTON FOR INFINITY REVISE */}
            <button
              disabled={questions.length === 0}
              onClick={() => onStartInfinityRevision(questions, 'Endless Infinity Deck')}
              className="pearl-uiverse-btn"
              style={{ opacity: questions.length === 0 ? 0.6 : 1 }}
            >
              <div className="wrap" style={{ padding: '12px 28px' }}>
                <p>
                  <span>✧</span>
                  <span>✦</span>
                  Infinity Revise ♾️
                </p>
              </div>
            </button>

            {/* PEARL BUTTON FOR ADD NEW CARD */}
            <button
              onClick={onOpenAddModal}
              className="pearl-uiverse-btn add-card-btn"
              title="Add New Card"
            >
              <div className="wrap" style={{ padding: '12px 24px' }}>
                <p>
                  <span>✧</span>
                  <span>✦</span>
                  + Add New Card
                </p>
              </div>
            </button>

            {questions.length > 0 && (
              <button
                onClick={onResetInventory}
                className="neu-btn"
                style={{ borderRadius: 'var(--radius-full)', color: 'var(--accent-orange)' }}
                title="Clear all cards in database"
              >
                <Trash2 size={16} /> Reset Inventory
              </button>
            )}
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', minWidth: '280px' }}>
          <div style={{ background: 'var(--bg-inset)', padding: '20px', borderRadius: 'var(--radius-md)', boxShadow: 'var(--neu-pressed)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: '700' }}>
              <Layers size={16} /> TOTAL CARDS
            </div>
            <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--text-primary)', marginTop: '6px' }}>
              {stats.total_questions || questions.length}
            </div>
          </div>

          <div style={{ background: 'var(--bg-inset)', padding: '20px', borderRadius: 'var(--radius-md)', boxShadow: 'var(--neu-pressed)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: '700' }}>
              <Award size={16} /> ACCURACY
            </div>
            <div style={{ fontSize: '2rem', fontWeight: '800', color: stats.overall_accuracy >= 70 ? 'var(--accent-mint)' : 'var(--accent-orange)', marginTop: '6px' }}>
              {stats.overall_accuracy || 100}%
            </div>
          </div>
        </div>
      </div>

      {/* THREE WIDGETS ROW: Pomodoro, Hourglass Sand Timer, Real Clock */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        <PomodoroWidget
          isExpanded={isClockExpanded}
          setIsExpanded={setIsClockExpanded}
          focusStars={focusStars}
          onAwardStar={onAwardStar}
        />
        <HourglassTimer theme={theme} />
        <RealClockWidget />
      </div>

      {/* SECTION: Automated Smart Accuracy Decks */}
      <div className="neu-card" style={{ padding: '28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle size={20} color="var(--accent-orange)" /> Smart Weak-Spot Decks
          </h3>
          <button onClick={() => onNavigate('bunches')} className="neu-btn" style={{ padding: '6px 14px', fontSize: '0.8rem', borderRadius: 'var(--radius-full)' }}>
            View All Decks
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
          {/* Needs Work (<70%) */}
          <div style={{
            background: 'var(--bg-inset)', padding: '20px', borderRadius: 'var(--radius-md)', boxShadow: 'var(--neu-pressed)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center'
          }}>
            <div>
              <div style={{ fontWeight: '700', fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                ⚠️ Weak Spots (&lt;70% Acc)
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                {weakCount} cards need practice
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <button
                disabled={weakCount === 0}
                onClick={() => {
                  const deck = smartBunches.find(b => b.id === 'smart-needs-work');
                  if (deck) onStartRevision(deck.questions, deck.name);
                }}
                className="neu-btn neu-btn-primary"
                style={{ padding: '6px 14px', fontSize: '0.8rem', borderRadius: 'var(--radius-full)', opacity: weakCount === 0 ? 0.5 : 1 }}
              >
                Revise
              </button>

              <button
                disabled={weakCount === 0}
                onClick={() => {
                  const deck = smartBunches.find(b => b.id === 'smart-needs-work');
                  if (deck) onStartInfinityRevision(deck.questions, `Infinity: ${deck.name}`);
                }}
                className="pearl-uiverse-btn"
                style={{ opacity: weakCount === 0 ? 0.5 : 1 }}
                title="Infinity Mode for Weak Spots"
              >
                <div className="wrap" style={{ padding: '6px 14px', fontSize: '0.75rem' }}>
                  <p><span>✧</span><span>✦</span>♾️ Infinity</p>
                </div>
              </button>
            </div>
          </div>

          {/* Critical (<30%) */}
          <div style={{
            background: 'var(--bg-inset)', padding: '20px', borderRadius: 'var(--radius-md)', boxShadow: 'var(--neu-pressed)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center'
          }}>
            <div>
              <div style={{ fontWeight: '700', fontSize: '0.95rem', color: 'var(--accent-orange)' }}>
                🔴 Critical Focus (&lt;30% Acc)
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                {criticalCount} high priority cards
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <button
                disabled={criticalCount === 0}
                onClick={() => {
                  const deck = smartBunches.find(b => b.id === 'smart-critical-focus');
                  if (deck) onStartRevision(deck.questions, deck.name);
                }}
                className="neu-btn neu-btn-primary"
                style={{ padding: '6px 14px', fontSize: '0.8rem', borderRadius: 'var(--radius-full)', opacity: criticalCount === 0 ? 0.5 : 1 }}
              >
                Revise
              </button>

              <button
                disabled={criticalCount === 0}
                onClick={() => {
                  const deck = smartBunches.find(b => b.id === 'smart-critical-focus');
                  if (deck) onStartInfinityRevision(deck.questions, `Infinity: ${deck.name}`);
                }}
                className="pearl-uiverse-btn"
                style={{ opacity: criticalCount === 0 ? 0.5 : 1 }}
                title="Infinity Mode for Critical Focus"
              >
                <div className="wrap" style={{ padding: '6px 14px', fontSize: '0.75rem' }}>
                  <p><span>✧</span><span>✦</span>♾️ Infinity</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION: Recent Inventory Preview */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-primary)' }}>
            Card Inventory ({questions.length})
          </h3>
          <button onClick={() => onNavigate('inventory')} className="neu-btn" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
            Manage Inventory <ArrowRight size={16} />
          </button>
        </div>

        {questions.length === 0 ? (
          <div className="neu-card" style={{ padding: '40px', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Your inventory is currently empty. Click <strong>"+ Add New Card"</strong> to store your first question!
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
            {questions.slice(0, 3).map((q) => (
              <div key={q.id} className="neu-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span style={{ fontSize: '1.4rem' }}>{q.emoji || '💡'}</span>
                    <span className="pearl-badge" style={{ fontSize: '0.7rem' }}>
                      {q.accuracy_pct}% Acc
                    </span>
                  </div>
                  <h4 style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '8px' }}>
                    {q.title}
                  </h4>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '12px' }}>
                  {q.total_attempts} revision attempts
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
