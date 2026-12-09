import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorBoundary } from './ErrorBoundary';
import { ErrorTrigger } from './ErrorTrigger';

describe('ErrorBoundary', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders children when nothing throws', () => {
    render(
      <ErrorBoundary>
        <p>all good</p>
      </ErrorBoundary>,
    );
    expect(screen.getByText('all good')).toBeInTheDocument();
  });

  it('shows the fallback and logs when the test button throws', async () => {
    const user = userEvent.setup();
    render(
      <ErrorBoundary>
        <ErrorTrigger />
      </ErrorBoundary>,
    );
    await user.click(screen.getByRole('button', { name: /throw test error/iu }));
    expect(screen.getByRole('alert')).toHaveTextContent(/something went wrong/iu);
    expect(console.error).toHaveBeenCalledWith(
      'ErrorBoundary caught an error:',
      expect.any(Error),
      expect.any(String),
    );
  });

  it('recovers after "Try again"', async () => {
    const user = userEvent.setup();
    render(
      <ErrorBoundary>
        <ErrorTrigger />
      </ErrorBoundary>,
    );
    await user.click(screen.getByRole('button', { name: /throw test error/iu }));
    await user.click(screen.getByRole('button', { name: /try again/iu }));
    expect(screen.getByRole('button', { name: /throw test error/iu })).toBeInTheDocument();
  });
});
