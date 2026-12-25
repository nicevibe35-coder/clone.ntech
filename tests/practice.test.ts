import { describe, expect, it } from 'vitest';
import { checkCss, checkHtml, checkJsOutput, parsePracticeCheck } from '@/lib/practice';

describe('checkHtml', () => {
  it('passes when the element exists and contains the text', () => {
    const result = checkHtml('<html><body><h1>Hello world</h1></body></html>', 'h1', 'Hello');
    expect(result.passed).toBe(true);
  });

  it('fails when the element is missing', () => {
    const result = checkHtml('<html><body><p>Hi</p></body></html>', 'h1');
    expect(result.passed).toBe(false);
    expect(result.message).toContain('<h1>');
  });

  it('fails when the text is missing', () => {
    expect(checkHtml('<h1>Goodbye</h1>', 'h1', 'Hello').passed).toBe(false);
  });
});

describe('checkCss', () => {
  it('finds a declaration in a rule', () => {
    expect(checkCss('p { color: black; }', 'p', 'color', 'black').passed).toBe(true);
  });

  it('ignores case, spacing and comments', () => {
    const css = '/* note */ P {  COLOR :  Black !important ; }';
    expect(checkCss(css, 'p', 'color', 'black').passed).toBe(true);
  });

  it('matches one selector inside a comma list', () => {
    expect(checkCss('h1, p { color: black; }', 'p', 'color', 'black').passed).toBe(true);
  });

  it('fails for a different value or selector', () => {
    expect(checkCss('p { color: red; }', 'p', 'color', 'black').passed).toBe(false);
    expect(checkCss('div { color: black; }', 'p', 'color', 'black').passed).toBe(false);
  });
});

describe('checkJsOutput', () => {
  it('compares printed lines with the expected text', () => {
    expect(checkJsOutput(['Hello, N-Tech'], 'Hello, N-Tech').passed).toBe(true);
    expect(checkJsOutput(['10 '], '10').passed).toBe(true);
  });

  it('fails and reports what was printed', () => {
    const result = checkJsOutput(['9'], '10');
    expect(result.passed).toBe(false);
    expect(result.message).toContain('9');
  });
});

describe('parsePracticeCheck', () => {
  it('accepts a valid check', () => {
    expect(parsePracticeCheck({ kind: 'js_output', expected: '1' })).toEqual({ kind: 'js_output', expected: '1' });
  });

  it('rejects malformed values', () => {
    expect(parsePracticeCheck({ kind: 'unknown' })).toEqual({});
    expect(parsePracticeCheck(null)).toEqual({});
  });
});
