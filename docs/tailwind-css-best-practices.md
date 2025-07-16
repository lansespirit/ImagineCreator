# Tailwind CSS v4 Best Practices (2025)

## Overview

This document outlines the latest best practices for Tailwind CSS v4, incorporating the significant performance improvements, simplified configuration, and modern CSS features introduced in 2025.

## Key Features in Tailwind CSS v4

### Performance Improvements
- **5x faster full builds** and **100x faster incremental builds**
- **35% smaller installation size** despite including native packages rewritten in Rust
- **Oxide Engine**: New Rust-based engine for dramatically improved performance
- **Microsecond-level incremental builds** for real-time development

### Simplified Configuration
- **Zero configuration** required for most projects
- **CSS-first configuration** instead of JavaScript config files
- **Automatic content detection** with built-in heuristics
- **Single CSS import** using `@import "tailwindcss"`

### Modern CSS Features
- **Cascade layers** with real `@layer` rules
- **Registered custom properties** with `@property`
- **Container queries** built into core with `@min-*` and `@max-*` variants
- **OKLCH color model** for wider color gamut and more vivid colors
- **CSS `color-mix()`** for dynamic color manipulation

## Installation and Setup

### 1. Basic Installation
```bash
# Install Tailwind CSS v4
npm install tailwindcss@next

# Initialize (optional - zero config by default)
npx tailwindcss init
```

### 2. CSS Import (New v4 Syntax)
```css
/* app/globals.css */
@import "tailwindcss";

/* Custom styles */
@layer base {
  html {
    font-family: system-ui, sans-serif;
  }
}

@layer components {
  .btn-primary {
    @apply bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors;
  }
}

@layer utilities {
  .text-shadow {
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
  }
}
```

### 3. Next.js 15 Integration
```javascript
// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    optimizeCss: true, // Enable CSS optimization
  },
};

module.exports = nextConfig;
```

### 4. Configuration (CSS-First Approach)
```css
/* tailwind.config.css */
@theme {
  --color-primary: oklch(0.7 0.15 200);
  --color-secondary: oklch(0.6 0.12 250);
  --font-sans: "Inter", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", monospace;
  
  /* Custom spacing */
  --spacing-xs: 0.25rem;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  --spacing-lg: 1.5rem;
  --spacing-xl: 2rem;
}

@layer base {
  :root {
    --color-brand: var(--color-primary);
  }
  
  .dark {
    --color-brand: oklch(0.8 0.15 200);
  }
}
```

## Performance Optimization Best Practices

### 1. Content Detection Optimization
```javascript
// tailwind.config.js (if needed for complex setups)
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: {
    files: [
      './src/**/*.{js,jsx,ts,tsx}',
      './app/**/*.{js,jsx,ts,tsx}',
      './components/**/*.{js,jsx,ts,tsx}',
    ],
    transform: {
      // Transform content for better detection
      js: (content) => content.replace(/(?:class|className)="([^"]*)"/, '$1'),
    },
  },
};
```

### 2. CSS-in-JS Optimization
```css
/* Use CSS custom properties for dynamic values */
.domain-card {
  @apply bg-white dark:bg-gray-800 rounded-lg shadow-lg;
  
  /* Dynamic properties */
  --brandability-color: var(--color-green-500);
  --brandability-opacity: 0.8;
  
  border-left: 4px solid color-mix(in srgb, var(--brandability-color) var(--brandability-opacity), transparent);
}
```

### 3. Container Queries (Built-in)
```css
/* Use new container query variants */
@layer components {
  .responsive-grid {
    @apply grid gap-4;
    @apply @xs:grid-cols-1 @sm:grid-cols-2 @md:grid-cols-3 @lg:grid-cols-4;
  }
  
  .domain-card {
    @apply @container;
    
    .card-content {
      @apply @xs:p-4 @sm:p-6 @md:p-8;
    }
  }
}
```

### 4. Layer-Based Architecture
```css
/* Use proper layer ordering */
@layer base {
  /* Reset and base styles */
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }
  
  body {
    @apply font-sans antialiased;
    @apply bg-background text-foreground;
  }
}

@layer components {
  /* Reusable component styles */
  .card {
    @apply bg-card text-card-foreground rounded-lg border shadow-sm;
  }
  
  .btn {
    @apply inline-flex items-center justify-center rounded-md font-medium transition-colors;
    @apply focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring;
    @apply disabled:pointer-events-none disabled:opacity-50;
  }
}

@layer utilities {
  /* Custom utilities */
  .text-balance {
    text-wrap: balance;
  }
  
  .scrollbar-hide {
    scrollbar-width: none;
    -ms-overflow-style: none;
  }
  
  .scrollbar-hide::-webkit-scrollbar {
    display: none;
  }
}
```

## Modern CSS Features Integration

