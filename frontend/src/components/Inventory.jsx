import React, { useState } from 'react';
import { Search, Filter, Edit2, Trash2, Copy, FolderPlus, CheckSquare, Square, X, FolderKanban, Calendar, ArrowUpDown, Clock } from 'lucide-react';

export default function Inventory({
  questions = [],
  bunches = [],
  onDeleteQuestion,
  onEditQuestion,
  onOpenAddModal,
  onBatchDelete,
  onBatchCopy,
  onBatchAddToBunch
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  
  const [sortOrder, setSortOrder] = useState('recent');
  const [dateMode, setDateMode] = useState('all');
  const [specificDate, setSpecificDate] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [selectedIds, setSelectedIds] = useState([]);
  const [showBunchPickerModal, setShowBunchPickerModal] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const getCreatedDateStr = (createdAtStr) => {
    if (!createdAtStr) return '';
    try {
      const d = new Date(createdAtStr);
      return d.toISOString().split('T')[0];
    } catch (e) {
      return '';
    }
  };

  const filteredQuestions = questions.filter(q => {
    const matchesSearch = q.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          q.answer.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'all' || q.type === filterType;

    let matchesDate = true;
    const cardDateStr = getCreatedDateStr(q.created_at);
    const now = new Date();

    if (dateMode === 'today') {
      const todayStr = now.toISOString().split('T')[0];
      matchesDate = cardDateStr === todayStr;
    } else if (dateMode === '7days') {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(now.getDate() - 7);
      const cardDate = new Date(q.created_at);
      matchesDate = cardDate >= sevenDaysAgo;
    } else if (dateMode === '30days') {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(now.getDate() - 30);
      const cardDate = new Date(q.created_at);
      matchesDate = cardDate >= thirtyDaysAgo;
    } else if (dateMode === 'specific' && specificDate) {
      matchesDate = cardDateStr === specificDate;
    } else if (dateMode === 'range' && startDate && endDate) {
      matchesDate = cardDateStr >= startDate && cardDateStr <= endDate;
    }

    return matchesSearch && matchesType && matchesDate;
  }).sort((a, b) => {
    if (sortOrder === 'recent') {
      return new Date(b.created_at || b.id) - new Date(a.created_at || a.id);
    } else if (sortOrder === 'oldest') {
      return new Date(a.created_at || a.id) - new Date(b.created_at || b.id);
    } else if (sortOrder === 'accuracy_desc') {
      return (b.accuracy_pct || 0) - (a.accuracy_pct || 0);
    } else if (sortOrder === 'accuracy_asc') {
      return (a.accuracy_pct || 0) - (b.accuracy_pct || 0);
    }
    return 0;
  });

  const toggleSelectCard = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === filteredQuestions.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredQuestions.map(q => q.id));
    }
  };

  const handleExecuteBatchDelete = () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedIds.length} selected question(s) permanently?`)) return;
    onBatchDelete(selectedIds);
    setSelectedIds([]);
  };

  const handleExecuteBatchCopy = () => {
    if (selectedIds.length === 0) return;
    onBatchCopy(selectedIds);
    setSelectedIds([]);
  };

  const handleExecuteBatchAddToBunch = (bunchId) => {
    if (selectedIds.length === 0 || !bunchId) return;
    onBatchAddToBunch(bunchId, selectedIds);
    setShowBunchPickerModal(false);
    setSelectedIds([]);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Action & Search Bar */}
      <div className="neu-card" style={{ padding: '20px 28px', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        {/* Search Field */}
        <div style={{ flex: 1, minWidth: '260px', position: 'relative' }}>
          <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search questions, keywords, or answers..."
            className="neu-input"
            style={{ paddingLeft: '46px' }}
          />
        </div>

        {/* Filter Pills */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <Filter size={16} color="var(--text-muted)" />
          {[
            { id: 'all', label: 'All Cards' },
            { id: 'qa', label: 'Q&A' },
            { id: 'mcq', label: 'MCQ' },
            { id: 'fill_blank', label: 'Fill Blanks' }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilterType(f.id)}
              className={`neu-btn ${filterType === f.id ? 'active' : ''}`}
              style={{
                padding: '8px 16px',
                fontSize: '0.85rem',
                borderRadius: 'var(--radius-full)',
                background: filterType === f.id ? 'linear-gradient(135deg, var(--accent-orange), #d1563b)' : 'transparent',
                color: filterType === f.id ? '#ffffff' : 'var(--text-secondary)'
              }}
            >
              {f.label}
            </button>
          ))}

          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className={`neu-btn ${showAdvancedFilters ? 'active' : ''}`}
            style={{ borderRadius: 'var(--radius-full)', padding: '8px 16px', fontSize: '0.85rem' }}
          >
            <Calendar size={16} /> Date & Sorting Filter
          </button>
        </div>

        {/* EXACT PEARL BUTTON FOR ADD CARD */}
        <button
          onClick={onOpenAddModal}
          className="pearl-uiverse-btn"
          title="Add New Card"
        >
          <div className="wrap" style={{ padding: '8px 20px', fontSize: '0.88rem' }}>
            <p>
              <span>✧</span>
              <span>✦</span>
              + Add Card
            </p>
          </div>
        </button>
      </div>

      {/* ADVANCED DATE & SORTING FILTER PANEL */}
      {showAdvancedFilters && (
        <div className="neu-card" style={{
          padding: '24px 28px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          background: 'linear-gradient(145deg, var(--bg-card), var(--bg-card-hover))',
          animation: 'fadeIn 0.3s ease'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <span style={{ fontWeight: '700', fontSize: '0.9rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ArrowUpDown size={16} color="var(--accent-orange)" /> Sort By:
              </span>
              {[
                { id: 'recent', label: 'Recent (Newest First)' },
                { id: 'oldest', label: 'Oldest First' },
                { id: 'accuracy_desc', label: 'High Accuracy' },
                { id: 'accuracy_asc', label: 'Low Accuracy' }
              ].map(s => (
                <button
                  key={s.id}
                  onClick={() => setSortOrder(s.id)}
                  className={`neu-btn ${sortOrder === s.id ? 'active' : ''}`}
                  style={{
                    padding: '6px 14px',
                    fontSize: '0.82rem',
                    borderRadius: 'var(--radius-full)',
                    background: sortOrder === s.id ? 'linear-gradient(135deg, var(--accent-orange), #d1563b)' : 'var(--bg-card)',
                    color: sortOrder === s.id ? '#ffffff' : 'var(--text-secondary)'
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <button onClick={() => setShowAdvancedFilters(false)} className="neu-btn" style={{ padding: '6px', borderRadius: '50%' }}>
              <X size={16} />
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', paddingTop: '16px', borderTop: '1px solid rgba(0,0,0,0.05)' }}>
            <span style={{ fontWeight: '700', fontSize: '0.9rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={16} color="var(--accent-orange)" /> Date Filter:
            </span>

            {[
              { id: 'all', label: 'All Time' },
              { id: 'today', label: 'Today' },
              { id: '7days', label: 'Last 7 Days' },
              { id: '30days', label: 'Last 30 Days' },
              { id: 'specific', label: 'Single Date' },
              { id: 'range', label: 'Date Range' }
            ].map(d => (
              <button
                key={d.id}
                onClick={() => setDateMode(d.id)}
                className={`neu-btn ${dateMode === d.id ? 'active' : ''}`}
                style={{
                  padding: '6px 14px',
                  fontSize: '0.82rem',
                  borderRadius: 'var(--radius-full)',
                  background: dateMode === d.id ? 'linear-gradient(135deg, #a855f7, #6366f1)' : 'var(--bg-card)',
                  color: dateMode === d.id ? '#ffffff' : 'var(--text-secondary)',
                  border: 'none'
                }}
              >
                {d.label}
              </button>
            ))}
          </div>

          {dateMode === 'specific' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '4px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Select Date:</span>
              <input
                type="date"
                value={specificDate}
                onChange={(e) => setSpecificDate(e.target.value)}
                className="neu-input"
                style={{ maxWidth: '220px', padding: '8px 14px' }}
              />
              {specificDate && (
                <button onClick={() => setSpecificDate('')} className="neu-btn" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                  Clear
                </button>
              )}
            </div>
          )}

          {dateMode === 'range' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', marginTop: '4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>From:</span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="neu-input"
                  style={{ maxWidth: '200px', padding: '8px 14px' }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>To:</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="neu-input"
                  style={{ maxWidth: '200px', padding: '8px 14px' }}
                />
              </div>

              {(startDate || endDate) && (
                <button onClick={() => { setStartDate(''); setEndDate(''); }} className="neu-btn" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                  Clear Range
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* FLOATING BULK ACTIONS TOOLBAR */}
      {selectedIds.length > 0 && (
        <div className="neu-card" style={{
          padding: '16px 28px',
          display: 'flex',
          justify: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          background: 'linear-gradient(135deg, var(--bg-card), var(--bg-card-hover))',
          border: '2px solid var(--accent-orange)',
          animation: 'fadeIn 0.3s ease'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button onClick={handleSelectAll} className="neu-btn" style={{ padding: '6px 14px', fontSize: '0.85rem' }}>
              {selectedIds.length === filteredQuestions.length ? <CheckSquare size={16} color="var(--accent-orange)" /> : <Square size={16} />}
              <span>{selectedIds.length === filteredQuestions.length ? 'Deselect All' : 'Select All'}</span>
            </button>

            <span className="pearl-badge" style={{ fontSize: '0.9rem', color: 'var(--accent-orange)', fontWeight: '700' }}>
              {selectedIds.length} Card{selectedIds.length > 1 ? 's' : ''} Selected
            </span>
          </div>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={handleExecuteBatchCopy}
              className="neu-btn"
              style={{ borderRadius: 'var(--radius-full)', padding: '8px 18px', fontSize: '0.85rem' }}
              title="Duplicate all selected cards"
            >
              <Copy size={16} /> Copy All ({selectedIds.length})
            </button>

            <button
              onClick={() => setShowBunchPickerModal(true)}
              className="neu-btn"
              style={{ borderRadius: 'var(--radius-full)', padding: '8px 18px', fontSize: '0.85rem', background: 'linear-gradient(135deg, #a855f7, #6366f1)', color: '#fff', border: 'none' }}
              title="Add all selected cards to a custom deck bunch"
            >
              <FolderPlus size={16} /> Add to Bunch ({selectedIds.length})
            </button>

            <button
              onClick={handleExecuteBatchDelete}
              className="neu-btn"
              style={{ borderRadius: 'var(--radius-full)', padding: '8px 18px', fontSize: '0.85rem', color: 'var(--accent-orange)' }}
              title="Permanently delete all selected cards"
            >
              <Trash2 size={16} /> Delete All ({selectedIds.length})
            </button>

            <button onClick={() => setSelectedIds([])} className="neu-btn" style={{ padding: '8px', borderRadius: '50%' }} title="Clear Selection">
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Cards Grid */}
      {filteredQuestions.length === 0 ? (
        <div className="neu-card" style={{ padding: '60px', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📦</div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-primary)' }}>No Flashcards Match Your Filters</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>
            {searchTerm || dateMode !== 'all' ? 'Try adjusting your date range or search keywords.' : 'Click "+ Add Card" to create your first question.'}
          </p>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '24px'
        }}>
          {filteredQuestions.map((q) => {
            const isSelected = selectedIds.includes(q.id);
            return (
              <div
                key={q.id}
                onClick={() => toggleSelectCard(q.id)}
                className="neu-card"
                style={{
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  justify: 'space-between',
                  position: 'relative',
                  cursor: 'pointer',
                  border: isSelected ? '2px solid var(--accent-orange)' : 'var(--card-border)',
                  boxShadow: isSelected ? '0 0 0 4px rgba(224, 109, 83, 0.2)' : 'var(--neu-card)'
                }}
              >
                <div>
                  {/* Card Header & Checkbox */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', color: isSelected ? 'var(--accent-orange)' : 'var(--text-muted)' }}>
                        {isSelected ? <CheckSquare size={20} color="var(--accent-orange)" /> : <Square size={20} />}
                      </div>

                      <span style={{ fontSize: '1.4rem' }}>{q.emoji || '💡'}</span>
                      <span className="pearl-badge" style={{ textTransform: 'uppercase', fontSize: '0.7rem' }}>
                        {q.type === 'mcq' ? 'MCQ' : q.type === 'fill_blank' ? 'Fill Blank' : 'Q&A'}
                      </span>
                    </div>

                    {/* Accuracy Badge */}
                    <div style={{
                      fontSize: '0.8rem',
                      fontWeight: '700',
                      padding: '4px 10px',
                      borderRadius: 'var(--radius-full)',
                      background: q.accuracy_pct >= 70 ? 'rgba(78, 166, 133, 0.15)' : q.accuracy_pct >= 30 ? 'rgba(232, 184, 109, 0.15)' : 'rgba(224, 109, 83, 0.15)',
                      color: q.accuracy_pct >= 70 ? 'var(--accent-mint)' : q.accuracy_pct >= 30 ? 'var(--accent-gold)' : 'var(--accent-orange)'
                    }}>
                      {q.total_attempts === 0 ? 'New Card' : `${q.accuracy_pct}% Acc`}
                    </div>
                  </div>

                  {/* Title */}
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '10px', lineHeight: '1.4' }}>
                    {q.title}
                  </h3>

                  {/* Image Preview */}
                  {q.image_url && (
                    <div style={{ width: '100%', height: '140px', borderRadius: 'var(--radius-md)', overflow: 'hidden', marginBottom: '12px' }}>
                      <img src={q.image_url} alt={q.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  )}

                  {/* Answer Preview */}
                  <div style={{
                    background: 'var(--bg-inset)',
                    boxShadow: 'var(--neu-pressed)',
                    borderRadius: 'var(--radius-md)',
                    padding: '12px 14px',
                    fontSize: '0.88rem',
                    color: 'var(--text-secondary)',
                    marginTop: '8px'
                  }}>
                    <strong style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                      ANSWER:
                    </strong>
                    {q.answer}
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div
                  style={{
                    display: 'flex',
                    justify: 'space-between',
                    alignItems: 'center',
                    marginTop: '20px',
                    paddingTop: '14px',
                    borderTop: '1px solid rgba(0,0,0,0.05)'
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600' }}>
                    {getCreatedDateStr(q.created_at) ? `Added: ${getCreatedDateStr(q.created_at)}` : `${q.total_attempts || 0} Attempts`}
                  </span>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => onEditQuestion(q)}
                      className="neu-btn"
                      style={{ padding: '8px', borderRadius: '50%' }}
                      title="Edit Question"
                    >
                      <Edit2 size={16} color="var(--text-secondary)" />
                    </button>
                    <button
                      onClick={() => onDeleteQuestion(q.id)}
                      className="neu-btn"
                      style={{ padding: '8px', borderRadius: '50%' }}
                      title="Delete Question"
                    >
                      <Trash2 size={16} color="var(--accent-orange)" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* BATCH ADD TO BUNCH MODAL */}
      {showBunchPickerModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9990, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div className="neu-card" style={{ width: '100%', maxWidth: '440px', padding: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FolderKanban size={20} color="var(--accent-orange)" /> Select Bunch Deck
              </h3>
              <button onClick={() => setShowBunchPickerModal(false)} className="neu-btn" style={{ padding: '6px', borderRadius: '50%' }}>
                <X size={16} />
              </button>
            </div>

            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Add <strong>{selectedIds.length} selected card(s)</strong> directly to a custom deck:
            </p>

            {bunches.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                No custom bunches created yet. Create a bunch deck first!
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '240px', overflowY: 'auto' }}>
                {bunches.map(b => (
                  <button
                    key={b.id}
                    onClick={() => handleExecuteBatchAddToBunch(b.id)}
                    className="neu-btn"
                    style={{
                      width: '100%',
                      justify: 'space-between',
                      padding: '12px 18px',
                      borderRadius: 'var(--radius-md)',
                      borderLeft: `5px solid ${b.color || 'var(--accent-orange)'}`
                    }}
                  >
                    <span style={{ fontWeight: '700' }}>{b.name}</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{b.question_count} cards</span>
                  </button>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button onClick={() => setShowBunchPickerModal(false)} className="neu-btn">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
