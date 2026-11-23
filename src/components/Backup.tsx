import { useState } from 'react';
import { makeBackup, readBackup } from '../engine/persist';
import { useStore } from '../store';

function download(content: string, name: string) {
  const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

// The picker is created on demand so the page keeps a single file input, the grade sheet upload.
function pickFile(): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json,.json';
    input.onchange = () => resolve(input.files?.[0] ?? null);
    input.oncancel = () => resolve(null);
    input.click();
  });
}

export default function Backup({ canSave = true }: { canSave?: boolean }) {
  const { snapshot, restore } = useStore();
  const [note, setNote] = useState<{ tone: 'ok' | 'bad'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const file = await pickFile();
    if (!file) return;
    setBusy(true);
    try {
      const result = readBackup(await file.text());
      if (!result.ok) setNote({ tone: 'bad', text: result.error });
      else {
        restore(result.saved);
        setNote({ tone: 'ok', text: `Restored ${result.saved.attempts.length} courses.` });
      }
    } catch {
      setNote({ tone: 'bad', text: 'That file could not be read, so nothing was changed.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="backup no-print">
      {canSave && (
        <button type="button" className="btn btn-quiet btn-sm" onClick={() => {
          download(makeBackup(snapshot()), `cgpa-backup-${new Date().toISOString().slice(0, 10)}.json`);
          setNote({ tone: 'ok', text: 'Backup saved to your downloads.' });
        }}>Save a backup</button>
      )}
      <button type="button" className="btn btn-quiet btn-sm" onClick={load} disabled={busy} aria-busy={busy}>
        {busy && <span className="spinner" aria-hidden="true" />}Restore a backup
      </button>
      {note && <span role="status" className={`small ${note.tone === 'bad' ? 'warn-text' : 'muted'}`}>{note.text}</span>}
    </div>
  );
}
