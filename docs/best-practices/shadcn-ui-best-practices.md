# shadcn/ui Best Practices (2025)

## Overview

This document outlines the latest best practices for using shadcn/ui with
Tailwind CSS v4, React 19, and Next.js 15, including component patterns,
customization strategies, and integration approaches.

## What is shadcn/ui?

shadcn/ui is a collection of reusable components built on top of Radix UI
primitives and styled with Tailwind CSS. Unlike traditional UI libraries,
shadcn/ui provides copy-paste components that you literally own once added to
your project.

## Key Features and Benefits

### Component Ownership

- **Full Control**: You own the code once you paste it into your repository
- **No Black Box**: All component code is visible and modifiable
- **Version Stability**: Components don't change unless you update them manually
- **Customization Freedom**: Modify components to match your exact needs

### Built on Solid Foundation

- **Radix UI**: Provides accessible, unstyled primitives
- **Tailwind CSS**: Utility-first styling with excellent maintainability
- **TypeScript**: Full type safety out of the box
- **React 19**: Latest React features and patterns

## Installation and Setup

### 1. Initialize shadcn/ui

```bash
# Initialize in your Next.js project
npx shadcn@latest init

# Add components as needed
npx shadcn@latest add button
npx shadcn@latest add card
npx shadcn@latest add form
```

### 2. Configuration for Tailwind v4

```javascript
// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
    },
  },
  plugins: [],
};
```

### 3. Global CSS Variables

```css
/* app/globals.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 222.2 47.4% 11.2%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 222.2 84% 4.9%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --card: 222.2 84% 4.9%;
    --card-foreground: 210 40% 98%;
    --popover: 222.2 84% 4.9%;
    --popover-foreground: 210 40% 98%;
    --primary: 210 40% 98%;
    --primary-foreground: 222.2 47.4% 11.2%;
    --secondary: 217.2 32.6% 17.5%;
    --secondary-foreground: 210 40% 98%;
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;
    --accent: 217.2 32.6% 17.5%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 40% 98%;
    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 212.7 26.8% 83.9%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```

## Component Best Practices

### 1. Domain-Specific Components

```typescript
// components/domain/DomainCard.tsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ExternalLink, Star } from 'lucide-react';

interface DomainCardProps {
  domain: {
    id: number;
    name: string;
    tld: string;
    pattern: string;
    brandability_score: number;
    expiration_date: string;
  };
  onFavorite?: (id: number) => void;
}

export function DomainCard({ domain, onFavorite }: DomainCardProps) {
  const brandabilityColor = domain.brandability_score >= 0.8 ? 'bg-green-500' :
                          domain.brandability_score >= 0.6 ? 'bg-yellow-500' :
                          'bg-red-500';

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg">
            {domain.name}.{domain.tld}
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onFavorite?.(domain.id)}
          >
            <Star className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Badge variant="secondary">{domain.pattern}</Badge>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${brandabilityColor}`} />
              <span className="text-sm text-muted-foreground">
                {(domain.brandability_score * 100).toFixed(0)}%
              </span>
            </div>
          </div>
          <div className="text-sm text-muted-foreground">
            Expires: {new Date(domain.expiration_date).toLocaleDateString()}
          </div>
          <Button className="w-full" size="sm">
            <ExternalLink className="h-4 w-4 mr-2" />
            View Details
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
```

### 2. Form Components with Validation

```typescript
// components/forms/DomainSearchForm.tsx
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Slider } from '@/components/ui/slider';

const searchSchema = z.object({
  query: z.string().min(1, 'Search query is required'),
  pattern: z.string().optional(),
  brandability_min: z.number().min(0).max(100).default(0),
  tlds: z.array(z.string()).default(['com', 'net', 'org']),
});

type SearchFormData = z.infer<typeof searchSchema>;

interface DomainSearchFormProps {
  onSearch: (data: SearchFormData) => void;
  isLoading?: boolean;
}

