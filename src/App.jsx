import { useState } from 'react';
import { Header, TopicInput } from './components/CoreComponents';
import { DebatePanel, VotingSystem } from './components/DebateComponents';
import useDebate from './hooks/useDebate';

function App() {
  const {
    topic, setTopic,
    isDebating, setIsDebating,
    finished, setFinished,
    forResponse, setForResponse,
    againstResponse, setAgainstResponse,
    forStatus, setForStatus,
    againstStatus, setAgainstStatus,
    startDebate,
    apiKey,
    isDemoMode,
  } = useDebate();

  const [modes, setModes] = useState({ for: 'AI', against: 'AI' });
  const [winner, setWinner] = useState(null);
  const [demoMode, setDemoMode] = useState(false);

  // Merge external demo toggle with auto-detected demo mode from hook
  const effectiveDemoMode = isDemoMode || demoMode;


  const handleStart = () => {
    setWinner(null);
    setForResponse('');
    setAgainstResponse('');
    startDebate(modes, effectiveDemoMode);
  };

  const handleHumanSubmit = (side, text) => {
    if (side === 'FOR') {
      setForResponse(text);
      setForStatus('finished');
    } else {
      setAgainstResponse(text);
      setAgainstStatus('finished');
    }

    // Check if both are finished
    const otherSideFinished = side === 'FOR' ? againstStatus === 'finished' : forStatus === 'finished';
    if (otherSideFinished) {
      setFinished(true);
    }
  };

  return (
    <>
      <Header isDemoMode={effectiveDemoMode} />
      
      <TopicInput 
        topic={topic} 
        setTopic={setTopic} 
        onStart={handleStart}
        isDebating={isDebating}
        modes={modes}
        setModes={setModes}
        apiKey={apiKey}
        isDemoMode={effectiveDemoMode}
        setDemoMode={setDemoMode}
      />

      {(isDebating || finished) && (
        <main className="container">
          <div className="arena-grid">
            <DebatePanel 
              side="FOR" 
              mode={modes.for}
              status={forStatus}
              content={forResponse}
              onHumanSubmit={handleHumanSubmit}
              isDone={finished}
            />
            
            <DebatePanel 
              side="AGAINST" 
              mode={modes.against}
              status={againstStatus}
              content={againstResponse}
              onHumanSubmit={handleHumanSubmit}
              isDone={finished}
            />
          </div>

          {finished && (
            <VotingSystem 
              onVote={(v) => setWinner(v)} 
              winner={winner} 
            />
          )}

          {finished && (
            <div className="flex-center" style={{ marginTop: '2rem', paddingBottom: '3rem' }}>
              <button 
                className="btn glass" 
                onClick={() => {
                  setIsDebating(false);
                  setFinished(false);
                  setTopic('');
                  setForResponse('');
                  setAgainstResponse('');
                }}
              >
                Start New Debate
              </button>
            </div>
          )}
        </main>
      )}
    </>
  );
}

export default App;
