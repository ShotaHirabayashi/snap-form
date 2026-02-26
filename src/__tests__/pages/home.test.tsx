import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';

vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: { children: React.ReactNode; href: string; [key: string]: unknown }) =>
    React.createElement('a', { href, ...props }, children),
}));

import HomePage from '@/app/page';

describe('HomePage', () => {
  it('renders hero section', () => {
    render(React.createElement(HomePage));
    expect(screen.getByText('30秒でフォームを作成')).toBeInTheDocument();
  });

  it('renders CTA button', () => {
    render(React.createElement(HomePage));
    expect(screen.getByText('無料でフォームを作成')).toBeInTheDocument();
  });

  it('renders all feature cards', () => {
    render(React.createElement(HomePage));
    expect(screen.getByText('30秒で作成')).toBeInTheDocument();
    expect(screen.getByText('URLで共有')).toBeInTheDocument();
    expect(screen.getByText('リアルタイム集計')).toBeInTheDocument();
  });

  it('renders template previews', () => {
    render(React.createElement(HomePage));
    expect(screen.getByText('テンプレートから始める')).toBeInTheDocument();
  });

  it('renders footer', () => {
    render(React.createElement(HomePage));
    expect(screen.getByText('Powered by SnapForm')).toBeInTheDocument();
  });
});
