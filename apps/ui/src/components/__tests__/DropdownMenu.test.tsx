import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '../DropdownMenu';
import { Button } from '../Button';

// Mock createPortal for testing
jest.mock('react-dom', () => ({
  ...jest.requireActual('react-dom'),
  createPortal: (children: React.ReactNode) => children,
}));

describe('DropdownMenu', () => {
  beforeEach(() => {
    // Clear any existing dropdowns
    document.body.innerHTML = '';
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.resetAllMocks();
  });

  describe('Basic Functionality', () => {
    it('should render trigger button', () => {
      render(
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>Open Menu</Button>
          </DropdownMenuTrigger>
        </DropdownMenu>
      );

      expect(screen.getByText('Open Menu')).toBeInTheDocument();
      expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
    });

    it('should open menu when trigger is clicked', () => {
      render(
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>Open Menu</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Menu Item</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );

      const trigger = screen.getByText('Open Menu');
      fireEvent.click(trigger);

      expect(screen.getByRole('menu')).toBeInTheDocument();
      expect(screen.getByText('Menu Item')).toBeInTheDocument();
      expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
    });

    it('should close menu when trigger is clicked again', () => {
      render(
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>Open Menu</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Menu Item</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );

      const trigger = screen.getByText('Open Menu');

      // Open menu
      fireEvent.click(trigger);
      expect(screen.getByRole('menu')).toBeInTheDocument();

      // Close menu
      fireEvent.click(trigger);
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('should close menu when menu item is clicked', () => {
      const onItemClick = jest.fn();

      render(
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>Open Menu</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={onItemClick}>Menu Item</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );

      const trigger = screen.getByText('Open Menu');
      fireEvent.click(trigger);

      const menuItem = screen.getByText('Menu Item');
      fireEvent.click(menuItem);

      expect(onItemClick).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });
  });

  describe('Keyboard Navigation', () => {
    it('should close menu when Escape key is pressed', () => {
      render(
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>Open Menu</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Menu Item</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );

      const trigger = screen.getByText('Open Menu');
      fireEvent.click(trigger);

      expect(screen.getByRole('menu')).toBeInTheDocument();

      fireEvent.keyDown(document, { key: 'Escape' });

      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });
  });

  describe('Outside Click', () => {
    it('should close menu when clicking outside', () => {
      render(
        <div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button>Open Menu</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Menu Item</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <div data-testid="outside-element">Outside</div>
        </div>
      );

      const trigger = screen.getByText('Open Menu');
      fireEvent.click(trigger);

      expect(screen.getByRole('menu')).toBeInTheDocument();

      const outsideElement = screen.getByTestId('outside-element');
      fireEvent.mouseDown(outsideElement);

      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });
  });

  describe('Controlled Mode', () => {
    it('should work in controlled mode', () => {
      const onOpenChange = jest.fn();

      render(
        <DropdownMenu open={true} onOpenChange={onOpenChange}>
          <DropdownMenuTrigger asChild>
            <Button>Open Menu</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Menu Item</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );

      // Menu should be open
      expect(screen.getByRole('menu')).toBeInTheDocument();
      expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');

      // Clicking trigger should call onOpenChange
      const trigger = screen.getByText('Open Menu');
      fireEvent.click(trigger);

      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
  });

  describe('Menu Items', () => {
    it('should render multiple menu items', () => {
      render(
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>Open Menu</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Item 1</DropdownMenuItem>
            <DropdownMenuItem>Item 2</DropdownMenuItem>
            <DropdownMenuItem>Item 3</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );

      const trigger = screen.getByText('Open Menu');
      fireEvent.click(trigger);

      expect(screen.getByText('Item 1')).toBeInTheDocument();
      expect(screen.getByText('Item 2')).toBeInTheDocument();
      expect(screen.getByText('Item 3')).toBeInTheDocument();
    });

    it('should handle disabled menu items', () => {
      const onItemClick = jest.fn();

      render(
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>Open Menu</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem disabled onClick={onItemClick}>
              Disabled Item
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );

      const trigger = screen.getByText('Open Menu');
      fireEvent.click(trigger);

      const disabledItem = screen.getByText('Disabled Item');
      expect(disabledItem).toHaveAttribute('aria-disabled', 'true');

      fireEvent.click(disabledItem);

      expect(onItemClick).not.toHaveBeenCalled();
      expect(screen.getByRole('menu')).toBeInTheDocument(); // Menu should stay open
    });

    it('should render separator', () => {
      render(
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>Open Menu</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Item 1</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Item 2</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );

      const trigger = screen.getByText('Open Menu');
      fireEvent.click(trigger);

      const separator = screen.getByRole('separator');
      expect(separator).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA attributes', () => {
      render(
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>Open Menu</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Menu Item</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );

      const trigger = screen.getByRole('button');
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
      expect(trigger).toHaveAttribute('aria-haspopup', 'menu');

      fireEvent.click(trigger);

      expect(trigger).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByRole('menu')).toBeInTheDocument();
      expect(screen.getByRole('menuitem')).toBeInTheDocument();
    });
  });

  describe('Custom Classes', () => {
    it('should apply custom className to content', () => {
      render(
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>Open Menu</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="custom-dropdown-class">
            <DropdownMenuItem>Menu Item</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );

      const trigger = screen.getByText('Open Menu');
      fireEvent.click(trigger);

      const menu = screen.getByRole('menu');
      expect(menu).toHaveClass('custom-dropdown-class');
    });

    it('should apply custom className to menu items', () => {
      render(
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>Open Menu</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem className="custom-item-class">Menu Item</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );

      const trigger = screen.getByText('Open Menu');
      fireEvent.click(trigger);

      const menuItem = screen.getByText('Menu Item');
      expect(menuItem).toHaveClass('custom-item-class');
    });
  });

  describe('AsChild Prop', () => {
    it('should work with asChild prop on trigger', () => {
      render(
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <div data-testid="custom-trigger">Custom Trigger</div>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Menu Item</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );

      expect(screen.getByTestId('custom-trigger')).toBeInTheDocument();
    });

    it('should work with asChild prop on menu item', () => {
      render(
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>Open Menu</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem asChild>
              <div data-testid="custom-menu-item">Custom Item</div>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );

      const trigger = screen.getByText('Open Menu');
      fireEvent.click(trigger);

      expect(screen.getByTestId('custom-menu-item')).toBeInTheDocument();
    });
  });

  describe('Alignment', () => {
    it('should support different alignment options', () => {
      const { rerender } = render(
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>Open Menu</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem>Menu Item</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );

      const trigger = screen.getByText('Open Menu');
      fireEvent.click(trigger);

      const menu = screen.getByRole('menu');
      expect(menu).toHaveClass('origin-top-left');

      fireEvent.click(trigger); // Close menu

      rerender(
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>Open Menu</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>Menu Item</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );

      fireEvent.click(trigger);
      const menuEnd = screen.getByRole('menu');
      expect(menuEnd).toHaveClass('origin-top-right');
    });
  });

  describe('Error Handling', () => {
    it('should throw error when useDropdownMenu is used outside provider', () => {
      // Suppress console.error for this test
      const originalError = console.error;
      console.error = jest.fn();

      expect(() => {
        render(<DropdownMenuContent>Test</DropdownMenuContent>);
      }).toThrow('useDropdownMenu must be used within a DropdownMenuRoot');

      console.error = originalError;
    });
  });
});