export function DomainSearchForm({ onSearch, isLoading }: DomainSearchFormProps) {
  const form = useForm<SearchFormData>({
    resolver: zodResolver(searchSchema),
    defaultValues: {
      query: '',
      pattern: '',
      brandability_min: 0,
      tlds: ['com'],
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSearch)} className="space-y-6">
        <FormField
          control={form.control}
          name="query"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Search Query</FormLabel>
              <FormControl>
                <Input
                  placeholder="Enter domain name or keywords..."
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Search for domains by name or keywords
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="pattern"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Pattern Type</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select pattern type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Alpha_SingleWord">Single Word</SelectItem>
                  <SelectItem value="Alpha_DoubleWord">Double Word</SelectItem>
                  <SelectItem value="Alpha_Brandable">Brandable</SelectItem>
                  <SelectItem value="Alpha_LetterWord">Letter + Word</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="brandability_min"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Minimum Brandability Score: {field.value}%</FormLabel>
              <FormControl>
                <Slider
                  min={0}
                  max={100}
                  step={5}
                  value={[field.value]}
                  onValueChange={(value) => field.onChange(value[0])}
                  className="w-full"
                />
              </FormControl>
              <FormDescription>
                Filter domains by minimum brandability score
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={isLoading} className="w-full">
          {isLoading ? 'Searching...' : 'Search Domains'}
        </Button>
      </form>
    </Form>
  );
}
```

### 3. Data Display Components

```typescript
// components/data/DomainTable.tsx
'use client';

import { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowUpDown, Search, Filter } from 'lucide-react';

interface Domain {
  id: number;
  name: string;
  tld: string;
  pattern: string;
  brandability_score: number;
  expiration_date: string;
  components: string[];
}

interface DomainTableProps {
  domains: Domain[];
  onSort?: (field: string, direction: 'asc' | 'desc') => void;
  onFilter?: (filters: Record<string, string>) => void;
}

