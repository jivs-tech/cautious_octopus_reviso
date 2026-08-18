import React, { useState, useEffect } from 'react';
import { X, Image, Smile, Plus, Trash2, CheckCircle2, Save } from 'lucide-react';

const EMOJI_OPTIONS = ['💡', '🧠', '🔬', '🧪', '🪐', '🌱', '🎨', '📚', '⚡', '💻', '🔥', '🎯', '🚀', '📐', '🧬'];

export default function QuestionModal({ isOpen, onClose, onSave, editingQuestion = null, bunches = [] }) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState('qa');
  const [answer, setAnswer] = useState('');
  const [options, setOptions] = useState(['', '', '', '']);
  const [emoji, setEmoji] = useState('💡');
  const [imageUrl, setImageUrl] = useState('');
  const [selectedBunchId, setSelectedBunchId] = useState('');

  useEffect(() => {
    if (editingQuestion) {
      setTitle(editingQuestion.title || '');
      setType(editingQuestion.type || 'qa');
      setAnswer(editingQuestion.answer || '');
      setOptions(editingQuestion.options && editingQuestion.options.length > 0 ? editingQuestion.options : ['', '', '', '']);
      setEmoji(editingQuestion.emoji || '💡');
      setImageUrl(editingQuestion.image_url || '');
    } else {
      setTitle('');
      setType('qa');
      setAnswer('');
      setOptions(['', '', '', '']);
      setEmoji('💡');
      setImageUrl('');
      setSelectedBunchId('');
    }
  }, [editingQuestion, isOpen]);

  if (!isOpen) return null;

  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const addOptionField = () => {
    setOptions([...options, '']);
  };

  const removeOptionField = (index) => {
    setOptions(options.filter((_, i) => i !== index));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('http://localhost:5000/api/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.imageUrl) {
        setImageUrl(data.imageUrl);
      }
    } catch (err) {
      console.error('Image upload failed', err);
      setImageUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (!title.trim() || !answer.trim()) return;

    const payload = {
      title,
      type,
      answer,
      options: type === 'mcq' ? options.filter(o => o.trim() !== '') : null,
      emoji,
      image_url: imageUrl || null,
      bunch_id: selectedBunchId || null
    };

    onSave(payload, editingQuestion ? editingQuestion.id : null);
    onClose();
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 9990,
      background: 'rgba(0, 0, 0, 0.45)',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      alignItems: 'center',
      justify: 'center',
      padding: '24px'
    }}>
      {/* Centered Modal Card */}
      <div className="neu-card" style={{
        width: '100%',
        maxWidth: '680px',
        maxHeight: '88vh',
        overflowY: 'auto',
        padding: '36px',
        background: 'var(--bg-card)',
        position: 'relative',
        margin: 'auto'
      }}>
        {/* Header with 5-Letter Spacing to Button */}
        <div style={{
          display: 'flex',
          justify: 'space-between',
          alignItems: 'center',
          marginBottom: '28px',
          paddingBottom: '16px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          gap: '24px' /* 5 Letters width space */
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <span style={{ fontSize: '1.8rem' }}>{emoji}</span>
            <h2 style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--text-primary)', letterSpacing: '0.04em' }}>
              {editingQuestion ? 'Edit Flashcard' : 'Create New Flashcard'}
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' /* 5 Letters space between top buttons */ }}>
            {/* TOP-RIGHT QUICK SAVE BUTTON */}
            <button
              type="button"
              onClick={handleSubmit}
              className="neu-btn neu-btn-primary"
              style={{ borderRadius: 'var(--radius-full)', padding: '8px 22px', fontSize: '0.85rem', letterSpacing: '0.04em' }}
              title="Quick Save Card"
            >
              <Save size={16} />
              <span>{editingQuestion ? 'Update' : 'Save Question'}</span>
            </button>

            <button onClick={onClose} className="neu-btn" style={{ padding: '8px', borderRadius: '50%' }}>
              <X size={20} color="var(--text-secondary)" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          {/* Question Format Toggle */}
          <div>
            <label style={{ display: 'block', fontWeight: '700', fontSize: '0.9rem', marginBottom: '10px', color: 'var(--text-secondary)', letterSpacing: '0.04em' }}>
              Question Format
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px' }}>
              {[
                { id: 'qa', label: 'Q&A Card', desc: 'Flip to see answer' },
                { id: 'mcq', label: 'MCQ Quiz', desc: 'Multiple choices' },
                { id: 'fill_blank', label: 'Fill in Blank', desc: 'Type exact answer' }
              ].map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setType(t.id)}
                  className={`neu-btn ${type === t.id ? 'active' : ''}`}
                  style={{
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    padding: '14px',
                    borderRadius: 'var(--radius-md)',
                    border: type === t.id ? '2px solid var(--accent-orange)' : 'none',
                    letterSpacing: '0.03em'
                  }}
                >
                  <span style={{ fontWeight: '700', fontSize: '0.9rem', letterSpacing: '0.03em' }}>{t.label}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>{t.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Title / Question Text */}
          <div>
            <label style={{ display: 'block', fontWeight: '700', fontSize: '0.9rem', marginBottom: '10px', color: 'var(--text-secondary)', letterSpacing: '0.04em' }}>
              Question Title / Prompt
            </label>
            <textarea
              required
              rows={3}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. What is the speed of light in vacuum?"
              className="neu-input"
              style={{ resize: 'vertical', letterSpacing: '0.02em', lineHeight: '1.5' }}
            />
          </div>

          {/* MCQ Options Field */}
          {type === 'mcq' && (
            <div>
              <label style={{ display: 'block', fontWeight: '700', fontSize: '0.9rem', marginBottom: '10px', color: 'var(--text-secondary)', letterSpacing: '0.04em' }}>
                Multiple Choice Options (Select radio for correct answer)
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {options.map((opt, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '20px' /* 5 Letters space */ }}>
                    <input
                      type="radio"
                      name="correctChoice"
                      checked={answer === opt && opt.trim() !== ''}
                      onChange={() => setAnswer(opt)}
                      style={{ accentColor: 'var(--accent-orange)', width: '18px', height: '18px', cursor: 'pointer' }}
                    />
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => handleOptionChange(idx, e.target.value)}
                      placeholder={`Option ${idx + 1}`}
                      className="neu-input"
                      style={{ letterSpacing: '0.02em' }}
                    />
                    {options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeOptionField(idx)}
                        className="neu-btn"
                        style={{ padding: '10px', borderRadius: '50%' }}
                      >
                        <Trash2 size={16} color="var(--accent-orange)" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={addOptionField}
                className="neu-btn"
                style={{ marginTop: '12px', padding: '10px 18px', fontSize: '0.85rem', letterSpacing: '0.03em' }}
              >
                <Plus size={16} /> Add Option
              </button>
            </div>
          )}

          {/* Answer Field */}
          {type !== 'mcq' && (
            <div>
              <label style={{ display: 'block', fontWeight: '700', fontSize: '0.9rem', marginBottom: '10px', color: 'var(--text-secondary)', letterSpacing: '0.04em' }}>
                {type === 'fill_blank' ? 'Correct Word / Phrase to Fill' : 'Full Answer Description'}
              </label>
              <textarea
                required
                rows={type === 'fill_blank' ? 1 : 3}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder={type === 'fill_blank' ? 'e.g. NaCl' : 'Enter detailed answer explanation...'}
                className="neu-input"
                style={{ letterSpacing: '0.02em', lineHeight: '1.5' }}
              />
            </div>
          )}

          {/* SAVE BUTTON DIRECTLY AFTER ANSWER ENDS WITH 5 LETTERS SPACE (24px GAP) */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justify: 'space-between',
            background: 'var(--bg-inset)',
            padding: '16px 24px',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--neu-pressed)',
            marginTop: '4px',
            gap: '24px' /* 5 Letters width space between text and button */
          }}>
            <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)', fontWeight: '600', letterSpacing: '0.04em' }}>
              Finished writing answer? &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
            </span>
            <button
              type="button"
              onClick={handleSubmit}
              className="neu-btn neu-btn-primary"
              style={{ borderRadius: 'var(--radius-full)', padding: '10px 24px', fontSize: '0.9rem', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}
            >
              <CheckCircle2 size={18} />
              <span>Save Question Now</span>
            </button>
          </div>

          {/* Emoji Selector */}
          <div>
            <label style={{ display: 'block', fontWeight: '700', fontSize: '0.9rem', marginBottom: '10px', color: 'var(--text-secondary)', letterSpacing: '0.04em' }}>
              Choose Card Icon / Emoji (Optional)
            </label>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {EMOJI_OPTIONS.map(e => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setEmoji(e)}
                  className={`neu-btn ${emoji === e ? 'active' : ''}`}
                  style={{
                    padding: '8px 14px',
                    fontSize: '1.2rem',
                    borderRadius: 'var(--radius-sm)',
                    border: emoji === e ? '2px solid var(--accent-orange)' : 'none'
                  }}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          {/* Image Attachment */}
          <div>
            <label style={{ display: 'block', fontWeight: '700', fontSize: '0.9rem', marginBottom: '10px', color: 'var(--text-secondary)', letterSpacing: '0.04em' }}>
              Image Attachment (Optional)
            </label>
            <div style={{ display: 'flex', gap: '20px' /* 5 Letters space between URL field and button */ }}>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Paste image URL (https://...)"
                className="neu-input"
                style={{ letterSpacing: '0.02em' }}
              />
              <label className="neu-btn" style={{ padding: '12px 22px', cursor: 'pointer', whiteSpace: 'nowrap', letterSpacing: '0.03em' }}>
                <Image size={18} /> Upload
                <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
              </label>
            </div>
            {imageUrl && (
              <div style={{ marginTop: '12px', position: 'relative', width: '120px', height: '80px', borderRadius: '12px', overflow: 'hidden' }}>
                <img src={imageUrl} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  style={{
                    position: 'absolute', top: '4px', right: '4px', background: 'rgba(0,0,0,0.6)', color: 'white', border: 'none', borderRadius: '50%', padding: '4px', cursor: 'pointer'
                  }}
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>

          {/* Add to Custom Bunch Option */}
          {bunches.length > 0 && !editingQuestion && (
            <div>
              <label style={{ display: 'block', fontWeight: '700', fontSize: '0.9rem', marginBottom: '10px', color: 'var(--text-secondary)', letterSpacing: '0.04em' }}>
                Add to Bunch Deck (Optional)
              </label>
              <select
                value={selectedBunchId}
                onChange={(e) => setSelectedBunchId(e.target.value)}
                className="neu-input"
                style={{ cursor: 'pointer', letterSpacing: '0.03em' }}
              >
                <option value="">None (Add to General Inventory)</option>
                {bunches.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
          )}

          {/* Footer Buttons with 5 Letters Space */}
          <div style={{
            display: 'flex',
            justify: 'flex-end',
            gap: '24px', /* 5 Letters width space between Cancel & Save */
            marginTop: '12px',
            paddingTop: '18px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)'
          }}>
            <button type="button" onClick={onClose} className="neu-btn" style={{ letterSpacing: '0.04em' }}>
              Cancel
            </button>
            <button type="submit" className="neu-btn neu-btn-primary" style={{ letterSpacing: '0.04em' }}>
              <CheckCircle2 size={18} />
              <span>{editingQuestion ? 'Update Question' : 'Save Question'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