### 1. OKLCH Color System
```css
/* Use OKLCH for better color consistency */
@theme {
  --color-primary: oklch(0.7 0.15 200);
  --color-primary-50: oklch(0.95 0.05 200);
  --color-primary-100: oklch(0.9 0.08 200);
  --color-primary-200: oklch(0.85 0.1 200);
  --color-primary-300: oklch(0.8 0.12 200);
  --color-primary-400: oklch(0.75 0.14 200);
  --color-primary-500: oklch(0.7 0.15 200);
  --color-primary-600: oklch(0.65 0.16 200);
  --color-primary-700: oklch(0.6 0.17 200);
  --color-primary-800: oklch(0.5 0.18 200);
  --color-primary-900: oklch(0.4 0.19 200);
  --color-primary-950: oklch(0.3 0.2 200);
}

/* Dynamic color mixing */
.brandability-indicator {
  background: color-mix(in oklch, var(--color-green-500) 80%, transparent);
}
```

### 2. Custom Properties with @property
```css
/* Define custom properties with proper types */
@property --brandability-score {
  syntax: '<percentage>';
  initial-value: 0%;
  inherits: false;
}

@property --animation-duration {
  syntax: '<time>';
  initial-value: 0.3s;
  inherits: true;
}

.domain-score {
  --brandability-score: 85%;
  
  background: conic-gradient(
    from 0deg,
    var(--color-green-500) 0% var(--brandability-score),
    var(--color-gray-200) var(--brandability-score) 100%
  );
}
```

### 3. Advanced Responsive Design
```css
/* Container queries for component-based responsiveness */
@layer components {
  .domain-list {
    @apply @container;
    
    .domain-item {
      @apply @xs:flex-col @sm:flex-row @md:gap-4;
      
      .domain-info {
        @apply @xs:text-sm @sm:text-base @md:text-lg;
      }
    }
  }
}

/* Fluid typography */
@layer base {
  h1 {
    font-size: clamp(1.5rem, 4vw, 3rem);
  }
  
  h2 {
    font-size: clamp(1.25rem, 3vw, 2.5rem);
  }
  
  p {
    font-size: clamp(0.875rem, 2.5vw, 1.125rem);
  }
}
```

## Component-Based Architecture

### 1. Design System Components
```css
/* Base component tokens */
@layer base {
  :root {
    /* Spacing scale */
    --space-1: 0.25rem;
    --space-2: 0.5rem;
    --space-3: 0.75rem;
    --space-4: 1rem;
    --space-5: 1.25rem;
    --space-6: 1.5rem;
    --space-8: 2rem;
    --space-10: 2.5rem;
    --space-12: 3rem;
    --space-16: 4rem;
    
    /* Typography scale */
    --text-xs: 0.75rem;
    --text-sm: 0.875rem;
    --text-base: 1rem;
    --text-lg: 1.125rem;
    --text-xl: 1.25rem;
    --text-2xl: 1.5rem;
    --text-3xl: 1.875rem;
    --text-4xl: 2.25rem;
    
    /* Border radius */
    --radius-sm: 0.125rem;
    --radius-md: 0.375rem;
    --radius-lg: 0.5rem;
    --radius-xl: 0.75rem;
    --radius-2xl: 1rem;
    --radius-3xl: 1.5rem;
  }
}

/* Component patterns */
@layer components {
  .card {
    @apply bg-card text-card-foreground;
    @apply rounded-lg border shadow-sm;
    @apply p-6;
  }
  
  .card-header {
    @apply flex flex-col space-y-1.5 p-6;
  }
  
  .card-content {
    @apply p-6 pt-0;
  }
  
  .card-footer {
    @apply flex items-center p-6 pt-0;
  }
}
```

### 2. Domain-Specific Components
```css
/* DMQA-specific components */
@layer components {
  .domain-card {
    @apply card hover:shadow-md transition-shadow;
    @apply @container;
    
    .domain-header {
      @apply flex items-start justify-between;
      @apply @xs:flex-col @sm:flex-row @sm:items-center;
    }
    
    .domain-name {
      @apply font-semibold text-lg;
      @apply @xs:text-base @sm:text-lg;
    }
    
    .brandability-score {
      @apply flex items-center gap-2;
      @apply text-sm text-muted-foreground;
    }
    
    .brandability-indicator {
      @apply w-3 h-3 rounded-full;
      background: color-mix(in oklch, var(--brandability-color) 80%, transparent);
    }
  }
  
  .pattern-badge {
    @apply inline-flex items-center gap-1;
    @apply px-2 py-1 text-xs font-medium rounded-full;
    @apply bg-secondary text-secondary-foreground;
  }
  
  .domain-filter {
    @apply @container;
    
    .filter-grid {
      @apply grid gap-4;
      @apply @xs:grid-cols-1 @sm:grid-cols-2 @lg:grid-cols-3;
    }
  }
}
```

