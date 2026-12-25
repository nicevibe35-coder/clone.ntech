'use client';
import { useState } from 'react';
import type { Exercise } from '@/lib/types';
import { checkCss, checkHtml, checkJsOutput, parsePracticeCheck, type CheckResult } from '@/lib/practice';
import { runJavaScript } from '../runJavaScript';
import { Button } from '@/components/ui/Button';
import { TextArea } from '@/components/ui/Field';

export function PracticeExercise({ exercise }: { exercise: Exercise }) {
  const [code, setCode] = useState(exercise.starter_code);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [running, setRunning] = useState(false);
  const check = parsePracticeCheck(exercise.practice_check);

  async function runCheck() {
    setRunning(true);
    setResult(null);
    try {
      if (check.kind === 'html_contains') {
        setResult(checkHtml(code, check.selector, check.text));
      } else if (check.kind === 'css_rule') {
        setResult(checkCss(code, check.selector, check.property, check.value));
      } else if (check.kind === 'js_output') {
        const sandbox = await runJavaScript(code);
        setResult(sandbox.error ? { passed: false, message: sandbox.error } : checkJsOutput(sandbox.lines, check.expected));
      } else {
        setResult({ passed: false, message: 'This exercise has no automatic check yet.' });
      }
    } finally {
      setRunning(false);
    }
  }

  const inputId = `code-${exercise.id}`;
  return (
    <div className="flex flex-col gap-3">
      <label htmlFor={inputId} className="text-sm font-medium">
        Your {exercise.language.toUpperCase()} code
      </label>
      <TextArea
        id={inputId}
        value={code}
        onChange={(event) => setCode(event.target.value)}
        spellCheck={false}
        rows={12}
        className="font-mono text-sm"
        aria-describedby={`${inputId}-status`}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={runCheck} disabled={running}>
          {running ? 'Checking…' : 'Check my code'}
        </Button>
        <Button variant="ghost" onClick={() => setCode(exercise.starter_code)}>
          Reset code
        </Button>
      </div>
      <p id={`${inputId}-status`} role="status" className="min-h-6 text-sm">
        {result ? (
          <>
            <span className="font-semibold">{result.passed ? 'Passed:' : 'Not yet:'}</span> {result.message}
          </>
        ) : null}
      </p>
      <p className="text-xs text-neutral-600">
        Practice checks run in your browser to give quick feedback. They are not graded results.
      </p>
    </div>
  );
}
