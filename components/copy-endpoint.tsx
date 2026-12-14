'use client';
import { useState } from 'react';

export function CopyEndpoint({ value }: { value: string }) {
  const [status, setStatus] = useState('Copy');
  async function copy() {
    try { await navigator.clipboard.writeText(value); setStatus('Copied'); }
    catch { setStatus('Copy failed'); }
  }
  return <button type="button" onClick={copy} aria-label="Copy endpoint">{status}</button>;
}
