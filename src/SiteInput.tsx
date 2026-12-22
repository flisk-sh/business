// The one box this site starts with.
import { useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { InputGroup } from '@astryxdesign/core/InputGroup';
import { TextInput } from '@astryxdesign/core/TextInput';
import { wordsOf } from '../kit/session.tsx';
import { readSite } from './address.ts';

export function SiteInput({ button, hasAutoFocus, onSite }: { button: string; hasAutoFocus?: boolean; onSite: (site: string) => void | Promise<void> }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const submit = async () => {
    const site = readSite(text);
    if (!site) { setError('Type your website, like example.com'); return; }
    setIsBusy(true);
    try { await onSite(site); } catch (e) { setError(wordsOf(e)); } finally { setIsBusy(false); }
  };
  return (
    <InputGroup label="Your website" size="lg" status={error ? { type: 'error', message: error } : undefined}>
      <TextInput label="Your website" isLabelHidden placeholder="example.com" value={text} width="100%" onChange={(v) => { setText(v); setError(''); }} onEnter={() => { void submit(); }}
        hasAutoFocus={hasAutoFocus} autoComplete="url" autoCapitalize="none" hasAutoCorrect={false} hasSpellCheck={false} inputMode="url" enterKeyHint="go" />
      <Button variant="primary" label={button} isLoading={isBusy} onClick={() => { void submit(); }} />
    </InputGroup>
  );
}
