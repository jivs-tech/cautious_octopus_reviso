import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import BunchesManager from './components/BunchesManager';
import RevisionSession from './components/RevisionSession';
import QuestionModal from './components/QuestionModal';

const API_BASE = 'http://localhost:5000/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [theme, setTheme] = useState('sand');

  // Application Data States
  const [questions, setQuestions] = useState([]);
  const [bunchesData, setBunchesData] = useState({ smart_bunches: [], custom_bunches: [] });
  const [stats, setStats] = useState({ total_questions: 0, overall_accuracy: 100, total_stars: 0 });
  const [focusStars, setFocusStars] = useState(0);

  // Modal & Revision Session States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  
  const [activeRevisionDeck, setActiveRevisionDeck] = useState(null);
  const [isClockExpanded, setIsClockExpanded] = useState(false);

  // Load initial theme from localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem('reviso_theme') || 'sand';
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);
  }, []);

  const changeTheme = (newTheme) => {
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('reviso_theme', newTheme);
  };

  // Fetch Data from REST API Server
  const fetchQuestions = async () => {
    try {
      const res = await fetch(`${API_BASE}/questions`);
      const data = await res.json();
      setQuestions(data);
    } catch (err) {
      console.error('Error fetching questions:', err);
    }
  };

  const fetchBunches = async () => {
    try {
      const res = await fetch(`${API_BASE}/bunches`);
      const data = await res.json();
      setBunchesData(data);
    } catch (err) {
      console.error('Error fetching bunches:', err);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_BASE}/stats`);
      const data = await res.json();
      setStats(data);
      setFocusStars(data.total_stars || 0);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const refreshAllData = () => {
    fetchQuestions();
    fetchBunches();
    fetchStats();
  };

  useEffect(() => {
    refreshAllData();
  }, []);

  const handleAwardStar = async (durationMins) => {
    try {
      const res = await fetch(`${API_BASE}/stars`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ duration_minutes: durationMins })
      });
      const data = await res.json();
      setFocusStars(data.total_stars);
    } catch (err) {
      console.error('Error awarding star:', err);
    }
  };

  const handleResetInventory = async () => {
    if (!window.confirm('Are you sure you want to delete ALL cards and start fresh with an empty inventory?')) return;
    try {
      await fetch(`${API_BASE}/questions/reset`, { method: 'POST' });
      refreshAllData();
    } catch (err) {
      console.error('Error resetting inventory:', err);
    }
  };

  const handleSaveQuestion = async (payload, id = null) => {
    try {
      if (id) {
        await fetch(`${API_BASE}/questions/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        const res = await fetch(`${API_BASE}/questions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const created = await res.json();

        if (payload.bunch_id && created.id) {
          await fetch(`${API_BASE}/bunches/${payload.bunch_id}/items`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question_id: created.id })
          });
        }
      }
      refreshAllData();
      setEditingQuestion(null);
    } catch (err) {
      console.error('Error saving question:', err);
    }
  };

  const handleDeleteQuestion = async (id) => {
    if (!window.confirm('Are you sure you want to delete this question permanently?')) return;
    try {
      await fetch(`${API_BASE}/questions/${id}`, { method: 'DELETE' });
      refreshAllData();
    } catch (err) {
      console.error('Error deleting question:', err);
    }
  };

  // BATCH ACTIONS: Delete selected in bulk
  const handleBatchDelete = async (ids) => {
    try {
      await fetch(`${API_BASE}/questions/batch-delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids })
      });
      refreshAllData();
    } catch (err) {
      console.error('Error batch deleting questions:', err);
    }
  };

  // BATCH ACTIONS: Copy selected in bulk
  const handleBatchCopy = async (ids) => {
    try {
      await fetch(`${API_BASE}/questions/batch-copy`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids })
      });
      refreshAllData();
    } catch (err) {
      console.error('Error batch copying questions:', err);
    }
  };

  // BATCH ACTIONS: Add selected to bunch in bulk
  const handleBatchAddToBunch = async (bunchId, questionIds) => {
    try {
      await fetch(`${API_BASE}/bunches/${bunchId}/batch-items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question_ids: questionIds })
      });
      refreshAllData();
    } catch (err) {
      console.error('Error batch adding questions to bunch:', err);
    }
  };

  const handleCreateBunch = async (bunchPayload) => {
    try {
      await fetch(`${API_BASE}/bunches`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bunchPayload)
      });
      fetchBunches();
    } catch (err) {
      console.error('Error creating bunch:', err);
    }
  };

  const handleDeleteBunch = async (id) => {
    if (!window.confirm('Delete this custom bunch? Cards inside will remain in inventory.')) return;
    try {
      await fetch(`${API_BASE}/bunches/${id}`, { method: 'DELETE' });
      fetchBunches();
    } catch (err) {
      console.error('Error deleting bunch:', err);
    }
  };

  const handleLogAttempt = async (questionId, isCorrect) => {
    try {
      await fetch(`${API_BASE}/attempts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question_id: questionId, is_correct: isCorrect })
      });
      refreshAllData();
    } catch (err) {
      console.error('Error logging attempt:', err);
    }
  };

  const handleStartRevision = (deckQuestions, deckTitle = 'Flashcard Deck') => {
    setActiveRevisionDeck({
      name: deckTitle,
      questions: deckQuestions && deckQuestions.length > 0 ? deckQuestions : questions,
      isInfinity: false
    });
    setActiveTab('revise');
  };

  const handleStartInfinityRevision = (deckQuestions = null, deckTitle = 'Endless Infinity Deck') => {
    const list = deckQuestions && deckQuestions.length > 0 ? deckQuestions : questions;
    setActiveRevisionDeck({
      name: deckTitle,
      questions: list,
      isInfinity: true
    });
    setActiveTab('revise');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAddModal={() => { setEditingQuestion(null); setIsAddModalOpen(true); }}
        onStartInfinityRevision={() => handleStartInfinityRevision(null, 'Endless Inventory Loop')}
        theme={theme}
        onChangeTheme={changeTheme}
      />

      <main style={{ flex: 1, width: '100%', maxWidth: '1320px', margin: '0 auto', padding: '24px 32px 60px' }}>
        {activeTab === 'dashboard' && (
          <Dashboard
            stats={stats}
            smartBunches={bunchesData.smart_bunches}
            questions={questions}
            onStartRevision={handleStartRevision}
            onStartInfinityRevision={handleStartInfinityRevision}
            onOpenAddModal={() => { setEditingQuestion(null); setIsAddModalOpen(true); }}
            onNavigate={(tab) => setActiveTab(tab)}
            onResetInventory={handleResetInventory}
            isClockExpanded={isClockExpanded}
            setIsClockExpanded={setIsClockExpanded}
            focusStars={focusStars}
            onAwardStar={handleAwardStar}
            theme={theme}
          />
        )}

        {activeTab === 'inventory' && (
          <Inventory
            questions={questions}
            bunches={bunchesData.custom_bunches || []}
            onDeleteQuestion={handleDeleteQuestion}
            onEditQuestion={(q) => { setEditingQuestion(q); setIsAddModalOpen(true); }}
            onOpenAddModal={() => { setEditingQuestion(null); setIsAddModalOpen(true); }}
            onBatchDelete={handleBatchDelete}
            onBatchCopy={handleBatchCopy}
            onBatchAddToBunch={handleBatchAddToBunch}
          />
        )}

        {activeTab === 'bunches' && (
          <BunchesManager
            bunchesData={bunchesData}
            onCreateBunch={handleCreateBunch}
            onDeleteBunch={handleDeleteBunch}
            onStartRevision={handleStartRevision}
            onStartInfinityRevision={handleStartInfinityRevision}
          />
        )}

        {activeTab === 'revise' && (
          <RevisionSession
            deckName={activeRevisionDeck?.name || 'All Inventory Cards'}
            questions={activeRevisionDeck?.questions || questions}
            isInfinityMode={activeRevisionDeck?.isInfinity || false}
            onLogAttempt={handleLogAttempt}
            onCompleteSession={() => setActiveTab('dashboard')}
            onCancel={() => setActiveTab('dashboard')}
          />
        )}
      </main>

      <QuestionModal
        isOpen={isAddModalOpen}
        onClose={() => { setIsAddModalOpen(false); setEditingQuestion(null); }}
        onSave={handleSaveQuestion}
        editingQuestion={editingQuestion}
        bunches={bunchesData.custom_bunches || []}
      />
    </div>
  );
}
