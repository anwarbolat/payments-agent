import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IconX } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Dialog from "carbon-react/lib/components/dialog";
import Typography from "carbon-react/lib/components/typography";
import TokensWrapper from "carbon-react/lib/components/tokens-wrapper";
import ShellIcon from "../../components/product-shell/ShellIcon";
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
  const { assignments, setShortcut } = useKeyboardShortcuts();
  const [candidate, setCandidate] = useState<ShortcutChord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const pendingChordRef = useRef<ShortcutChord | null>(null);

  useEffect(() => {
    cardRef.current?.focus();
  }, []);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const validateChord = (chord: ShortcutChord) => {
      const reserved = reservedShortcutMessage(chord);
      if (reserved) {
        pendingChordRef.current = null;
        setCandidate(null);
        setError(reserved);
        return false;
      }

      const conflict = SHORTCUT_COMMANDS.find((item) =>
        item.id !== command.id && chordsMatch(getShortcut(item, assignments), chord),
      );
      if (conflict) {
        pendingChordRef.current = null;
        setCandidate(null);
        setError(`${formatShortcut(chord)} is already assigned to ${conflict.label}. Choose another shortcut.`);
        return false;
      }

      pendingChordRef.current = chord;
      setCandidate(chord);
      setError(null);
      return true;
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        pendingChordRef.current = null;
        onClose();
        return;
      }

      if (event.repeat) return;

      const chord = chordFromEvent(event);
      if (!chord) return;

      event.preventDefault();
      validateChord(chord);
    };

    const onKeyUp = (event: KeyboardEvent) => {
      const pending = pendingChordRef.current;
      if (!pending) return;

      const releasedKey = event.key.length === 1 ? event.key.toUpperCase() : event.key;
      if (releasedKey !== pending.key) return;

      event.preventDefault();
      setShortcut(command.id, pending);
      pendingChordRef.current = null;
      setCandidate(null);
    };

    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("keyup", onKeyUp, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("keyup", onKeyUp, true);
    };
  }, [assignments, command.id, onClose, setShortcut]);

  const current = getShortcut(command, assignments);

  return createPortal(
    <TokensWrapper>
      <div className="keyboard-shortcuts__overlay" onClick={onClose}>
        <div
          ref={cardRef}
          className="keyboard-shortcuts__card"
          role="dialog"
          aria-modal="true"
          aria-labelledby="shortcut-recorder-title"
          aria-describedby="shortcut-recorder-hint"
          tabIndex={-1}
          onClick={(event) => event.stopPropagation()}
        >
          <header className="keyboard-shortcuts__card-header">
            <div className="keyboard-shortcuts__card-heading">
              <Typography id="shortcut-recorder-title" variant="h3" as="h3" mb={0}>
                {command.label}
              </Typography>
              <Typography id="shortcut-recorder-hint" variant="small" as="p" m={0}>
                Press a new shortcut using Command, Control, or Alt. Release the keys to save.
              </Typography>
            </div>
            <button
              type="button"
              className="keyboard-shortcuts__card-close"
              aria-label="Close"
              onClick={onClose}
            >
              <ShellIcon icon={IconX} size={18} />
            </button>
          </header>

          <div className="keyboard-shortcuts__recorder" aria-live="polite">
            <kbd>
              {candidate
                ? formatShortcut(candidate)
                : current
                  ? formatShortcut(current)
                  : "Press keys now"}
            </kbd>
            {error ? <p className="keyboard-shortcuts__error" role="alert">{error}</p> : null}
          </div>

          <footer className="keyboard-shortcuts__card-footer">
            <ButtonNext
              variantType="tertiary"
              size="small"
              onClick={() => { setShortcut(command.id, null); setCandidate(null); pendingChordRef.current = null; setError(null); }}
            >
              Clear
            </ButtonNext>
          </footer>
        </div>
      </div>
    </TokensWrapper>,
    document.body,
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
