// Practice-exercise checks. Pure functions so they can be unit tested.
// These run in the browser. They are practice aids, not graded results.
import { z } from 'zod';
import type { PracticeCheck } from './types';

const practiceCheckSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('html_contains'), selector: z.string().min(1).max(100), text: z.string().max(200).optional() }),
  z.object({
    kind: z.literal('css_rule'),
    selector: z.string().min(1).max(100),
    property: z.string().min(1).max(50),
    value: z.string().min(1).max(100),
  }),
  z.object({ kind: z.literal('js_output'), expected: z.string().max(2000) }),
]);

// Database values are untrusted JSON. Anything that does not match becomes "no check".
export function parsePracticeCheck(value: unknown): PracticeCheck {
  const parsed = practiceCheckSchema.safeParse(value);
  return parsed.success ? parsed.data : {};
}

export interface CheckResult {
  passed: boolean;
  message: string;
}

export function checkHtml(source: string, selector: string, text?: string): CheckResult {
  const doc = new DOMParser().parseFromString(source, 'text/html');
  let element: Element | null = null;
  try {
    element = doc.querySelector(selector);
  } catch {
    return { passed: false, message: 'The exercise check is misconfigured.' };
  }
  if (!element) {
    return { passed: false, message: `Add a <${selector}> element.` };
  }
  if (text && !(element.textContent ?? '').toLowerCase().includes(text.toLowerCase())) {
    return { passed: false, message: `The ${selector} should include the text "${text}".` };
  }
  return { passed: true, message: `Good. Your ${selector} is in place.` };
}

// Simple rule parser: finds "selector { property: value; }" blocks in plain CSS text.
// It does not handle at-rules or nesting, which the exercises do not need.
export function checkCss(source: string, selector: string, property: string, value: string): CheckResult {
  const withoutComments = source.replace(/\/\*[\s\S]*?\*\//g, '');
  const wantedSelector = selector.trim().toLowerCase();
  const wantedProperty = property.trim().toLowerCase();
  const wantedValue = normaliseValue(value);

  const blockPattern = /([^{}]+)\{([^{}]*)\}/g;
  let match: RegExpExecArray | null;
  while ((match = blockPattern.exec(withoutComments)) !== null) {
    const selectors = (match[1] ?? '').split(',').map((item) => item.trim().toLowerCase());
    if (!selectors.includes(wantedSelector)) continue;

    for (const declaration of (match[2] ?? '').split(';')) {
      const colon = declaration.indexOf(':');
      if (colon === -1) continue;
      const name = declaration.slice(0, colon).trim().toLowerCase();
      const current = normaliseValue(declaration.slice(colon + 1));
      if (name === wantedProperty && current === wantedValue) {
        return { passed: true, message: `Good. ${selector} sets ${property} to ${value}.` };
      }
    }
  }
  return { passed: false, message: `Add a rule for ${selector} that sets ${property}: ${value};` };
}

function normaliseValue(raw: string): string {
  return raw.replace(/!important/i, '').trim().replace(/\s+/g, ' ').toLowerCase();
}

// Compare what the learner's program printed with the expected output.
export function checkJsOutput(printedLines: string[], expected: string): CheckResult {
  const actual = printedLines.map((line) => line.trimEnd()).join('\n').trim();
  const wanted = expected.trim();
  if (actual === wanted) {
    return { passed: true, message: 'Correct. The output matches.' };
  }
  return { passed: false, message: `Expected the output "${wanted}". Your program printed "${actual || 'nothing'}".` };
}