## Dark Mode and Theming

### 1. CSS Variables Approach
```css
/* Light theme */
@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 224 71.4% 4.1%;
    --card: 0 0% 100%;
    --card-foreground: 224 71.4% 4.1%;
    --popover: 0 0% 100%;
    --popover-foreground: 224 71.4% 4.1%;
    --primary: 220.9 39.3% 11%;
    --primary-foreground: 210 20% 98%;
    --secondary: 220 14.3% 95.9%;
    --secondary-foreground: 220.9 39.3% 11%;
    --muted: 220 14.3% 95.9%;
    --muted-foreground: 220 8.9% 46.1%;
    --accent: 220 14.3% 95.9%;
    --accent-foreground: 220.9 39.3% 11%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 20% 98%;
    --border: 220 13% 91%;
    --input: 220 13% 91%;
    --ring: 224 71.4% 4.1%;
    --radius: 0.5rem;
    
    /* Custom domain colors */
    --brandability-high: oklch(0.7 0.15 150);
    --brandability-medium: oklch(0.7 0.15 60);
    --brandability-low: oklch(0.7 0.15 0);
  }
  
  /* Dark theme */
  .dark {
    --background: 224 71.4% 4.1%;
    --foreground: 210 20% 98%;
    --card: 224 71.4% 4.1%;
    --card-foreground: 210 20% 98%;
    --popover: 224 71.4% 4.1%;
    --popover-foreground: 210 20% 98%;
    --primary: 210 20% 98%;
    --primary-foreground: 220.9 39.3% 11%;
    --secondary: 215 27.9% 16.9%;
    --secondary-foreground: 210 20% 98%;
    --muted: 215 27.9% 16.9%;
    --muted-foreground: 217.9 10.6% 64.9%;
    --accent: 215 27.9% 16.9%;
    --accent-foreground: 210 20% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 20% 98%;
    --border: 215 27.9% 16.9%;
    --input: 215 27.9% 16.9%;
    --ring: 216 12.2% 83.9%;
    
    /* Dark mode domain colors */
    --brandability-high: oklch(0.8 0.15 150);
    --brandability-medium: oklch(0.8 0.15 60);
    --brandability-low: oklch(0.8 0.15 0);
  }
}
```

### 2. Theme-Aware Components
```css
/* Theme-aware domain components */
@layer components {
  .domain-card {
    @apply bg-card text-card-foreground border-border;
    
    .domain-pattern {
      @apply bg-secondary text-secondary-foreground;
    }
    
    .brandability-high {
      color: var(--brandability-high);
    }
    
    .brandability-medium {
      color: var(--brandability-medium);
    }
    
    .brandability-low {
      color: var(--brandability-low);
    }
  }
  
  .search-form {
    @apply bg-popover text-popover-foreground border-border;
    
    input {
      @apply bg-input text-foreground placeholder:text-muted-foreground;
    }
  }
}
```

## Animation and Transitions

### 1. Modern CSS Animations
```css
/* Smooth transitions with CSS custom properties */
@layer components {
  .domain-card {
    @apply transition-all duration-300 ease-in-out;
    
    &:hover {
      @apply shadow-lg scale-105;
      --shadow-color: color-mix(in oklch, var(--primary) 20%, transparent);
      box-shadow: 0 10px 25px var(--shadow-color);
    }
  }
  
  .brandability-score {
    @apply transition-all duration-500;
    
    &[data-score="high"] {
      --brandability-color: var(--brandability-high);
    }
    
    &[data-score="medium"] {
      --brandability-color: var(--brandability-medium);
    }
    
    &[data-score="low"] {
      --brandability-color: var(--brandability-low);
    }
  }
}

/* Loading states */
@layer utilities {
  .loading-shimmer {
    @apply animate-pulse bg-gradient-to-r from-muted via-background to-muted;
    background-size: 200% 100%;
    animation: shimmer 2s infinite;
  }
  
  @keyframes shimmer {
    0% {
      background-position: -200% 0;
    }
    100% {
      background-position: 200% 0;
    }
  }
}
```

### 2. Micro-interactions
```css
/* Interactive elements */
@layer components {
  .interactive-button {
    @apply transition-all duration-200 ease-in-out;
    @apply hover:scale-105 active:scale-95;
    @apply focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2;
    
    &:disabled {
      @apply opacity-50 cursor-not-allowed;
      @apply hover:scale-100 active:scale-100;
    }
  }
  
  .domain-list-item {
    @apply transition-all duration-300 ease-out;
    @apply hover:bg-accent hover:text-accent-foreground;
    
    &:hover {
      transform: translateX(4px);
    }
  }
}
```

## Accessibility Best Practices

