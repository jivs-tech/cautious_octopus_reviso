import React, { useState } from 'react';
import { FolderKanban, Plus, Play, Trash2, Layers, Sparkles } from 'lucide-react';

export default function BunchesManager({ bunchesData, onCreateBunch, onDeleteBunch, onStartRevision, onStartInfinityRevision }) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [bunchName, setBunchName] = useState('');
  const [bunchDesc, setBunchDesc] = useState('');
  const [bunchColor, setBunchColor] = useState('#E06D53');

  const { smart_bunches = [], custom_bunches = [] } = bunchesData || {};

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    if (!bunchName.trim()) return;
    onCreateBunch({ name: bunchName, description: bunchDesc, color: bunchColor });
    setBunchName('');
    setBunchDesc('');
    setShowCreateModal(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Header Section */}
      <div className="neu-card" style={{ padding: '24px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--text-primary)' }}>
            Bunches & Deck Collections
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '2px' }}>
            Organize cards into custom sets or revise automated weak-spot collections in standard or <strong>Infinity ♾️</strong> mode.
          </p>
        </div>

        <button 
          onClick={() => setShowCreateModal(true)} 
          className="neu-btn neu-btn-primary"
          style={{ borderRadius: 'var(--radius-full)' }}
        >
          <Plus size={18} /> Create Custom Bunch
        </button>
      </div>

      {/* SECTION 1: Automated Smart Accuracy Bunches */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <Sparkles size={20} color="var(--accent-gold)" />
          <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-primary)' }}>
            Automated Smart Accuracy Bunches
          </h3>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
          {smart_bunches.map((sb) => (
            <div key={sb.id} className="neu-card" style={{
              padding: '28px',
              display: 'flex',
              flexDirection: 'column',
              justify: 'space-between',
              borderLeft: `6px solid ${sb.color}`,
              background: 'linear-gradient(145deg, var(--bg-card), var(--bg-card-hover))'
            }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <h4 style={{ fontSize: '1.15rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                    {sb.name}
                  </h4>
                  <span className="pearl-badge" style={{ background: 'rgba(224, 109, 83, 0.15)', color: sb.color }}>
                    Auto Sync
                  </span>
                </div>

                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: '1.4' }}>
                  {sb.description}
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', paddingTop: '16px', borderTop: '1px solid rgba(0,0,0,0.05)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '700', fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                  <Layers size={16} color="var(--text-muted)" />
                  <span>{sb.question_count} Cards</span>
                </div>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <button
                    disabled={sb.question_count === 0}
                    onClick={() => onStartRevision(sb.questions, sb.name)}
                    className="neu-btn neu-btn-primary"
                    style={{
                      padding: '8px 16px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '0.85rem',
                      opacity: sb.question_count === 0 ? 0.5 : 1
                    }}
                  >
                    <Play size={16} /> Revise
                  </button>

                  <button
                    disabled={sb.question_count === 0}
                    onClick={() => onStartInfinityRevision(sb.questions, `Infinity: ${sb.name}`)}
                    className="pearl-uiverse-btn"
                    style={{ opacity: sb.question_count === 0 ? 0.5 : 1 }}
                    title="Start Infinity Mode"
                  >
                    <div className="wrap" style={{ padding: '8px 14px', fontSize: '0.8rem' }}>
                      <p><span>✧</span><span>✦</span>♾️</p>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 2: Custom User Bunches */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <FolderKanban size={20} color="var(--accent-orange)" />
          <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-primary)' }}>
            Custom Bunches ({custom_bunches.length})
          </h3>
        </div>

        {custom_bunches.length === 0 ? (
          <div className="neu-card" style={{ padding: '40px', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              No custom bunches created yet. Click "Create Custom Bunch" to group your flashcards by topic.
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
            {custom_bunches.map((b) => (
              <div key={b.id} className="neu-card" style={{
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                borderLeft: `6px solid ${b.color || 'var(--accent-orange)'}`
              }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                    <h4 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                      {b.name}
                    </h4>
                    <button
                      onClick={() => onDeleteBunch(b.id)}
                      className="neu-btn"
                      style={{ padding: '6px', borderRadius: '50%' }}
                      title="Delete Bunch"
                    >
                      <Trash2 size={14} color="var(--accent-orange)" />
                    </button>
                  </div>

                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '14px', lineHeight: '1.4' }}>
                    {b.description || 'Custom flashcards deck collection'}
                  </p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', paddingTop: '14px', borderTop: '1px solid rgba(0,0,0,0.05)' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-muted)' }}>
                    {b.question_count} Cards
                  </span>

                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <button
                      disabled={b.question_count === 0}
                      onClick={() => onStartRevision(b.questions, b.name)}
                      className="neu-btn neu-btn-primary"
                      style={{
                        padding: '8px 16px',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '0.85rem',
                        opacity: b.question_count === 0 ? 0.5 : 1
                      }}
                    >
                      <Play size={16} /> Revise
                    </button>

                    <button
                      disabled={b.question_count === 0}
                      onClick={() => onStartInfinityRevision(b.questions, `Infinity: ${b.name}`)}
                      className="pearl-uiverse-btn"
                      style={{ opacity: b.question_count === 0 ? 0.5 : 1 }}
                      title="Start Infinity Mode"
                    >
                      <div className="wrap" style={{ padding: '8px 14px', fontSize: '0.8rem' }}>
                        <p><span>✧</span><span>✦</span>♾️</p>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Bunch Modal */}
      {showCreateModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9990, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div className="neu-card" style={{ width: '100%', maxWidth: '440px', padding: '28px' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: '800', marginBottom: '20px', color: 'var(--text-primary)' }}>
              Create New Custom Bunch
            </h3>

            <form onSubmit={handleCreateSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontWeight: '700', fontSize: '0.85rem', marginBottom: '6px', color: 'var(--text-secondary)' }}>
                  Bunch Name
                </label>
                <input
                  required
                  type="text"
                  value={bunchName}
                  onChange={(e) => setBunchName(e.target.value)}
                  placeholder="e.g. Physics Ch 1, Vocabulary..."
                  className="neu-input"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: '700', fontSize: '0.85rem', marginBottom: '6px', color: 'var(--text-secondary)' }}>
                  Description
                </label>
                <textarea
                  rows={2}
                  value={bunchDesc}
                  onChange={(e) => setBunchDesc(e.target.value)}
                  placeholder="Brief description of this deck"
                  className="neu-input"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: '700', fontSize: '0.85rem', marginBottom: '6px', color: 'var(--text-secondary)' }}>
                  Color Theme
                </label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  {['#E06D53', '#4EA685', '#E8B86D', '#8B5CF6', '#3B82F6'].map(c => (
                    <div
                      key={c}
                      onClick={() => setBunchColor(c)}
                      style={{
                        width: '32px', height: '32px', borderRadius: '50%', background: c, cursor: 'pointer',
                        boxShadow: bunchColor === c ? '0 0 0 3px var(--bg-main), 0 0 0 5px ' + c : 'none'
                      }}
                    />
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
                <button type="button" onClick={() => setShowCreateModal(false)} className="neu-btn">
                  Cancel
                </button>
                <button type="submit" className="neu-btn neu-btn-primary">
                  Create Bunch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
