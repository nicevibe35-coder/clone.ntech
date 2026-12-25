// Runs learner JavaScript in a sandboxed iframe: no access to this page, cookies or storage.
// Only console.log lines come back. Practice aid only; never use this for graded results.

export interface SandboxResult {
  lines: string[];
  error: string | null;
}

export function runJavaScript(code: string, timeoutMs = 2000): Promise<SandboxResult> {
  return new Promise((resolve) => {
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.display = 'none';

    // JSON-encode the code and escape "<" so the learner's text cannot close the script tag.
    const encoded = JSON.stringify(code).replace(/</g, '\\u003c');
    frame.srcdoc = `<!doctype html><html><body><script>
      const lines = [];
      const send = (error) => parent.postMessage({ source: 'ntech-sandbox', lines, error }, '*');
      console.log = (...args) => lines.push(args.map((a) => (typeof a === 'string' ? a : JSON.stringify(a))).join(' '));
      window.addEventListener('error', (event) => { send(String(event.message)); });
      try { new Function(${encoded})(); send(null); } catch (err) { send(String(err && err.message ? err.message : err)); }
    </script></body></html>`;

    let settled = false;
    const finish = (result: SandboxResult) => {
      if (settled) return;
      settled = true;
      window.removeEventListener('message', onMessage);
      clearTimeout(timer);
      frame.remove();
      resolve(result);
    };

    const onMessage = (event: MessageEvent) => {
      if (event.source !== frame.contentWindow) return;
      const data = event.data as { source?: unknown; lines?: unknown; error?: unknown } | null;
      if (!data || data.source !== 'ntech-sandbox') return;
      const lines = Array.isArray(data.lines) ? data.lines.map(String) : [];
      finish({ lines, error: typeof data.error === 'string' ? data.error : null });
    };

    const timer = setTimeout(() => {
      finish({ lines: [], error: 'Your program took too long to finish. Check for a loop that never ends.' });
    }, timeoutMs);

    window.addEventListener('message', onMessage);
    document.body.appendChild(frame);
  });
}
