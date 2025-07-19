/**
 * @jest-environment jsdom
 */
import { render, screen } from '@testing-library/react';

// Simple test to verify Jest configuration
describe('Jest Configuration Test', () => {
  it('should run tests successfully', () => {
    expect(true).toBe(true);
  });

  it('should have access to DOM environment', () => {
    const div = document.createElement('div');
    div.textContent = 'Test';
    expect(div.textContent).toBe('Test');
  });
});
