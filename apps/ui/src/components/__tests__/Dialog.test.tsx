import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '../Dialog';
import { Button } from '../Button';

// Mock Lucide React icons
jest.mock('lucide-react', () => ({
  X: ({ className, ...props }: any) => (
    <div data-testid="x-icon" className={className} {...props} />
  ),
}));

describe('Dialog', () => {
  beforeEach(() => {
    // Clear any existing dialogs
    document.body.innerHTML = '';
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.resetAllMocks();
  });

  describe('Basic Functionality', () => {
    it('should render dialog content when open', () => {
      const onOpenChange = jest.fn();

      render(
        <Dialog open={true} onOpenChange={onOpenChange}>
          <Dialog.Portal>
            <Dialog.Overlay data-testid="dialog-overlay" />
            <Dialog.Content data-testid="dialog-content">
              <Dialog.Header>
                <Dialog.Title>Dialog Title</Dialog.Title>
                <Dialog.Description>Dialog Description</Dialog.Description>
              </Dialog.Header>
              <div>Dialog Content</div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog>
      );

      expect(screen.getByTestId('dialog-content')).toBeInTheDocument();
      expect(screen.getByText('Dialog Title')).toBeInTheDocument();
      expect(screen.getByText('Dialog Description')).toBeInTheDocument();
      expect(screen.getByText('Dialog Content')).toBeInTheDocument();
    });

    it('should not render dialog content when closed', () => {
      const onOpenChange = jest.fn();

      render(
        <Dialog open={false} onOpenChange={onOpenChange}>
          <Dialog.Portal>
            <Dialog.Overlay data-testid="dialog-overlay" />
            <Dialog.Content data-testid="dialog-content">
              <Dialog.Header>
                <Dialog.Title>Dialog Title</Dialog.Title>
                <Dialog.Description>Dialog Description</Dialog.Description>
              </Dialog.Header>
              <div>Dialog Content</div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog>
      );

      expect(screen.queryByTestId('dialog-content')).not.toBeInTheDocument();
    });

    it('should call onOpenChange when close button is clicked', () => {
      const onOpenChange = jest.fn();

      render(
        <Dialog open={true} onOpenChange={onOpenChange}>
          <Dialog.Portal>
            <Dialog.Overlay data-testid="dialog-overlay" />
            <Dialog.Content data-testid="dialog-content">
              <Dialog.Header>
                <Dialog.Title>Dialog Title</Dialog.Title>
              </Dialog.Header>
              <div>Dialog Content</div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog>
      );

      const closeButton = screen.getByLabelText('Close dialog');
      fireEvent.click(closeButton);

      expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it('should call onOpenChange when Dialog.Close is clicked', () => {
      const onOpenChange = jest.fn();

      render(
        <Dialog open={true} onOpenChange={onOpenChange}>
          <Dialog.Portal>
            <Dialog.Overlay data-testid="dialog-overlay" />
            <Dialog.Content data-testid="dialog-content">
              <Dialog.Header>
                <Dialog.Title>Dialog Title</Dialog.Title>
              </Dialog.Header>
              <div>Dialog Content</div>
              <Dialog.Footer>
                <Dialog.Close asChild>
                  <Button variant="outline">Cancel</Button>
                </Dialog.Close>
              </Dialog.Footer>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog>
      );

      const cancelButton = screen.getByText('Cancel');
      fireEvent.click(cancelButton);

      expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it('should render trigger button', () => {
      const onOpenChange = jest.fn();

      render(
        <Dialog open={false} onOpenChange={onOpenChange}>
          <Dialog.Trigger asChild>
            <Button>Open Dialog</Button>
          </Dialog.Trigger>
        </Dialog>
      );

      expect(screen.getByText('Open Dialog')).toBeInTheDocument();
    });

    it('should call onOpenChange when trigger is clicked', () => {
      const onOpenChange = jest.fn();

      render(
        <Dialog open={false} onOpenChange={onOpenChange}>
          <Dialog.Trigger asChild>
            <Button>Open Dialog</Button>
          </Dialog.Trigger>
        </Dialog>
      );

      const triggerButton = screen.getByText('Open Dialog');
      fireEvent.click(triggerButton);

      expect(onOpenChange).toHaveBeenCalledWith(true);
    });
  });

  describe('Keyboard Navigation', () => {
    it('should call onOpenChange when Escape key is pressed', () => {
      const onOpenChange = jest.fn();

      render(
        <Dialog open={true} onOpenChange={onOpenChange}>
          <Dialog.Portal>
            <Dialog.Overlay data-testid="dialog-overlay" />
            <Dialog.Content data-testid="dialog-content">
              <Dialog.Header>
                <Dialog.Title>Dialog Title</Dialog.Title>
              </Dialog.Header>
              <div>Dialog Content</div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog>
      );

      fireEvent.keyDown(document, { key: 'Escape' });

      expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it('should not call onOpenChange when Escape key is pressed if closeOnEscape is false', () => {
      const onOpenChange = jest.fn();

      render(
        <Dialog open={true} onOpenChange={onOpenChange}>
          <Dialog.Portal>
            <Dialog.Overlay data-testid="dialog-overlay" />
            <Dialog.Content data-testid="dialog-content" closeOnEscape={false}>
              <Dialog.Header>
                <Dialog.Title>Dialog Title</Dialog.Title>
              </Dialog.Header>
              <div>Dialog Content</div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog>
      );

      fireEvent.keyDown(document, { key: 'Escape' });

      expect(onOpenChange).not.toHaveBeenCalled();
    });
  });

  describe('Overlay Behavior', () => {
    it('should render overlay when dialog is open', () => {
      const onOpenChange = jest.fn();

      render(
        <Dialog open={true} onOpenChange={onOpenChange}>
          <Dialog.Portal>
            <Dialog.Overlay data-testid="dialog-overlay" />
            <Dialog.Content data-testid="dialog-content">
              <div>Dialog Content</div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog>
      );

      expect(screen.getByTestId('dialog-overlay')).toBeInTheDocument();
    });

    it('should call onOpenChange when overlay is clicked', () => {
      const onOpenChange = jest.fn();

      render(
        <Dialog open={true} onOpenChange={onOpenChange}>
          <Dialog.Portal>
            <Dialog.Overlay data-testid="dialog-overlay" />
            <Dialog.Content data-testid="dialog-content">
              <div>Dialog Content</div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog>
      );

      const overlay = screen.getByTestId('dialog-overlay');
      fireEvent.click(overlay);

      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
  });

  describe('Size Variants', () => {
    it('should apply small size class', () => {
      render(
        <Dialog open={true} onOpenChange={() => {}}>
          <Dialog.Portal>
            <Dialog.Overlay />
            <Dialog.Content data-testid="dialog-content" size="sm">
              <div>Content</div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog>
      );

      const content = screen.getByTestId('dialog-content');
      expect(content).toHaveClass('max-w-sm');
    });

    it('should apply medium size class (default)', () => {
      render(
        <Dialog open={true} onOpenChange={() => {}}>
          <Dialog.Portal>
            <Dialog.Overlay />
            <Dialog.Content data-testid="dialog-content" size="md">
              <div>Content</div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog>
      );

      const content = screen.getByTestId('dialog-content');
      expect(content).toHaveClass('max-w-lg');
    });

    it('should apply large size class', () => {
      render(
        <Dialog open={true} onOpenChange={() => {}}>
          <Dialog.Portal>
            <Dialog.Overlay />
            <Dialog.Content data-testid="dialog-content" size="lg">
              <div>Content</div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog>
      );

      const content = screen.getByTestId('dialog-content');
      expect(content).toHaveClass('max-w-2xl');
    });

    it('should apply extra large size class', () => {
      render(
        <Dialog open={true} onOpenChange={() => {}}>
          <Dialog.Portal>
            <Dialog.Overlay />
            <Dialog.Content data-testid="dialog-content" size="xl">
              <div>Content</div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog>
      );

      const content = screen.getByTestId('dialog-content');
      expect(content).toHaveClass('max-w-4xl');
    });

    it('should apply full size class', () => {
      render(
        <Dialog open={true} onOpenChange={() => {}}>
          <Dialog.Portal>
            <Dialog.Overlay />
            <Dialog.Content data-testid="dialog-content" size="full">
              <div>Content</div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog>
      );

      const content = screen.getByTestId('dialog-content');
      expect(content).toHaveClass('max-w-[calc(100vw-2rem)]');
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA attributes', () => {
      render(
        <Dialog open={true} onOpenChange={() => {}}>
          <Dialog.Portal>
            <Dialog.Overlay />
            <Dialog.Content data-testid="dialog-content">
              <div>Content</div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog>
      );

      const content = screen.getByTestId('dialog-content');
      expect(content).toHaveAttribute('role', 'dialog');
      expect(content).toHaveAttribute('aria-modal', 'true');
    });

    it('should have accessible close button', () => {
      render(
        <Dialog open={true} onOpenChange={() => {}}>
          <Dialog.Portal>
            <Dialog.Overlay />
            <Dialog.Content data-testid="dialog-content">
              <div>Content</div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog>
      );

      const closeButton = screen.getByLabelText('Close dialog');
      expect(closeButton).toBeInTheDocument();
      expect(closeButton).toHaveAttribute('aria-label', 'Close dialog');
    });

    it('should not render close button when showCloseButton is false', () => {
      render(
        <Dialog open={true} onOpenChange={() => {}}>
          <Dialog.Portal>
            <Dialog.Overlay />
            <Dialog.Content data-testid="dialog-content" showCloseButton={false}>
              <div>Content</div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog>
      );

      const closeButton = screen.queryByLabelText('Close dialog');
      expect(closeButton).not.toBeInTheDocument();
    });
  });

  describe('Custom Classes', () => {
    it('should apply custom className to content', () => {
      render(
        <Dialog open={true} onOpenChange={() => {}}>
          <Dialog.Portal>
            <Dialog.Overlay />
            <Dialog.Content className="custom-dialog-class" data-testid="custom-dialog-content">
              Custom Content
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog>
      );

      const content = screen.getByTestId('custom-dialog-content');
      expect(content).toHaveClass('custom-dialog-class');
    });

    it('should apply custom className to overlay', () => {
      render(
        <Dialog open={true} onOpenChange={() => {}}>
          <Dialog.Portal>
            <Dialog.Overlay className="custom-overlay-class" data-testid="custom-overlay" />
            <Dialog.Content>Content</Dialog.Content>
          </Dialog.Portal>
        </Dialog>
      );

      const overlay = screen.getByTestId('custom-overlay');
      expect(overlay).toHaveClass('custom-overlay-class');
    });
  });

  describe('AsChild Prop', () => {
    it('should work with asChild prop on trigger', () => {
      render(
        <Dialog open={false} onOpenChange={() => {}}>
          <Dialog.Trigger asChild>
            <div data-testid="custom-trigger">Custom Trigger</div>
          </Dialog.Trigger>
        </Dialog>
      );

      expect(screen.getByTestId('custom-trigger')).toBeInTheDocument();
    });

    it('should work with asChild prop on close', () => {
      render(
        <Dialog open={true} onOpenChange={() => {}}>
          <Dialog.Portal>
            <Dialog.Overlay />
            <Dialog.Content>
              <Dialog.Close asChild>
                <div data-testid="custom-close">Custom Close</div>
              </Dialog.Close>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog>
      );

      expect(screen.getByTestId('custom-close')).toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    it('should throw error when useDialog is used outside provider', () => {
      // Suppress console.error for this test
      const originalError = console.error;
      console.error = jest.fn();

      expect(() => {
        render(<DialogContent>Test</DialogContent>);
      }).toThrow('useDialog must be used within a DialogRoot');

      console.error = originalError;
    });
  });

  describe('Portal Behavior', () => {
    it('should render dialog content in portal', () => {
      render(
        <Dialog open={true} onOpenChange={() => {}}>
          <Dialog.Portal>
            <Dialog.Overlay />
            <Dialog.Content data-testid="dialog-content">Test Content</Dialog.Content>
          </Dialog.Portal>
        </Dialog>
      );

      // Dialog content should be in body
      const content = screen.getByTestId('dialog-content');
      expect(content).toBeInTheDocument();
      expect(document.body).toContainElement(content);
    });

    it('should not render portal when container is null', () => {
      const DialogWithNullContainer = () => (
        <Dialog open={true} onOpenChange={() => {}}>
          <Dialog.Portal container={null}>
            <Dialog.Content>Test</Dialog.Content>
          </Dialog.Portal>
        </Dialog>
      );

      render(<DialogWithNullContainer />);
      expect(screen.queryByText('Test')).not.toBeInTheDocument();
    });
  });
});