export function DomainTable({ domains, onSort, onFilter }: DomainTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [patternFilter, setPatternFilter] = useState('');
  const [sortField, setSortField] = useState('');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const handleSort = (field: string) => {
    const newDirection = sortField === field && sortDirection === 'asc' ? 'desc' : 'asc';
    setSortField(field);
    setSortDirection(newDirection);
    onSort?.(field, newDirection);
  };

  const filteredDomains = domains.filter(domain => {
    const matchesSearch = domain.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPattern = !patternFilter || domain.pattern === patternFilter;
    return matchesSearch && matchesPattern;
  });

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search domains..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={patternFilter} onValueChange={setPatternFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by pattern" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Patterns</SelectItem>
            <SelectItem value="Alpha_SingleWord">Single Word</SelectItem>
            <SelectItem value="Alpha_DoubleWord">Double Word</SelectItem>
            <SelectItem value="Alpha_Brandable">Brandable</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Button
                  variant="ghost"
                  onClick={() => handleSort('name')}
                  className="h-8 px-2"
                >
                  Domain
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead>Pattern</TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  onClick={() => handleSort('brandability_score')}
                  className="h-8 px-2"
                >
                  Brandability
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead>Components</TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  onClick={() => handleSort('expiration_date')}
                  className="h-8 px-2"
                >
                  Expires
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredDomains.map((domain) => (
              <TableRow key={domain.id}>
                <TableCell className="font-medium">
                  {domain.name}.{domain.tld}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">{domain.pattern}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        domain.brandability_score >= 0.8 ? 'bg-green-500' :
                        domain.brandability_score >= 0.6 ? 'bg-yellow-500' :
                        'bg-red-500'
                      }`}
                    />
                    {(domain.brandability_score * 100).toFixed(0)}%
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {domain.components.slice(0, 3).map((component, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {component}
                      </Badge>
                    ))}
                    {domain.components.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{domain.components.length - 3}
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  {new Date(domain.expiration_date).toLocaleDateString()}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
```

## Advanced Component Patterns

### 1. Compound Components

```typescript
// components/ui/domain-filter.tsx
'use client';

import { createContext, useContext, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';

interface FilterContextType {
  filters: Record<string, string[]>;
  addFilter: (key: string, value: string) => void;
  removeFilter: (key: string, value: string) => void;
  clearFilters: () => void;
}

const FilterContext = createContext<FilterContextType | null>(null);

export function DomainFilter({ children }: { children: React.ReactNode }) {
  const [filters, setFilters] = useState<Record<string, string[]>>({});

  const addFilter = (key: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: [...(prev[key] || []), value],
    }));
  };

  const removeFilter = (key: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: prev[key]?.filter(v => v !== value) || [],
    }));
  };

  const clearFilters = () => {
    setFilters({});
  };

  return (
    <FilterContext.Provider value={{ filters, addFilter, removeFilter, clearFilters }}>
      <Card>
        <CardHeader>
          <CardTitle>Domain Filters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {children}
          <ActiveFilters />
        </CardContent>
      </Card>
    </FilterContext.Provider>
  );
}

function ActiveFilters() {
  const context = useContext(FilterContext);
  if (!context) return null;

  const { filters, removeFilter, clearFilters } = context;
  const hasFilters = Object.values(filters).some(arr => arr.length > 0);

  if (!hasFilters) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Active Filters</span>
        <Button variant="ghost" size="sm" onClick={clearFilters}>
          Clear All
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {Object.entries(filters).map(([key, values]) =>
          values.map(value => (
            <Badge key={`${key}-${value}`} variant="secondary" className="flex items-center gap-1">
              {key}: {value}
              <Button
                variant="ghost"
                size="sm"
                className="h-4 w-4 p-0"
                onClick={() => removeFilter(key, value)}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          ))
        )}
      </div>
    </div>
  );
}
```

### 2. Custom Hooks with Components

```typescript
// hooks/useDomainSearch.ts
import { useState, useCallback } from 'react';

export interface SearchFilters {
  query: string;
  pattern?: string;
  brandability_min: number;
  tlds: string[];
}

export interface SearchResult {
  domains: Domain[];
  total: number;
  page: number;
  hasMore: boolean;
}

export function useDomainSearch() {
  const [results, setResults] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback(async (filters: SearchFilters) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/domains/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(filters),
      });

      if (!response.ok) {
        throw new Error('Search failed');
      }

      const data = await response.json();
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMore = useCallback(async () => {
    if (!results || !results.hasMore || loading) return;

    setLoading(true);
    try {
      const response = await fetch(
        `/api/domains/search?page=${results.page + 1}`
      );
      const data = await response.json();

      setResults(prev =>
        prev
          ? {
              ...data,
              domains: [...prev.domains, ...data.domains],
            }
          : data
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Load more failed');
    } finally {
      setLoading(false);
    }
  }, [results, loading]);

  return {
    results,
    loading,
    error,
    search,
    loadMore,
  };
}
```

## Theming and Customization

### 1. Theme Provider Setup

```typescript
// components/theme-provider.tsx
'use client';

import { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'dark' | 'light' | 'system';

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
}

const ThemeProviderContext = createContext<{
  theme: Theme;
  setTheme: (theme: Theme) => void;
} | null>(null);

export function ThemeProvider({
  children,
  defaultTheme = 'system',
  storageKey = 'ui-theme',
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(defaultTheme);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
  }, [theme]);

  const value = {
    theme,
    setTheme: (theme: Theme) => {
      localStorage.setItem(storageKey, theme);
      setTheme(theme);
    },
  };

  return (
    <ThemeProviderContext.Provider value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
```

### 2. Custom Color Schemes

```css
/* Custom color schemes for different domains */
.theme-brandable {
  --primary: 142 76% 36%;
  --primary-foreground: 355 7% 97%;
  --secondary: 142 76% 90%;
  --secondary-foreground: 142 76% 20%;
}

.theme-premium {
  --primary: 262 52% 47%;
  --primary-foreground: 355 7% 97%;
  --secondary: 262 52% 90%;
  --secondary-foreground: 262 52% 20%;
}

.theme-tech {
  --primary: 210 100% 50%;
  --primary-foreground: 355 7% 97%;
  --secondary: 210 100% 90%;
  --secondary-foreground: 210 100% 20%;
}
```

## Performance Optimization

### 1. Lazy Loading Components

```typescript
// components/lazy/LazyDomainChart.tsx
import { lazy, Suspense } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

const DomainChart = lazy(() => import('./DomainChart'));

export function LazyDomainChart({ data }: { data: any }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Domain Analytics</CardTitle>
      </CardHeader>
      <CardContent>
        <Suspense fallback={<ChartSkeleton />}>
          <DomainChart data={data} />
        </Suspense>
      </CardContent>
    </Card>
  );
}

function ChartSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-64 w-full" />
      <div className="flex justify-between">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-20" />
      </div>
    </div>
  );
}
```

### 2. Virtualized Lists

```typescript
// components/virtualized/VirtualizedDomainList.tsx
'use client';

import { useMemo } from 'react';
import { FixedSizeList as List } from 'react-window';
import { Card } from '@/components/ui/card';
import { DomainCard } from '@/components/domain/DomainCard';

interface VirtualizedDomainListProps {
  domains: Domain[];
  height: number;
  itemHeight: number;
}

export function VirtualizedDomainList({ domains, height, itemHeight }: VirtualizedDomainListProps) {
  const Row = useMemo(() => {
    return ({ index, style }: { index: number; style: React.CSSProperties }) => (
      <div style={style}>
        <div className="p-2">
          <DomainCard domain={domains[index]} />
        </div>
      </div>
    );
  }, [domains]);

  return (
    <Card className="overflow-hidden">
      <List
        height={height}
        itemCount={domains.length}
        itemSize={itemHeight}
        width="100%"
      >
        {Row}
      </List>
    </Card>
  );
}
```

## Testing Best Practices

### 1. Component Testing

```typescript
// __tests__/components/DomainCard.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { DomainCard } from '@/components/domain/DomainCard';

const mockDomain = {
  id: 1,
  name: 'example',
  tld: 'com',
  pattern: 'Alpha_SingleWord',
  brandability_score: 0.85,
  expiration_date: '2025-12-31',
};

describe('DomainCard', () => {
  it('renders domain information correctly', () => {
    render(<DomainCard domain={mockDomain} />);

    expect(screen.getByText('example.com')).toBeInTheDocument();
    expect(screen.getByText('Alpha_SingleWord')).toBeInTheDocument();
    expect(screen.getByText('85%')).toBeInTheDocument();
  });

  it('handles favorite button click', () => {
    const onFavorite = jest.fn();
    render(<DomainCard domain={mockDomain} onFavorite={onFavorite} />);

    fireEvent.click(screen.getByRole('button'));
    expect(onFavorite).toHaveBeenCalledWith(1);
  });

  it('displays correct brandability color', () => {
    render(<DomainCard domain={mockDomain} />);

    const indicator = screen.getByTestId('brandability-indicator');
    expect(indicator).toHaveClass('bg-green-500');
  });
});
```

### 2. Accessibility Testing

```typescript
// __tests__/accessibility/DomainForm.test.tsx
import { render, screen } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { DomainSearchForm } from '@/components/forms/DomainSearchForm';

expect.extend(toHaveNoViolations);

describe('DomainSearchForm Accessibility', () => {
  it('should not have accessibility violations', async () => {
    const { container } = render(
      <DomainSearchForm onSearch={jest.fn()} />
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('has proper form labels', () => {
    render(<DomainSearchForm onSearch={jest.fn()} />);

    expect(screen.getByLabelText('Search Query')).toBeInTheDocument();
    expect(screen.getByLabelText('Pattern Type')).toBeInTheDocument();
  });
});
```

## Migration and Maintenance

### 1. Component Migration Strategy

```typescript
// scripts/migrate-components.ts
import { execSync } from 'child_process';
import { readFileSync, writeFileSync } from 'fs';
import { glob } from 'glob';

async function migrateComponents() {
  // Update to latest shadcn/ui components
  const components = ['button', 'card', 'form', 'table', 'select'];

  for (const component of components) {
    try {
      execSync(`npx shadcn@latest add ${component} --overwrite`, {
        stdio: 'inherit',
      });
      console.log(`✅ Updated ${component}`);
    } catch (error) {
      console.error(`❌ Failed to update ${component}:`, error);
    }
  }

  // Update component imports
  const files = await glob('**/*.{ts,tsx}', {
    ignore: ['node_modules/**', '.next/**'],
  });

  for (const file of files) {
    let content = readFileSync(file, 'utf8');

    // Update import paths if needed
    content = content.replace(
      /from ['"]@\/components\/ui\/([^'"]+)['"]/g,
      "from '@/components/ui/$1'"
    );

    writeFileSync(file, content);
  }
}

migrateComponents().catch(console.error);
```

### 2. Version Tracking

```typescript
// lib/component-versions.ts
export const COMPONENT_VERSIONS = {
  'shadcn/ui': '0.8.0',
  'radix-ui': '1.0.0',
  'tailwind-css': '4.0.0',
  lastUpdated: '2025-01-15',
};

export function checkComponentUpdates() {
  // Implementation to check for component updates
  console.log('Checking for component updates...');
}
```

## Conclusion

shadcn/ui provides a powerful foundation for building modern, accessible React
applications. Key benefits include:

1. **Component Ownership**: Full control over your UI components
2. **Accessibility**: Built-in accessibility with Radix UI primitives
3. **Type Safety**: Full TypeScript support throughout
4. **Customization**: Easy theming and styling with Tailwind CSS
5. **Performance**: Optimized components with lazy loading and virtualization
6. **Maintenance**: Clear upgrade paths and component versioning

By following these best practices, you'll create a scalable, maintainable, and
accessible component library that grows with your application needs while
maintaining consistency and quality across your user interface.
