import React, { useState, useEffect } from 'react';
import { ThumbsUp, ThumbsDown, RotateCw, CheckCircle2, XCircle, ArrowRight, Award, RefreshCw, Infinity as InfinityIcon, LogOut } from 'lucide-react';
import confetti from 'canvas-confetti';
import TruckLoader from './TruckLoader';

export default function RevisionSession({
  deckName = 'All Cards',
  questions = [],
  onLogAttempt,
  onCompleteSession,
  onCancel,
  isInfinityMode = false
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionWrong, setSessionWrong] = useState(0);
  
  // Infinity Mode States
  const [cardsPracticed, setCardsPracticed] = useState(0);
  const [loopCount, setLoopCount] = useState(1);

  // MCQ state
  const [selectedOption, setSelectedOption] = useState(null);
  const [hasAnsweredMcq, setHasAnsweredMcq] = useState(false);

  // Fill in blank state
  const [userFillInput, setUserFillInput] = useState('');
  const [hasSubmittedFill, setHasSubmittedFill] = useState(false);
  const [isFillCorrect, setIsFillCorrect] = useState(false);

  const [isFinished, setIsFinished] = useState(false);

  const currentCard = questions[currentIndex] || null;
  const totalCards = questions.length;
  
  // In Infinity Mode, progress bar shows progress through current loop pass
  const progressPct = totalCards > 0 ? (((currentIndex + 1) / totalCards) * 100) : 0;
  
  const totalSessionAttempts = sessionCorrect + sessionWrong;
  const sessionAccuracy = totalSessionAttempts > 0 ? Math.round((sessionCorrect / totalSessionAttempts) * 100) : 100;

  useEffect(() => {
    setIsFlipped(false);
    setSelectedOption(null);
    setHasAnsweredMcq(false);
    setUserFillInput('');
    setHasSubmittedFill(false);
    setIsFillCorrect(false);
  }, [currentIndex]);

  const handleNextCard = () => {
    setCardsPracticed(prev => prev + 1);

    if (currentIndex + 1 < totalCards) {
      setCurrentIndex(prev => prev + 1);
    } else {
      // Reached the end of the deck
      if (isInfinityMode) {
        // Continuous Infinity Loop: Restart deck loop
        setLoopCount(prev => prev + 1);
        setCurrentIndex(0);
      } else {
        // Standard Session: Finish deck
        setIsFinished(true);
        try {
          confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        } catch (e) {}
      }
    }
  };

  const handleRating = (isCorrect) => {
    if (!currentCard) return;
    if (isCorrect) {
      setSessionCorrect(prev => prev + 1);
    } else {
      setSessionWrong(prev => prev + 1);
    }
    onLogAttempt(currentCard.id, isCorrect ? 1 : 0);
    handleNextCard();
  };

  const handleMcqSelect = (opt) => {
    if (hasAnsweredMcq || !currentCard) return;
    setSelectedOption(opt);
    setHasAnsweredMcq(true);

    const isCorrect = opt.trim().toLowerCase() === currentCard.answer.trim().toLowerCase();
    if (isCorrect) {
      setSessionCorrect(prev => prev + 1);
    } else {
      setSessionWrong(prev => prev + 1);
    }
    onLogAttempt(currentCard.id, isCorrect ? 1 : 0);
  };

  const handleFillSubmit = (e) => {
    e.preventDefault();
    if (hasSubmittedFill || !userFillInput.trim() || !currentCard) return;

    const isCorrect = userFillInput.trim().toLowerCase() === currentCard.answer.trim().toLowerCase();
    setIsFillCorrect(isCorrect);
    setHasSubmittedFill(true);

    if (isCorrect) {
      setSessionCorrect(prev => prev + 1);
    } else {
      setSessionWrong(prev => prev + 1);
    }
    onLogAttempt(currentCard.id, isCorrect ? 1 : 0);
  };

  const handleUserExitInfinity = () => {
    setIsFinished(true);
    try {
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.5 } });
    } catch (e) {}
  };

  if (!questions || questions.length === 0) {
    return (
      <div className="neu-card" style={{ padding: '60px', textAlign: 'center', maxWidth: '560px', margin: '40px auto' }}>
        <h3 style={{ fontSize: '1.4rem', fontWeight: '800', marginBottom: '10px' }}>No Cards to Revise</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
          This deck is currently empty. Add questions to start revising!
        </p>
        <button onClick={onCancel} className="neu-btn neu-btn-primary">
          Back to Dashboard
        </button>
      </div>
    );
  }

  if (isFinished) {
    return (
      <div className="neu-card" style={{
        maxWidth: '580px', margin: '30px auto', padding: '40px 32px',
        textAlign: 'center', background: 'linear-gradient(145deg, var(--bg-card), var(--bg-card-hover))'
      }}>
        <div style={{
          width: '80px', height: '80px', borderRadius: '50%', margin: '0 auto 20px',
          background: isInfinityMode ? 'linear-gradient(135deg, #a855f7, #6366f1)' : 'linear-gradient(135deg, var(--accent-mint), var(--accent-gold))',
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white',
          boxShadow: 'var(--neu-flat)'
        }}>
          {isInfinityMode ? <InfinityIcon size={44} /> : <Award size={44} />}
        </div>

        <h2 style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '6px' }}>
          {isInfinityMode ? 'Infinity Session Concluded! ♾️' : 'Revision Session Complete! 🎉'}
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '28px' }}>
          Deck: <strong>{deckName}</strong> {isInfinityMode && `(Looped ${loopCount} Pass${loopCount > 1 ? 'es' : ''})`}
        </p>

        {/* Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: isInfinityMode ? 'repeat(4, 1fr)' : 'repeat(3, 1fr)', gap: '12px', marginBottom: '32px' }}>
          {isInfinityMode && (
            <div style={{ background: 'var(--bg-inset)', padding: '14px', borderRadius: 'var(--radius-md)', boxShadow: 'var(--neu-pressed)' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: '700', color: 'var(--text-muted)' }}>PRACTICED</span>
              <div style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--text-primary)', marginTop: '4px' }}>
                {cardsPracticed}
              </div>
            </div>
          )}

          <div style={{ background: 'var(--bg-inset)', padding: '14px', borderRadius: 'var(--radius-md)', boxShadow: 'var(--neu-pressed)' }}>
            <span style={{ fontSize: '0.7rem', fontWeight: '700', color: 'var(--text-muted)' }}>ACCURACY</span>
            <div style={{ fontSize: '1.6rem', fontWeight: '800', color: sessionAccuracy >= 70 ? 'var(--accent-mint)' : 'var(--accent-orange)', marginTop: '4px' }}>
              {sessionAccuracy}%
            </div>
          </div>

          <div style={{ background: 'var(--bg-inset)', padding: '14px', borderRadius: 'var(--radius-md)', boxShadow: 'var(--neu-pressed)' }}>
            <span style={{ fontSize: '0.7rem', fontWeight: '700', color: 'var(--text-muted)' }}>CORRECT</span>
            <div style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--accent-mint)', marginTop: '4px' }}>
              👍 {sessionCorrect}
            </div>
          </div>

          <div style={{ background: 'var(--bg-inset)', padding: '14px', borderRadius: 'var(--radius-md)', boxShadow: 'var(--neu-pressed)' }}>
            <span style={{ fontSize: '0.7rem', fontWeight: '700', color: 'var(--text-muted)' }}>WRONG</span>
            <div style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--accent-orange)', marginTop: '4px' }}>
              👎 {sessionWrong}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '14px', justifyContent: 'center' }}>
          <button
            onClick={() => {
              setCurrentIndex(0);
              setSessionCorrect(0);
              setSessionWrong(0);
              setCardsPracticed(0);
              setLoopCount(1);
              setIsFinished(false);
            }}
            className="neu-btn"
          >
            <RefreshCw size={18} /> Revise Again
          </button>

          <button onClick={onCompleteSession} className="neu-btn neu-btn-primary">
            Done & Return
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', maxWidth: '680px', margin: '0 auto' }}>
      {/* Header Info */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span style={{ fontSize: '0.8rem', fontWeight: '700', color: isInfinityMode ? '#a855f7' : 'var(--text-muted)', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '6px' }}>
            {isInfinityMode && <InfinityIcon size={16} />}
            {isInfinityMode ? 'INFINITY REVISION (CONTINUOUS LOOP)' : 'REVISING DECK'}
          </span>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--text-primary)' }}>
            {deckName}
          </h2>
        </div>

        {isInfinityMode ? (
          <button
            onClick={handleUserExitInfinity}
            className="neu-btn neu-btn-primary"
            style={{ padding: '8px 18px', fontSize: '0.85rem' }}
          >
            <LogOut size={16} /> Exit Infinity Mode
          </button>
        ) : (
          <button onClick={onCancel} className="neu-btn" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
            Exit Revision
          </button>
        )}
      </div>

      {/* Uiverse Animated Truck Loader & Progress Bar */}
      <TruckLoader 
        progress={progressPct} 
        accuracy={sessionAccuracy} 
        statusText={
          isInfinityMode 
            ? `♾️ Infinity Loop #${loopCount} • Card ${currentIndex + 1} of ${totalCards} (Practiced: ${cardsPracticed})` 
            : `Card ${currentIndex + 1} of ${totalCards}`
        } 
      />

      {/* FLASHCARD CONTAINER */}
      <div className="neu-card" style={{
        padding: '36px 32px', minHeight: '340px', display: 'flex', flexDirection: 'column',
        justify: 'space-between', position: 'relative',
        background: 'linear-gradient(145deg, var(--bg-card), var(--bg-card-hover))'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '1.8rem' }}>{currentCard.emoji || '💡'}</span>
            <span className="pearl-badge" style={{ textTransform: 'uppercase', fontSize: '0.75rem' }}>
              {currentCard.type === 'mcq' ? 'Multiple Choice' : currentCard.type === 'fill_blank' ? 'Fill in Blank' : 'Q&A Flashcard'}
            </span>
          </div>

          <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-muted)' }}>
            Overall Acc: {currentCard.accuracy_pct}%
          </span>
        </div>

        <div style={{ margin: '20px 0' }}>
          <h3 style={{ fontSize: '1.35rem', fontWeight: '800', color: 'var(--text-primary)', lineHeight: '1.4', marginBottom: '14px' }}>
            {currentCard.title}
          </h3>

          {currentCard.image_url && (
            <div style={{ width: '100%', maxHeight: '200px', borderRadius: 'var(--radius-md)', overflow: 'hidden', marginBottom: '16px' }}>
              <img src={currentCard.image_url} alt="Attachment" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          )}
        </div>

        {/* Q&A Format */}
        {currentCard.type === 'qa' && (
          <div>
            {!isFlipped ? (
              <button
                onClick={() => setIsFlipped(true)}
                className="neu-btn neu-btn-primary"
                style={{ width: '100%', padding: '16px', borderRadius: 'var(--radius-md)', fontSize: '1.05rem', justifyContent: 'center' }}
              >
                <RotateCw size={20} /> Tap to Reveal Answer
              </button>
            ) : (
              <div style={{ animation: 'fadeIn 0.3s ease' }}>
                <div style={{
                  background: 'var(--bg-inset)', boxShadow: 'var(--neu-pressed)',
                  borderRadius: 'var(--radius-md)', padding: '20px', fontSize: '1.05rem',
                  color: 'var(--text-primary)', marginBottom: '24px', lineHeight: '1.5'
                }}>
                  <strong style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                    ANSWER:
                  </strong>
                  {currentCard.answer}
                </div>

                <div style={{ display: 'flex', gap: '16px' }}>
                  <button
                    onClick={() => handleRating(false)}
                    className="neu-btn"
                    style={{
                      flex: 1, padding: '14px', borderRadius: 'var(--radius-md)', justifyContent: 'center',
                      color: 'var(--accent-orange)', fontWeight: '700'
                    }}
                  >
                    <ThumbsDown size={22} /> Got It Wrong
                  </button>

                  <button
                    onClick={() => handleRating(true)}
                    className="neu-btn neu-btn-primary"
                    style={{ flex: 1, padding: '14px', borderRadius: 'var(--radius-md)', justifyContent: 'center', fontWeight: '700' }}
                  >
                    <ThumbsUp size={22} /> Got It Right!
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* MCQ Format */}
        {currentCard.type === 'mcq' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {currentCard.options.map((opt, idx) => {
              const isSelected = selectedOption === opt;
              const isCorrect = opt.trim().toLowerCase() === currentCard.answer.trim().toLowerCase();
              
              let btnStyle = {
                width: '100%', padding: '14px 20px', justifyContent: 'space-between',
                borderRadius: 'var(--radius-md)', fontSize: '0.95rem'
              };

              if (hasAnsweredMcq) {
                if (isCorrect) {
                  btnStyle = { ...btnStyle, border: '2px solid #10b981' };
                } else if (isSelected && !isCorrect) {
                  btnStyle = { ...btnStyle, border: '2px solid #ef4444' };
                }
              }

              return (
                <button
                  key={idx}
                  disabled={hasAnsweredMcq}
                  onClick={() => handleMcqSelect(opt)}
                  className={`neu-btn ${isSelected ? 'active' : ''}`}
                  style={btnStyle}
                >
                  <span>{opt}</span>
                  {hasAnsweredMcq && isCorrect && <CheckCircle2 size={20} color="#10b981" />}
                  {hasAnsweredMcq && isSelected && !isCorrect && <XCircle size={20} color="#ef4444" />}
                </button>
              );
            })}

            {hasAnsweredMcq && (
              <button
                onClick={handleNextCard}
                className="neu-btn neu-btn-primary"
                style={{ marginTop: '16px', padding: '14px', borderRadius: 'var(--radius-md)', justifyContent: 'center' }}
              >
                <span>Next Question</span> <ArrowRight size={18} />
              </button>
            )}
          </div>
        )}

        {/* Fill Blank Format */}
        {currentCard.type === 'fill_blank' && (
          <div>
            {!hasSubmittedFill ? (
              <form onSubmit={handleFillSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <input
                  required
                  type="text"
                  value={userFillInput}
                  onChange={(e) => setUserFillInput(e.target.value)}
                  placeholder="Type your answer here..."
                  className="neu-input"
                  style={{ fontSize: '1.1rem', padding: '16px' }}
                />
                <button type="submit" className="neu-btn neu-btn-primary" style={{ padding: '14px', justifyContent: 'center' }}>
                  Check Answer
                </button>
              </form>
            ) : (
              <div style={{ animation: 'fadeIn 0.3s ease' }}>
                <div style={{
                  padding: '16px 20px', borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-inset)', color: 'var(--text-primary)',
                  fontWeight: '700', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px',
                  border: isFillCorrect ? '2px solid #10b981' : '2px solid #ef4444'
                }}>
                  {isFillCorrect ? <CheckCircle2 size={24} color="#10b981" /> : <XCircle size={24} color="#ef4444" />}
                  <span>{isFillCorrect ? 'Correct Answer! Great Job!' : `Incorrect! Correct answer is: ${currentCard.answer}`}</span>
                </div>

                <button
                  onClick={handleNextCard}
                  className="neu-btn neu-btn-primary"
                  style={{ width: '100%', padding: '14px', justifyContent: 'center' }}
                >
                  <span>Next Question</span> <ArrowRight size={18} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
