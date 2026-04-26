import React, { useState } from 'react';
import { Bot, User, ThumbsUp, Medal, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const DebatePanel = ({ side, mode, status, content, onHumanSubmit, isDone }) => {
  const isFor = side === 'FOR';
  const [humanInput, setHumanInput] = useState('');

  const renderContent = () => {
    if (mode === 'Human' && status === 'waiting_human') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%' }}>
          <textarea 
            className="topic-input"
            style={{ flex: 1, resize: 'none', background: 'rgba(255,255,255,0.05)', fontSize: '1rem' }}
            placeholder={`Type your ${side} argument here...`}
            value={humanInput}
            onChange={(e) => setHumanInput(e.target.value)}
          />
          <button 
            className="btn btn-primary"
            onClick={() => onHumanSubmit(side, humanInput)}
            disabled={!humanInput}
          >Submit Argument</button>
        </div>
      );
    }

    if (status === 'loading') {
      return (
        <div className="flex-center" style={{ height: '200px', flexDirection: 'column', gap: '1rem' }}>
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          >
            <AlertCircle size={32} color={isFor ? 'var(--color-for)' : 'var(--color-against)'} />
          </motion.div>
          <p style={{ color: 'var(--text-secondary)' }}>AI is thinking...</p>
        </div>
      );
    }

    return (
      <div className={`content-area ${status === 'streaming' ? 'typing' : ''}`}>
        {content}
      </div>
    );
  };

  return (
    <div className={`glass glass-card panel ${isFor ? 'panel-for' : 'panel-against'}`}>
      <div className="panel-title">
        {mode === 'AI' ? <Bot size={24} /> : <User size={24} />}
        <span>{side} PERSPECTIVE</span>
        {status === 'finished' && <Medal size={20} style={{ marginLeft: 'auto' }} />}
      </div>
      {renderContent()}
    </div>
  );
};

export const VotingSystem = ({ onVote, winner }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="container flex-center" 
      style={{ marginTop: '3rem', paddingBottom: '5rem' }}
    >
      <div className="glass glass-card flex-center" style={{ gap: '2rem', flexWrap: 'wrap' }}>
        <h3 style={{ margin: 0, fontWeight: 600 }}>Who won the debate?</h3>
        <div className="flex-center" style={{ gap: '1rem' }}>
          <button 
            className={`btn ${winner === 'FOR' ? 'btn-primary' : 'glass'}`}
            style={winner === 'FOR' ? { background: 'var(--color-for)' } : {}}
            onClick={() => onVote('FOR')}
          >
            FOR Wins
          </button>
          <button 
            className={`btn ${winner === 'DRAW' ? 'btn-primary' : 'glass'}`}
            onClick={() => onVote('DRAW')}
          >
            It's a Draw
          </button>
          <button 
            className={`btn ${winner === 'AGAINST' ? 'btn-primary' : 'glass'}`}
            style={winner === 'AGAINST' ? { background: 'var(--color-against)' } : {}}
            onClick={() => onVote('AGAINST')}
          >
            AGAINST Wins
          </button>
        </div>
      </div>
    </motion.div>
  );
};
