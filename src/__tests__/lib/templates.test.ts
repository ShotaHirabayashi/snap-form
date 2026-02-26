import { describe, it, expect } from 'vitest';
import { templates } from '@/lib/templates';

describe('templates', () => {
  it('has 4 templates', () => {
    expect(templates).toHaveLength(4);
  });

  it('each template has required fields', () => {
    for (const t of templates) {
      expect(t.key).toBeTruthy();
      expect(t.name).toBeTruthy();
      expect(t.title).toBeTruthy();
      expect(t.questions.length).toBeGreaterThan(0);
    }
  });

  it('all question types are valid', () => {
    const validTypes = ['text', 'textarea', 'radio', 'checkbox', 'select', 'number', 'date'];
    for (const t of templates) {
      for (const q of t.questions) {
        expect(validTypes).toContain(q.type);
      }
    }
  });

  it('choice-type questions have options', () => {
    const choiceTypes = ['radio', 'checkbox', 'select'];
    for (const t of templates) {
      for (const q of t.questions) {
        if (choiceTypes.includes(q.type)) {
          expect(q.options).toBeDefined();
          expect(q.options!.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('contains expected template keys', () => {
    const keys = templates.map((t) => t.key);
    expect(keys).toContain('survey');
    expect(keys).toContain('rsvp');
    expect(keys).toContain('poll');
    expect(keys).toContain('satisfaction');
  });
});
