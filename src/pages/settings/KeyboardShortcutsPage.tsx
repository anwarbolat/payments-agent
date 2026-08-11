import { useEffect, useState } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Dialog from "carbon-react/lib/components/dialog";
import Typography from "carbon-react/lib/components/typography";
import { useKeyboardShortcuts } from "../../hooks/useKeyboardShortcuts";
import {
  SHORTCUT_COMMANDS,
  type ShortcutChord,
  type ShortcutCommand,
  chordsMatch,
  chordFromEvent,
  formatShortcut,
  getShortcut,
  reservedShortcutMessage,
} from "../../utils/keyboardShortcuts";
import "./keyboard-shortcuts.css";
import "./settings-page.css";

function ShortcutRecorder({ command, onClose }: { command: ShortcutCommand; onClose: () => void }) {
  const { assignments, setShortcut, resetShortcut } = useKeyboardShortcuts();
  const [candidate, setCandidate] = useState<ShortcutChord | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      const chord = chordFromEvent(event);
      if (!chord) return;
      event.preventDefault();
      const reserved = reservedShortcutMessage(chord);
      const conflict = SHORTCUT_COMMANDS.find((item) =>
        item.id !== command.id && chordsMatch(getShortcut(item, assignments), chord),
      );
      if (reserved) {
        setCandidate(null);
        setError(reserved);
      } else if (conflict) {
        setCandidate(null);
        setError(`${formatShortcut(chord)} is already assigned to ${conflict.label}. Choose another shortcut.`);
      } else {
        setError(null);
        setCandidate(chord);
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [assignments, command.id, onClose]);

  const current = getShortcut(command, assignments);
  return (
    <Dialog
      open
      size="small"
      title={`Change ${command.label}`}
      subtitle="Press a single shortcut with Command or Control, or Alt. It will be applied straight away."
      onCancel={onClose}
      footer={
        <div className="keyboard-shortcuts__dialog-actions">
          <ButtonNext variantType="tertiary" size="medium" onClick={onClose}>Cancel</ButtonNext>
          <ButtonNext variantType="primary" size="medium" disabled={!candidate} onClick={() => {
            if (candidate) {
              setShortcut(command.id, candidate);
              onClose();
            }
          }}>Save shortcut</ButtonNext>
        </div>
      }
    >
      <div className="keyboard-shortcuts__recorder" aria-live="polite">
        <span className="keyboard-shortcuts__recorder-label">Listening for a shortcut</span>
        <kbd>{candidate ? formatShortcut(candidate) : "Press keys now"}</kbd>
        {error ? <p className="keyboard-shortcuts__error" role="alert">{error}</p> : null}
      </div>
      <div className="keyboard-shortcuts__dialog-secondary">
        <ButtonNext variantType="tertiary" size="small" onClick={() => { setShortcut(command.id, null); onClose(); }}>
          Clear shortcut
        </ButtonNext>
        {assignments[command.id] !== undefined ? (
          <ButtonNext variantType="tertiary" size="small" onClick={() => { resetShortcut(command.id); onClose(); }}>
            Reset to default
          </ButtonNext>
        ) : null}
      </div>
      {current ? <p className="keyboard-shortcuts__current">Current: {formatShortcut(current)}</p> : null}
    </Dialog>
  );
}

export default function KeyboardShortcutsPage() {
  const { assignments, restoreDefaults } = useKeyboardShortcuts();
  const [recording, setRecording] = useState<ShortcutCommand | null>(null);
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const groups = ["General", "Navigate", "Sage Copilot"] as const;

  return (
    <div className="product-shell-page settings-page keyboard-shortcuts-page">
      <header className="keyboard-shortcuts__header">
        <div>
          <Typography variant="h1" as="h1" mb={1}>Keyboard shortcuts</Typography>
          <Typography variant="p" as="p" m={0}>
            Make everyday tasks quicker with shortcuts that work across the app.
          </Typography>
        </div>
      </header>

      <div className="keyboard-shortcuts__content">
        {groups.map((group) => {
          const commands = SHORTCUT_COMMANDS.filter((command) => command.group === group);
          return <section className="keyboard-shortcuts__section" key={group} aria-labelledby={`shortcut-group-${group}`}>
            <Typography id={`shortcut-group-${group}`} variant="h3" as="h2" mb={1}>{group}</Typography>
            <ul className="keyboard-shortcuts__list">
              {commands.map((command) => {
                const shortcut = getShortcut(command, assignments);
                return <li key={command.id} className="keyboard-shortcuts__row">
                  <div className="keyboard-shortcuts__copy">
                    <Typography variant="strong" as="p" m={0}>{command.label}</Typography>
                    <Typography variant="p" as="p" m={0}>{command.description}</Typography>
                  </div>
                  <ButtonNext
                    variantType="subtle"
                    size="small"
                    className="keyboard-shortcuts__binding"
                    onClick={() => setRecording(command)}
                    aria-label={`Change shortcut for ${command.label}; current shortcut ${formatShortcut(shortcut)}`}
                  >
                    {shortcut ? <kbd>{formatShortcut(shortcut)}</kbd> : "Add shortcut"}
                  </ButtonNext>
                </li>;
              })}
            </ul>
          </section>;
        })}
      </div>

      <section className="keyboard-shortcuts__reference" aria-labelledby="search-controls-heading">
        <Typography id="search-controls-heading" variant="h3" as="h2" mb={1}>Search controls</Typography>
        <Typography variant="p" as="p" m={0}>These standard controls help you move around search results and cannot be changed.</Typography>
        <dl>
          <div><dt>Move through results</dt><dd><kbd>↑</kbd><kbd>↓</kbd></dd></div>
          <div><dt>Open a result</dt><dd><kbd>Enter</kbd></dd></div>
          <div><dt>Close search</dt><dd><kbd>Esc</kbd></dd></div>
        </dl>
      </section>

      <div className="keyboard-shortcuts__restore-action">
        <ButtonNext variantType="tertiary" size="small" onClick={() => setRestoreOpen(true)}>
          Restore defaults
        </ButtonNext>
      </div>

      <span className="keyboard-shortcuts__notice" aria-live="polite">{notice}</span>
      {recording ? <ShortcutRecorder command={recording} onClose={() => setRecording(null)} /> : null}
      {restoreOpen ? <Dialog open size="small" title="Restore default shortcuts?" subtitle="This removes your personal shortcut changes." onCancel={() => setRestoreOpen(false)} footer={<div className="keyboard-shortcuts__dialog-actions"><ButtonNext variantType="tertiary" size="medium" onClick={() => setRestoreOpen(false)}>Cancel</ButtonNext><ButtonNext variantType="primary" size="medium" onClick={() => { restoreDefaults(); setRestoreOpen(false); setNotice("Default keyboard shortcuts restored."); }}>Restore defaults</ButtonNext></div>}><Typography variant="p" as="p" m={0}>Your default Search shortcut is {formatShortcut(SHORTCUT_COMMANDS[0].defaultShortcut)}. Open Ask Copilot defaults to {formatShortcut(SHORTCUT_COMMANDS.find((command) => command.id === "open-copilot")?.defaultShortcut ?? null)}.</Typography></Dialog> : null}
    </div>
  );
}
