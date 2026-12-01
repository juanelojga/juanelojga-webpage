import { describe, expect, it } from 'vitest';
import { convertMarkdocTables, parseMarkdocTable } from '../markdocTables';

describe('parseMarkdocTable', () => {
  it('splits rows on --- and cells on list items, keeping empty cells', () => {
    const body = ['- ', '- LLM', '- Agent', '---', '- Holds state', '- No', '- Yes'].join('\n');
    expect(parseMarkdocTable(body)).toEqual([
      ['', 'LLM', 'Agent'],
      ['Holds state', 'No', 'Yes'],
    ]);
  });

  it('joins indented continuation lines into the previous cell', () => {
    const body = ['- A', '  continued', '- **B**'].join('\n');
    expect(parseMarkdocTable(body)).toEqual([['A continued', '**B**']]);
  });
});

describe('convertMarkdocTables', () => {
  it('turns a Keystatic table tag into a GFM table and leaves other text alone', () => {
    const md = [
      'Intro',
      '',
      '{% table %}',
      '- ',
      '- A',
      '---',
      '- x | y',
      '- 1',
      '{% /table %}',
      '',
      'Outro',
    ].join('\n');
    expect(convertMarkdocTables(md)).toBe(
      ['Intro', '', '|  | A |', '| --- | --- |', '| x \\| y | 1 |', '', 'Outro'].join('\n')
    );
  });
});
