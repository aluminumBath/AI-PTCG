import { useEffect, useState } from 'react';

const GUIDES = [
  {
    "title": "Watch an AI battle",
    "steps": [
      "Select Watch AI vs AI in the Arena section of the sidebar.",
      "Choose the decks and agents available in the match controls. If official cards are needed, check the Official card data switch and status in the sidebar.",
      "Start the match using the screen controls and follow the displayed turns. Inspect the battle output before changing models.",
      "Use another deck or agent combination to compare behavior. Record the setup if you want a reproducible result."
    ]
  },
  {
    "title": "Import and use a deck",
    "steps": [
      "Open Deck import in the Build section of the sidebar.",
      "Prepare the deck in the format requested by that screen and review its cards and identifiers.",
      "Submit the import using the screen controls, then inspect the result for validation errors.",
      "Open Decks or Play vs AI to find the imported deck and choose it for a session."
    ]
  },
  {
    "title": "Compare models and report an issue",
    "steps": [
      "Open Model arena or Model scores in the Intelligence section and choose the available comparison.",
      "Review the model details and results; use Training lab when you need training information.",
      "If a result or request fails, write down the models, decks, action and exact error.",
      "Switch to Changelog to capture the history revision, then Feedback to open a GitHub report. Review and submit the report there."
    ]
  }
];

const STORAGE_KEY = 'support-guides:AI-PTCG:v1';
function savedProgress() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{}');
    const guide = Number.isInteger(saved.guide) && saved.guide >= 0 && saved.guide < GUIDES.length ? saved.guide : 0;
    const step = Number.isInteger(saved.step) ? Math.max(0, Math.min(saved.step, GUIDES[guide].steps.length - 1)) : 0;
    return { guide, step, finished: saved.finished === true };
  } catch { return { guide: 0, step: 0, finished: false }; }
}

const GUIDE_SCREENS = [["watch", "watch", "watch", "watch"], ["import", "import", "import", "decks"], ["arena", "train", null, null]];

export default function GuidedHelp({ onOpenScreen }) {
  const [initial] = useState(savedProgress);
  const [guideIndex, setGuideIndex] = useState(initial.guide);
  const [step, setStep] = useState(initial.step);
  const [finished, setFinished] = useState(initial.finished);
  useEffect(() => {
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ guide: guideIndex, step, finished })); } catch { /* private browsing can disable storage */ }
  }, [guideIndex, step, finished]);
  const guide = GUIDES[guideIndex];
  return <div className="space-y-4" style={{ lineHeight: 1.6 }}>
    <label style={{ display: 'block' }}>Choose a workflow
      <select aria-label="Guide workflow" className="input" style={{ display: 'block', maxWidth: '100%', marginTop: 8 }} value={guideIndex}
        onChange={event => { setGuideIndex(Number(event.target.value)); setStep(0); setFinished(false); }}>
        {GUIDES.map((item, index) => <option key={item.title} value={index}>{item.title}</option>)}
      </select>
    </label>
    <progress aria-label="Guide progress" value={finished ? guide.steps.length : step + 1} max={guide.steps.length} style={{ width: '100%' }} />
    <div aria-live="polite" aria-atomic="true">
      <h3>{finished ? 'Guide complete' : `Step ${step + 1} of ${guide.steps.length}`}</h3>
      <p>{finished ? 'You have reached the end of this walkthrough. Review the result in the app, or restart the guide. No action was submitted automatically.' : guide.steps[step]}</p>
    </div>
    {onOpenScreen && GUIDE_SCREENS[guideIndex][step] && !finished && <button type="button" className="btn ghost" onClick={() => onOpenScreen(GUIDE_SCREENS[guideIndex][step])}>Open the relevant screen</button>}
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      <button type="button" className="btn ghost" onClick={() => { setStep(Math.max(0, step - 1)); setFinished(false); }} disabled={step === 0 && !finished}>Back</button>
      <button type="button" className="btn primary" disabled={finished} onClick={() => { if (step === guide.steps.length - 1) setFinished(true); else setStep(step + 1); }}>{step === guide.steps.length - 1 ? 'Finish guide' : 'Next step'}</button>
      <button type="button" className="btn ghost" onClick={() => { setStep(0); setFinished(false); }}>Restart</button>
    </div>
    <p style={{ fontSize: '0.85em', opacity: .8 }}>Your place is kept while switching tabs or reopening this window in the same browser tab. Close this window to perform a step, then return here to continue.</p>
  </div>;
}
