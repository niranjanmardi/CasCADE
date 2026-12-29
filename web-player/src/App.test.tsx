import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

describe('CasCade Web Player App shell & responsive navigation', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({ data: [], results: [] }),
      })),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders desktop sidebar, mobile bottom nav, theme toggle, and navigates cleanly', async () => {
    render(<App />);

    expect(screen.getByLabelText('Sidebar navigation')).toBeInTheDocument();
    expect(screen.getByLabelText('Mobile navigation')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();

    // Switch theme between light and dark
    const themeBtns = screen.getAllByLabelText(/Switch to dark theme/i);
    await act(async () => {
      fireEvent.click(themeBtns[0]);
    });
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    // Navigate to Search, Library, Favorites, Queue
    await act(async () => {
      fireEvent.click(screen.getAllByText('Search')[0]);
    });
    expect(screen.getByLabelText('Search music')).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getAllByText('Library')[0]);
    });
    expect(screen.getByText(/Import Audio Files/i)).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getAllByText('Favorites')[0]);
    });
    expect(screen.getByText(/No favorite tracks yet/i)).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getAllByText('Queue')[0]);
    });
    expect(screen.getByText(/Playback Queue/i)).toBeInTheDocument();
  });
});
