import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import QuestionEditor from '@/components/QuestionEditor';
import { Question } from '@/lib/types';

const noop = () => {};

const textQuestion: Question = {
  id: '1',
  type: 'text',
  label: 'Test Question',
  required: false,
};

const radioQuestion: Question = {
  id: '2',
  type: 'radio',
  label: 'Radio Question',
  required: true,
  options: ['Option A', 'Option B'],
};

describe('QuestionEditor', () => {
  it('renders without error', () => {
    render(
      <QuestionEditor
        question={textQuestion}
        index={0}
        total={1}
        onChange={noop}
        onRemove={noop}
        onMoveUp={noop}
        onMoveDown={noop}
      />
    );
    expect(screen.getByText('質問 1')).toBeInTheDocument();
  });

  it('displays the question label in input', () => {
    render(
      <QuestionEditor
        question={textQuestion}
        index={0}
        total={1}
        onChange={noop}
        onRemove={noop}
        onMoveUp={noop}
        onMoveDown={noop}
      />
    );
    expect(screen.getByDisplayValue('Test Question')).toBeInTheDocument();
  });

  it('renders options for radio type questions', () => {
    render(
      <QuestionEditor
        question={radioQuestion}
        index={0}
        total={2}
        onChange={noop}
        onRemove={noop}
        onMoveUp={noop}
        onMoveDown={noop}
      />
    );
    expect(screen.getByDisplayValue('Option A')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Option B')).toBeInTheDocument();
  });

  it('shows required checkbox', () => {
    render(
      <QuestionEditor
        question={textQuestion}
        index={0}
        total={1}
        onChange={noop}
        onRemove={noop}
        onMoveUp={noop}
        onMoveDown={noop}
      />
    );
    expect(screen.getByText('必須項目')).toBeInTheDocument();
  });
});
