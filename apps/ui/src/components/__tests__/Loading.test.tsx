import { render, screen } from '@testing-library/react';
import { Loading } from '../../components/Loading';

describe('Loading Component', () => {
  describe('Spinner Variant', () => {
    it('should render spinner by default', () => {
      render(<Loading data-testid="loading" />);
      const loading = screen.getByTestId('loading');
      expect(loading).toBeInTheDocument();

      // Check for SVG spinner
      const svg = loading.querySelector('svg');
      expect(svg).toBeInTheDocument();
      expect(svg).toHaveClass('animate-spin');
    });

    it('should render spinner variant explicitly', () => {
      render(<Loading variant="spinner" data-testid="loading" />);
      const loading = screen.getByTestId('loading');
      const svg = loading.querySelector('svg');
      expect(svg).toBeInTheDocument();
      expect(svg).toHaveClass('animate-spin');
    });

    it('should apply different sizes for spinner', () => {
      const { rerender } = render(<Loading variant="spinner" size="sm" data-testid="loading" />);
      let svg = screen.getByTestId('loading').querySelector('svg');
      expect(svg).toHaveClass('h-4', 'w-4');

      rerender(<Loading variant="spinner" size="md" data-testid="loading" />);
      svg = screen.getByTestId('loading').querySelector('svg');
      expect(svg).toHaveClass('h-6', 'w-6');

      rerender(<Loading variant="spinner" size="lg" data-testid="loading" />);
      svg = screen.getByTestId('loading').querySelector('svg');
      expect(svg).toHaveClass('h-8', 'w-8');

      rerender(<Loading variant="spinner" size="xl" data-testid="loading" />);
      svg = screen.getByTestId('loading').querySelector('svg');
      expect(svg).toHaveClass('h-12', 'w-12');
    });
  });

  describe('Dots Variant', () => {
    it('should render dots variant', () => {
      render(<Loading variant="dots" data-testid="loading" />);
      const loading = screen.getByTestId('loading');
      expect(loading).toBeInTheDocument();

      // Check for dots (should have 3 dots)
      const dots = loading.querySelectorAll('div div');
      expect(dots).toHaveLength(3);

      dots.forEach(dot => {
        expect(dot).toHaveClass('rounded-full', 'bg-current', 'animate-bounce');
      });
    });

    it('should apply different spacing for dots', () => {
      render(<Loading variant="dots" data-testid="loading" />);
      const loading = screen.getByTestId('loading');
      expect(loading).toHaveClass('flex', 'items-center', 'justify-center', 'space-x-1');
    });

    it('should have staggered animation delays', () => {
      render(<Loading variant="dots" data-testid="loading" />);
      const loading = screen.getByTestId('loading');
      const dots = loading.querySelectorAll('div div');

      expect(dots[0]).toHaveStyle('animation-delay: 0s');
      expect(dots[1]).toHaveStyle('animation-delay: 0.1s');
      expect(dots[2]).toHaveStyle('animation-delay: 0.2s');
    });
  });

  describe('Pulse Variant', () => {
    it('should render pulse variant', () => {
      render(<Loading variant="pulse" data-testid="loading" />);
      const loading = screen.getByTestId('loading');
      expect(loading).toBeInTheDocument();
      expect(loading).toHaveClass('rounded-md', 'bg-current', 'animate-pulse');
    });

    it('should apply different sizes for pulse', () => {
      const { rerender } = render(<Loading variant="pulse" size="sm" data-testid="loading" />);
      let loading = screen.getByTestId('loading');
      expect(loading).toHaveClass('h-4', 'w-4');

      rerender(<Loading variant="pulse" size="md" data-testid="loading" />);
      loading = screen.getByTestId('loading');
      expect(loading).toHaveClass('h-6', 'w-6');

      rerender(<Loading variant="pulse" size="lg" data-testid="loading" />);
      loading = screen.getByTestId('loading');
      expect(loading).toHaveClass('h-8', 'w-8');

      rerender(<Loading variant="pulse" size="xl" data-testid="loading" />);
      loading = screen.getByTestId('loading');
      expect(loading).toHaveClass('h-12', 'w-12');
    });
  });

  describe('Common Props', () => {
    it('should apply custom className', () => {
      render(<Loading className="custom-class" data-testid="loading" />);
      const loading = screen.getByTestId('loading');
      expect(loading).toHaveClass('custom-class');
    });

    it('should forward ref correctly', () => {
      const ref = { current: null };
      render(<Loading ref={ref} />);
      expect(ref.current).toBeInstanceOf(HTMLDivElement);
    });

    it('should handle additional props', () => {
      render(<Loading data-testid="loading" role="status" aria-label="Loading..." />);
      const loading = screen.getByTestId('loading');
      expect(loading).toHaveAttribute('role', 'status');
      expect(loading).toHaveAttribute('aria-label', 'Loading...');
    });

    it('should have default medium size', () => {
      render(<Loading variant="spinner" data-testid="loading" />);
      const loading = screen.getByTestId('loading');
      const svg = loading.querySelector('svg');
      expect(svg).toHaveClass('h-6', 'w-6');
    });
  });

  describe('Accessibility', () => {
    it('should be screen reader friendly with spinner', () => {
      render(<Loading variant="spinner" data-testid="loading" aria-label="Loading content" />);
      const loading = screen.getByTestId('loading');
      expect(loading).toHaveAttribute('aria-label', 'Loading content');
    });

    it('should support role attribute', () => {
      render(<Loading variant="dots" data-testid="loading" role="status" />);
      const loading = screen.getByTestId('loading');
      expect(loading).toHaveAttribute('role', 'status');
    });

    it('should support aria-live attribute', () => {
      render(<Loading variant="pulse" data-testid="loading" aria-live="polite" />);
      const loading = screen.getByTestId('loading');
      expect(loading).toHaveAttribute('aria-live', 'polite');
    });
  });

  describe('Integration Scenarios', () => {
    it('should work in button context', () => {
      render(
        <button disabled>
          <Loading variant="spinner" size="sm" />
          Loading...
        </button>
      );

      expect(screen.getByText('Loading...')).toBeInTheDocument();
      expect(screen.getByRole('button')).toBeDisabled();
    });

    it('should work as page loader', () => {
      render(
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <Loading variant="spinner" size="xl" className="mx-auto mb-4" />
            <p>Loading application...</p>
          </div>
        </div>
      );

      expect(screen.getByText('Loading application...')).toBeInTheDocument();
    });

    it('should work in card loading state', () => {
      render(
        <div className="border rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <Loading variant="dots" size="sm" />
            <span>Fetching data...</span>
          </div>
        </div>
      );

      expect(screen.getByText('Fetching data...')).toBeInTheDocument();
    });
  });
});
