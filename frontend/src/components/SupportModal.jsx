import GuidedHelp from './GuidedHelp';
import { useEffect, useRef, useState } from 'react';
import history from '../generated/changelog.json';
import './SupportModal.css';

const tabs = ['About', 'Help', 'Changelog', 'Feedback', 'Guides'];

export default function SupportModal({ onClose, onOpenScreen }) {
  const dialog = useRef(null);
  const [tab, setTab] = useState(0);
  useEffect(() => {
    const previous = document.activeElement;
    const element = dialog.current;
    element.showModal();
    return () => { element.close(); previous?.focus(); };
  }, []);
  function keyTab(event) {
    let next = tab;
    if (event.key === 'ArrowRight') next = (tab + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') next = (tab + tabs.length - 1) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    else return;
    event.preventDefault();
    setTab(next);
    dialog.current.querySelector(`#app-info-tab-${next}`)?.focus();
  }
  return <dialog ref={dialog} className="app-support" aria-labelledby="app-info-title"
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <header className="row between">
      <h2 id="app-info-title">About & Help</h2>
      <button className="btn ghost sm" onClick={onClose} aria-label="Close About and Help">Close</button>
    </header>
    <div className="app-support-tabs" role="tablist" aria-label="About and Help sections" onKeyDown={keyTab}>
      {tabs.map((name, index) => <button key={name} className={`btn ${index === tab ? 'primary' : 'ghost'}`}
        type="button" role="tab" id={`app-info-tab-${index}`} aria-controls={`app-info-panel-${index}`}
        aria-selected={index === tab} tabIndex={index === tab ? 0 : -1} onClick={() => setTab(index)}>{name}</button>)}
    </div>
    <section role="tabpanel" tabIndex={0} id="app-info-panel-0" aria-labelledby="app-info-tab-0" hidden={tab !== 0}>
      <h3>TCG Arena · AI Training Lab</h3>
      <p>Explore Pokémon TCG battles, decks, models, training and competition results. The interface uses React and Vite with the repository's Python API and simulator.</p>
      <p>This is a community project, not an official Pokémon product.</p>
    </section>
    <section role="tabpanel" tabIndex={0} id="app-info-panel-1" aria-labelledby="app-info-tab-1" hidden={tab !== 1}>
      <h3>Getting started</h3>
      <ol>
        <li>Choose Watch AI vs AI to observe a match, or Play vs AI to choose a deck and take a turn.</li>
        <li>Use Deck import to add a deck; Decks and Card explorer provide reference information.</li>
        <li>Use Model arena, Model scores and Training lab to compare agents and inspect training.</li>
        <li>Enable Official card data when you want the configured competition data and images. Check the status beside that switch if assets are unavailable.</li>
      </ol>
      <p>For a failed request, check the API connection, then include the action and error in a feedback report.</p>
    </section>
    <section role="tabpanel" tabIndex={0} id="app-info-panel-2" aria-labelledby="app-info-tab-2" hidden={tab !== 2}>
      <p>History through <code>{history.sourceRevision.slice(0, 12)}</code>. {history.historyKind === 'snapshot' ? 'Bundled history snapshot.' : 'Collected when this app was built.'} {history.historyLimited && 'Only available recent history is included.'}</p>
      <ol className="app-support-history">{history.entries.map(entry => <li key={entry.sha}>
        <p>{entry.subject}</p>
        <small><time dateTime={entry.date}>{entry.date.slice(0, 10)}</time> · <code>{entry.sha.slice(0, 12)}</code></small>
      </li>)}</ol>
      {!history.entries.length && <p>No commit history is bundled with this build.</p>}
    </section>
    <section role="tabpanel" tabIndex={0} id="app-info-panel-3" aria-labelledby="app-info-tab-3" hidden={tab !== 3}>
      <h3>Issues and suggestions</h3>
      <p>Describe the action, expected result, actual result and steps to reproduce. For suggestions, explain the workflow you want to improve. Include the history revision shown in Changelog.</p>
      <p>Reports are submitted on GitHub. Review your report before posting and leave out passwords, access tokens and private data.</p>
      <a className="btn primary" href="https://github.com/aluminumBath/AI-PTCG/issues/new" target="_blank" rel="noreferrer">Open an issue or suggestion on GitHub</a>
    </section>
    <section role="tabpanel" tabIndex={0} id="app-info-panel-4" aria-labelledby="app-info-tab-4" hidden={tab !== 4}><GuidedHelp onOpenScreen={onOpenScreen} /></section>
  </dialog>;
}
