import React from 'react';
import { Swords, FlaskConical } from 'lucide-react';

export const Header = ({ isDemoMode }) => (
  <header className="container" style={{ textAlign: 'center', paddingTop: '4rem' }}>
    <div className="flex-center" style={{ gap: '1rem', marginBottom: '1rem' }}>
      <Swords size={48} color="var(--accent)" />
      <h1>AI Debate Arena</h1>
    </div>
    <p className="subtitle">Witness the clash of intelligences or enter the ring yourself.</p>
    {isDemoMode && (
      <div className="flex-center" style={{ marginTop: '0.75rem' }}>
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
          background: 'rgba(250,204,21,0.15)', border: '1px solid rgba(250,204,21,0.4)',
          borderRadius: '999px', padding: '0.3rem 1rem',
          color: '#fde68a', fontSize: '0.85rem', fontWeight: 500
        }}>
          <FlaskConical size={14} /> Demo Mode — AI quota exhausted, showing sample debate
        </span>
      </div>
    )}
  </header>
);

export const TopicInput = ({ topic, setTopic, onStart, isDebating, modes, setModes, apiKey, isDemoMode, setDemoMode }) => {
  return (
    <div className="container" style={{ marginTop: '2rem' }}>
      <div className="glass glass-card" style={{ maxWidth: '900px', margin: '0 auto' }}>

        {!import.meta.env.VITE_GROQ_API_KEY && !apiKey && (
          <div style={{ marginBottom: '1.5rem', padding: '1rem', background: 'rgba(244,63,94,0.1)', borderRadius: '0.75rem', border: '1px solid rgba(244,63,94,0.3)', textAlign: 'left' }}>
            <p style={{ color: '#fda4af', fontSize: '0.9rem', margin: 0 }}>⚠️ No API key found in <code>.env.local</code>. Add <code>VITE_GROQ_API_KEY</code> from <a href="https://console.groq.com" target="_blank" rel="noreferrer" style={{ color: '#f9a8d4' }}>console.groq.com</a> (free, no credit card). Running in Demo Mode for now.</p>
          </div>
        )}

        {/* Demo Mode toggle */}
        <div className="flex-center" style={{ justifyContent: 'flex-end', marginBottom: '1rem' }}>
          <button
            className={`btn ${isDemoMode ? '' : 'glass'}`}
            style={isDemoMode ? { background: 'rgba(250,204,21,0.2)', border: '1px solid rgba(250,204,21,0.5)', color: '#fde68a', fontSize: '0.8rem' } : { fontSize: '0.8rem', color: 'var(--text-secondary)' }}
            onClick={() => setDemoMode(!isDemoMode)}
            title="Use pre-written arguments to demo the UI without an API key"
          >
            <FlaskConical size={14} /> {isDemoMode ? 'Demo Mode ON' : 'Demo Mode'}
          </button>
        </div>

        <div className="flex-center" style={{ gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <div className="flex-center glass" style={{ padding: '0.5rem 1rem', gap: '1rem' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>FOR Side:</span>
            <button
              className={`btn ${modes.for === 'AI' ? 'btn-primary' : 'glass'}`}
              onClick={() => setModes({...modes, for: 'AI'})}
            >AI</button>
            <button
              className={`btn ${modes.for === 'Human' ? 'btn-primary' : 'glass'}`}
              onClick={() => setModes({...modes, for: 'Human'})}
            >Human</button>
          </div>

          <Swords size={20} color="var(--text-secondary)" />

          <div className="flex-center glass" style={{ padding: '0.5rem 1rem', gap: '1rem' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>AGAINST Side:</span>
            <button
              className={`btn ${modes.against === 'AI' ? 'btn-primary' : 'glass'}`}
              onClick={() => setModes({...modes, against: 'AI'})}
            >AI</button>
            <button
              className={`btn ${modes.against === 'Human' ? 'btn-primary' : 'glass'}`}
              onClick={() => setModes({...modes, against: 'Human'})}
            >Human</button>
          </div>
        </div>

        <div className="input-group">
          <input
            type="text"
            className="topic-input"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !isDebating && topic && onStart()}
            placeholder="Enter a topic... e.g. 'AI will replace developers'"
            disabled={isDebating}
          />
          <button
            className="btn btn-primary"
            style={{ position: 'absolute', right: '8px', top: '8px', bottom: '8px' }}
            onClick={onStart}
            disabled={isDebating || !topic}
          >
            {isDebating ? 'Arena Active...' : 'Enter Arena'}
          </button>
        </div>
      </div>
    </div>
  );
};
