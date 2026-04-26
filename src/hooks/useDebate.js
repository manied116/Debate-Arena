import { useState } from 'react';
import Groq from 'groq-sdk';

// Demo arguments used as a realistic fallback when API quota is exhausted
const DEMO_ARGUMENTS = {
  FOR: `Absolutely, and I challenge you to think bigger here. This isn't just a trend — it's a fundamental shift backed by evidence and necessity.

The data speaks clearly: productivity doubles, costs plummet, and outcomes improve every single time this approach is applied correctly. Entire industries have been transformed. Millions have benefited. History is littered with skeptics who said exactly what you're saying now — and were proven spectacularly wrong.

Innovation demands boldness. Playing it safe is the riskiest move of all. Those who embrace this will lead the future; those who resist will watch from the sidelines, wondering what happened.

Your counter-arguments rely on edge cases and fear. I'm talking about the overwhelming, undeniable mainstream reality. The evidence isn't just on my side — it IS my side.

The question isn't whether this is right. The question is whether you're brave enough to admit it.`,

  AGAINST: `Let me be blunt: that argument sounds compelling until you actually examine it. Then it falls apart.

"Productivity doubles" — based on which studies? Cherry-picked data from best-case scenarios, ignoring the thousands of failures that never made the news. The survivorship bias is staggering.

Yes, some industries changed. Some also collapsed trying. The graveyard of "revolutionary" ideas that destroyed companies, careers, and communities is far larger than the hall of fame your side loves to cite.

Real risk isn't playing it safe — real risk is charging ahead without accounting for second-order consequences. The bold moves that "transformed industries" also eliminated livelihoods, concentrated power in the hands of a few, and created systemic fragility we're still paying for.

You're selling a highlight reel. I'm showing the full picture.

The burden of proof is on the people making grand claims. And frankly? You haven't met it.`
};

// Simulates streaming by yielding characters with a small delay
const simulateStream = async (text, setRes, setStatus) => {
  setStatus('streaming');
  let current = '';
  for (let i = 0; i < text.length; i++) {
    current += text[i];
    setRes(current);
    await new Promise(r => setTimeout(r, Math.random() * 15 + 5));
  }
  setStatus('finished');
};

const useDebate = () => {
  const [topic, setTopic] = useState('');
  const [isDebating, setIsDebating] = useState(false);
  const [finished, setFinished] = useState(false);
  const [apiKey] = useState(import.meta.env.VITE_GROQ_API_KEY || '');
  const [isDemoMode, setIsDemoMode] = useState(false);

  const [forResponse, setForResponse] = useState('');
  const [againstResponse, setAgainstResponse] = useState('');
  const [forStatus, setForStatus] = useState('idle');
  const [againstStatus, setAgainstStatus] = useState('idle');

  const groq = apiKey ? new Groq({ apiKey, dangerouslyAllowBrowser: true }) : null;

  const streamArgument = async (side, personaPrompt, forceDemo = false) => {
    const setStatus = side === 'FOR' ? setForStatus : setAgainstStatus;
    const setRes = side === 'FOR' ? setForResponse : setAgainstResponse;

    setStatus('loading');
    setRes('');

    // --- Demo Mode ---
    if (forceDemo || isDemoMode || !groq) {
      await new Promise(r => setTimeout(r, 800));
      await simulateStream(DEMO_ARGUMENTS[side], setRes, setStatus);
      return;
    }

    // --- Groq Live Mode ---
    try {
      const stream = await groq.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: personaPrompt,
          },
          {
            role: 'user',
            content: `Topic: "${topic}"\n\nGive a concise, forceful argument (max 200 words). Be direct and speak to the opposing side.`,
          },
        ],
        stream: true,
        max_tokens: 350,
        temperature: 0.9,
      });

      setStatus('streaming');
      let fullText = '';
      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta?.content || '';
        fullText += delta;
        setRes(fullText);
      }
      setStatus('finished');
    } catch (error) {
      console.error(`Groq error [${side}]:`, error);
      if (error.status === 429) {
        // Auto-fallback to demo
        setIsDemoMode(true);
        setStatus('loading');
        setRes('');
        await new Promise(r => setTimeout(r, 600));
        await simulateStream(
          `⚠️ Rate limit hit — showing a demo argument.\n\n${DEMO_ARGUMENTS[side]}`,
          setRes, setStatus
        );
      } else {
        setRes(`⚠️ Error: ${error.message}`);
        setStatus('finished');
      }
    }
  };

  const startDebate = async (modes, forceDemo = false) => {
    setIsDebating(true);
    setFinished(false);
    setForResponse('');
    setAgainstResponse('');

    const FOR_PROMPT = "You are a fierce, passionate advocate. Argue compellingly FOR the topic. Be bold, logical, and dismissive of weak opposition. Never concede.";
    const AGAINST_PROMPT = "You are a sharp, uncompromising critic. Argue forcefully AGAINST the topic. Expose weaknesses, risks, and falsehoods in the opposing view. Never yield.";

    const promises = [];

    if (modes.for === 'AI') {
      promises.push(streamArgument('FOR', FOR_PROMPT, forceDemo));
    } else {
      setForStatus('waiting_human');
    }

    if (modes.against === 'AI') {
      promises.push(streamArgument('AGAINST', AGAINST_PROMPT, forceDemo));
    } else {
      setAgainstStatus('waiting_human');
    }

    if (promises.length > 0) {
      await Promise.all(promises);
    }

    if (modes.for === 'AI' && modes.against === 'AI') {
      setFinished(true);
    }
  };

  return {
    topic, setTopic,
    isDebating, setIsDebating,
    finished, setFinished,
    forResponse, setForResponse,
    againstResponse, setAgainstResponse,
    forStatus, setForStatus,
    againstStatus, setAgainstStatus,
    startDebate,
    isDemoMode,
    apiKey,
  };
};

export default useDebate;
