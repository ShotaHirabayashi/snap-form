import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import FormRenderer from '@/components/FormRenderer';
import { Question } from '@/lib/types';

const mockQuestions: Question[] = [
  { id: '1', type: 'text', label: 'Your Name', required: true, placeholder: 'Enter name' },
  { id: '2', type: 'radio', label: 'Color', required: false, options: ['Red', 'Blue'] },
  { id: '3', type: 'select', label: 'Size', required: false, options: ['S', 'M', 'L'] },
  { id: '4', type: 'textarea', label: 'Comments', required: false },
  { id: '5', type: 'checkbox', label: 'Options', required: false, options: ['X', 'Y'] },
  { id: '6', type: 'number', label: 'Age', required: false },
  { id: '7', type: 'date', label: 'Birth Date', required: false },
];

const noop = async () => {};

describe('FormRenderer', () => {
  it('renders all question labels', () => {
    render(<FormRenderer questions={mockQuestions} onSubmit={noop} />);
    for (const q of mockQuestions) {
      expect(screen.getByText(q.label, { exact: false })).toBeInTheDocument();
    }
  });

  it('renders submit button', () => {
    render(<FormRenderer questions={mockQuestions} onSubmit={noop} />);
    const buttons = screen.getAllByRole('button', { name: '回答を送信' });
    expect(buttons.length).toBeGreaterThanOrEqual(1);
  });

  it('shows required indicator for required fields', () => {
    render(<FormRenderer questions={mockQuestions} onSubmit={noop} />);
    const asterisks = screen.getAllByText('*');
    expect(asterisks.length).toBeGreaterThan(0);
  });

  it('renders radio options', () => {
    render(<FormRenderer questions={mockQuestions} onSubmit={noop} />);
    const reds = screen.getAllByText('Red');
    expect(reds.length).toBeGreaterThanOrEqual(1);
    const blues = screen.getAllByText('Blue');
    expect(blues.length).toBeGreaterThanOrEqual(1);
  });

  it('renders select options', () => {
    render(<FormRenderer questions={mockQuestions} onSubmit={noop} />);
    const sOptions = screen.getAllByText('S');
    expect(sOptions.length).toBeGreaterThanOrEqual(1);
  });

  it('renders checkbox options', () => {
    render(<FormRenderer questions={mockQuestions} onSubmit={noop} />);
    const xOptions = screen.getAllByText('X');
    expect(xOptions.length).toBeGreaterThanOrEqual(1);
    const yOptions = screen.getAllByText('Y');
    expect(yOptions.length).toBeGreaterThanOrEqual(1);
  });
});