### 1. Focus Management
```css
/* Focus styles */
@layer base {
  :focus-visible {
    @apply outline-none ring-2 ring-ring ring-offset-2 ring-offset-background;
  }
  
  /* Custom focus styles for specific elements */
  .domain-card:focus-visible {
    @apply ring-2 ring-primary ring-offset-2;
  }
  
  .search-input:focus-visible {
    @apply ring-2 ring-ring ring-offset-0;
  }
}
```

### 2. High Contrast Support
```css
/* High contrast mode support */
@media (prefers-contrast: high) {
  :root {
    --border: 0 0% 20%;
    --ring: 0 0% 0%;
  }
  
  .dark {
    --border: 0 0% 80%;
    --ring: 0 0% 100%;
  }
}

/* Reduced motion support */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

## Production Optimization

### 1. CSS Bundle Optimization
```css
/* Critical CSS extraction */
@layer base {
  /* Only include essential base styles */
  body {
    @apply font-sans antialiased;
  }
}

/* Defer non-critical styles */
@media screen {
  @layer components {
    .advanced-chart {
      /* Complex chart styles */
    }
  }
}
```

### 2. Performance Monitoring
```javascript
// Build-time CSS analysis
const postcss = require('postcss');
const tailwindcss = require('tailwindcss');
const cssnano = require('cssnano');

const css = `
  @import "tailwindcss";
  /* Your styles */
`;

postcss([
  tailwindcss(),
  cssnano({
    preset: ['default', {
      discardComments: { removeAll: true },
      minifySelectors: true,
      minifyParams: true,
    }],
  }),
])
.process(css, { from: undefined })
.then(result => {
  console.log(`CSS size: ${result.css.length} bytes`);
  console.log(`Optimized CSS ready for production`);
});
```

## Migration from v3 to v4

### 1. Configuration Migration
```javascript
// v3 config (tailwind.config.js)
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#1e40af',
      },
    },
  },
  plugins: [],
};

// v4 config (tailwind.config.css)
// @theme {
//   --color-primary: #1e40af;
// }
```

### 2. Import Migration
```css
/* v3 imports */
@tailwind base;
@tailwind components;
@tailwind utilities;

/* v4 imports */
@import "tailwindcss";
```

### 3. Automated Migration Script
```bash
#!/bin/bash
# migration-script.sh

echo "Migrating to Tailwind CSS v4..."

# Update package.json
npm install tailwindcss@next

# Convert config file
node migrate-config.js

# Update CSS imports
find src -name "*.css" -exec sed -i 's/@tailwind base;/@import "tailwindcss";/g' {} \;
find src -name "*.css" -exec sed -i 's/@tailwind components;//g' {} \;
find src -name "*.css" -exec sed -i 's/@tailwind utilities;//g' {} \;

echo "Migration complete!"
```

## Testing and Quality Assurance

### 1. CSS Testing
```javascript
// css-test.js
import { expect } from '@jest/globals';
import { readFileSync } from 'fs';
import postcss from 'postcss';
import tailwindcss from 'tailwindcss';

describe('CSS Build', () => {
  test('builds without errors', async () => {
    const css = readFileSync('./src/styles/globals.css', 'utf8');
    
    const result = await postcss([tailwindcss()])
      .process(css, { from: undefined });
    
    expect(result.css).toBeTruthy();
    expect(result.css.length).toBeGreaterThan(0);
  });
  
  test('includes custom theme variables', async () => {
    const css = readFileSync('./src/styles/globals.css', 'utf8');
    
    const result = await postcss([tailwindcss()])
      .process(css, { from: undefined });
    
    expect(result.css).toContain('--color-primary');
    expect(result.css).toContain('--brandability-high');
  });
});
```

### 2. Visual Regression Testing
```javascript
// visual-regression.test.js
import { test, expect } from '@playwright/test';

test.describe('Visual Regression', () => {
  test('domain card renders correctly', async ({ page }) => {
    await page.goto('/components/domain-card');
    
    await expect(page.locator('.domain-card')).toHaveScreenshot('domain-card.png');
  });
  
  test('dark mode theme', async ({ page }) => {
    await page.goto('/components/domain-card');
    await page.evaluate(() => document.documentElement.classList.add('dark'));
    
    await expect(page.locator('.domain-card')).toHaveScreenshot('domain-card-dark.png');
  });
});
```

## Conclusion

Tailwind CSS v4 represents a significant evolution in utility-first CSS, offering:

1. **Massive Performance Gains**: 5x faster builds with the new Oxide engine
2. **Simplified Configuration**: Zero-config approach with CSS-first customization
3. **Modern CSS Features**: Container queries, OKLCH colors, and cascade layers
4. **Better Developer Experience**: Automatic content detection and improved tooling
5. **Future-Ready**: Built for modern browsers with progressive enhancement

By following these best practices, you'll create highly performant, maintainable, and modern CSS architectures that take full advantage of Tailwind CSS v4's capabilities while maintaining excellent developer experience and user performance.