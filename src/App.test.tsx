import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

describe('App', () => {
  it('renders the application title', () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByText('Contribution Fairness')).toBeInTheDocument();
    expect(screen.getByText(/Audit & Appeal Engine/i)).toBeInTheDocument();
  });
});
