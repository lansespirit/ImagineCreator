# Zustand State Management Best Practices (2025)

## Overview

This document outlines the latest best practices for Zustand state management in React applications, emphasizing simplicity, performance, and maintainability for modern web development in 2025.

## What is Zustand?

Zustand (German for "state") is a lightweight, flexible state management library for React that provides a simple and unopinionated approach to managing application state. It's particularly well-suited for medium to large applications that need more structure than React's built-in Context API but less complexity than Redux.

## Key Features and Benefits

### Simplicity and Performance
- **Minimal boilerplate**: No providers, actions, or reducers required
- **Tiny bundle size**: ~1KB min+gzip
- **Fast**: Optimized for performance-critical applications
- **TypeScript-first**: Excellent TypeScript support out of the box

### Flexibility
- **No providers needed**: Use the hook anywhere in your component tree
- **Selective reactivity**: Components subscribe to specific state slices
- **Middleware support**: Built-in support for persistence, devtools, and more
- **Immutable updates**: Promotes immutability by default

## Basic Store Creation

### 1. Simple Store Pattern
```typescript
// stores/domainStore.ts
import { create } from 'zustand';

interface Domain {
  id: number;
  name: string;
  tld: string;
  pattern: string;
  brandability_score: number;
  created_at: string;
}

interface DomainState {
  domains: Domain[];
  selectedDomain: Domain | null;
  isLoading: boolean;
  error: string | null;
}

interface DomainActions {
  setDomains: (domains: Domain[]) => void;
  addDomain: (domain: Domain) => void;
  updateDomain: (id: number, updates: Partial<Domain>) => void;
  deleteDomain: (id: number) => void;
  setSelectedDomain: (domain: Domain | null) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
}

type DomainStore = DomainState & DomainActions;

export const useDomainStore = create<DomainStore>((set, get) => ({
  // Initial state
  domains: [],
  selectedDomain: null,
  isLoading: false,
  error: null,

  // Actions
  setDomains: (domains) => set({ domains }),
  
  addDomain: (domain) => set((state) => ({
    domains: [...state.domains, domain],
  })),
  
  updateDomain: (id, updates) => set((state) => ({
    domains: state.domains.map(domain =>
      domain.id === id ? { ...domain, ...updates } : domain
    ),
  })),
  
  deleteDomain: (id) => set((state) => ({
    domains: state.domains.filter(domain => domain.id !== id),
  })),
  
  setSelectedDomain: (domain) => set({ selectedDomain: domain }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
}));
```

### 2. Computed Values and Selectors
```typescript
// stores/domainStore.ts (continued)
interface DomainSelectors {
  // Computed values
  totalDomains: number;
  highBrandabilityDomains: Domain[];
  domainsByPattern: Record<string, Domain[]>;
  averageBrandabilityScore: number;
}

export const useDomainStore = create<DomainStore & DomainSelectors>((set, get) => ({
  // ... previous state and actions

  // Computed values (getters)
  get totalDomains() {
    return get().domains.length;
  },
  
  get highBrandabilityDomains() {
    return get().domains.filter(domain => domain.brandability_score >= 0.8);
  },
  
  get domainsByPattern() {
    return get().domains.reduce((acc, domain) => {
      if (!acc[domain.pattern]) {
        acc[domain.pattern] = [];
      }
      acc[domain.pattern].push(domain);
      return acc;
    }, {} as Record<string, Domain[]>);
  },
  
  get averageBrandabilityScore() {
    const domains = get().domains;
    if (domains.length === 0) return 0;
    return domains.reduce((sum, domain) => sum + domain.brandability_score, 0) / domains.length;
  },
}));

// Usage in components
function DomainStats() {
  const totalDomains = useDomainStore(state => state.totalDomains);
  const averageScore = useDomainStore(state => state.averageBrandabilityScore);
  
  return (
    <div>
      <p>Total Domains: {totalDomains}</p>
      <p>Average Brandability: {(averageScore * 100).toFixed(1)}%</p>
    </div>
  );
}
```

## Advanced Patterns

### 1. Sliced Stores for Better Organization
```typescript
// stores/slices/domainSlice.ts
import { StateCreator } from 'zustand';

export interface DomainSlice {
  domains: Domain[];
  selectedDomain: Domain | null;
  addDomain: (domain: Domain) => void;
  updateDomain: (id: number, updates: Partial<Domain>) => void;
  deleteDomain: (id: number) => void;
  setSelectedDomain: (domain: Domain | null) => void;
}

export const createDomainSlice: StateCreator<
  DomainSlice & FilterSlice & UISlice,
  [],
  [],
  DomainSlice
> = (set) => ({
  domains: [],
  selectedDomain: null,
  
  addDomain: (domain) => set((state) => ({
    domains: [...state.domains, domain],
  })),
  
  updateDomain: (id, updates) => set((state) => ({
    domains: state.domains.map(domain =>
      domain.id === id ? { ...domain, ...updates } : domain
    ),
  })),
  
  deleteDomain: (id) => set((state) => ({
    domains: state.domains.filter(domain => domain.id !== id),
  })),
  
  setSelectedDomain: (domain) => set({ selectedDomain: domain }),
});

// stores/slices/filterSlice.ts
export interface FilterSlice {
  filters: {
    pattern?: string;
    brandability_min: number;
    tlds: string[];
  };
  setFilter: (key: string, value: any) => void;
  clearFilters: () => void;
}

export const createFilterSlice: StateCreator<
  DomainSlice & FilterSlice & UISlice,
  [],
  [],
  FilterSlice
> = (set) => ({
  filters: {
    brandability_min: 0,
    tlds: [],
  },
  
  setFilter: (key, value) => set((state) => ({
    filters: { ...state.filters, [key]: value },
  })),
  
  clearFilters: () => set({
    filters: { brandability_min: 0, tlds: [] },
  }),
});

// stores/slices/uiSlice.ts
export interface UISlice {
  isLoading: boolean;
  error: string | null;
  theme: 'light' | 'dark' | 'system';
  sidebarOpen: boolean;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  toggleSidebar: () => void;
}

export const createUISlice: StateCreator<
  DomainSlice & FilterSlice & UISlice,
  [],
  [],
  UISlice
> = (set) => ({
  isLoading: false,
  error: null,
  theme: 'system',
  sidebarOpen: true,
  
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setTheme: (theme) => set({ theme }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
});

// stores/appStore.ts
import { create } from 'zustand';
import { createDomainSlice, DomainSlice } from './slices/domainSlice';
import { createFilterSlice, FilterSlice } from './slices/filterSlice';
import { createUISlice, UISlice } from './slices/uiSlice';

export const useAppStore = create<DomainSlice & FilterSlice & UISlice>()(
  (...a) => ({
    ...createDomainSlice(...a),
    ...createFilterSlice(...a),
    ...createUISlice(...a),
  })
);
```

### 2. Middleware Integration
```typescript
// stores/domainStore.ts with middleware
import { create } from 'zustand';
import { devtools, persist, subscribeWithSelector } from 'zustand/middleware';

interface DomainStore {
  domains: Domain[];
  filters: SearchFilters;
  preferences: UserPreferences;
  // ... actions
}

export const useDomainStore = create<DomainStore>()(
  devtools(
    persist(
      subscribeWithSelector((set, get) => ({
        domains: [],
        filters: {
          pattern: '',
          brandability_min: 0,
          tlds: ['com', 'net', 'org'],
        },
        preferences: {
          itemsPerPage: 20,
          sortBy: 'brandability_score',
          sortOrder: 'desc',
        },
        
        // Actions
        setDomains: (domains) => set({ domains }, false, 'setDomains'),
        
        updateFilters: (newFilters) => set(
          (state) => ({
            filters: { ...state.filters, ...newFilters },
          }),
          false,
          'updateFilters'
        ),
        
        updatePreferences: (newPreferences) => set(
          (state) => ({
            preferences: { ...state.preferences, ...newPreferences },
          }),
          false,
          'updatePreferences'
        ),
      })),
      {
        name: 'domain-store',
        partialize: (state) => ({
          filters: state.filters,
          preferences: state.preferences,
        }),
      }
    ),
    {
      name: 'domain-store',
    }
  )
);
```

### 3. Async Actions and Side Effects
```typescript
// stores/domainStore.ts with async actions
interface DomainStore {
  // ... state
  
  // Async actions
  fetchDomains: (filters?: SearchFilters) => Promise<void>;
  searchDomains: (query: string) => Promise<void>;
  createDomain: (domain: Omit<Domain, 'id'>) => Promise<void>;
  updateDomainAsync: (id: number, updates: Partial<Domain>) => Promise<void>;
  deleteDomainAsync: (id: number) => Promise<void>;
}

export const useDomainStore = create<DomainStore>((set, get) => ({
  // ... state and sync actions

  fetchDomains: async (filters) => {
    set({ isLoading: true, error: null });
    
    try {
      const params = new URLSearchParams();
      if (filters?.pattern) params.append('pattern', filters.pattern);
      if (filters?.brandability_min) params.append('brandability_min', filters.brandability_min.toString());
      filters?.tlds?.forEach(tld => params.append('tlds', tld));
      
      const response = await fetch(`/api/domains?${params}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch domains');
      }
      
      const domains = await response.json();
      set({ domains, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Unknown error',
        isLoading: false 
      });
    }
  },
  
  searchDomains: async (query) => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await fetch('/api/domains/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });
      
      if (!response.ok) {
        throw new Error('Search failed');
      }
      
      const domains = await response.json();
      set({ domains, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Search failed',
        isLoading: false 
      });
    }
  },
  
  createDomain: async (domain) => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await fetch('/api/domains', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(domain),
      });
      
      if (!response.ok) {
        throw new Error('Failed to create domain');
      }
      
      const newDomain = await response.json();
      set((state) => ({
        domains: [...state.domains, newDomain],
        isLoading: false,
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to create domain',
        isLoading: false 
      });
    }
  },
  
  updateDomainAsync: async (id, updates) => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await fetch(`/api/domains/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update domain');
      }
      
      const updatedDomain = await response.json();
      set((state) => ({
        domains: state.domains.map(domain =>
          domain.id === id ? updatedDomain : domain
        ),
        isLoading: false,
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update domain',
        isLoading: false 
      });
    }
  },
  
  deleteDomainAsync: async (id) => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await fetch(`/api/domains/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete domain');
      }
      
      set((state) => ({
        domains: state.domains.filter(domain => domain.id !== id),
        isLoading: false,
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to delete domain',
        isLoading: false 
      });
    }
  },
}));
```

## Performance Optimization

### 1. Selective Subscriptions
```typescript
// Optimize component re-renders with selective subscriptions
function DomainList() {
  // Only re-render when domains change
  const domains = useDomainStore(state => state.domains);
  const isLoading = useDomainStore(state => state.isLoading);
  
  return (
    <div>
      {isLoading ? (
        <div>Loading...</div>
      ) : (
        domains.map(domain => (
          <DomainCard key={domain.id} domain={domain} />
        ))
      )}
    </div>
  );
}

function DomainCard({ domain }: { domain: Domain }) {
  // Only re-render when this specific domain changes
  const updateDomain = useDomainStore(state => state.updateDomain);
  
  return (
    <div>
      <h3>{domain.name}.{domain.tld}</h3>
      <p>Brandability: {(domain.brandability_score * 100).toFixed(1)}%</p>
      <button onClick={() => updateDomain(domain.id, { /* updates */ })}>
        Update
      </button>
    </div>
  );
}
```

### 2. Shallow Comparison for Objects
```typescript
import { shallow } from 'zustand/shallow';

function DomainFilters() {
  // Use shallow comparison for object/array subscriptions
  const { filters, setFilter, clearFilters } = useDomainStore(
    state => ({
      filters: state.filters,
      setFilter: state.setFilter,
      clearFilters: state.clearFilters,
    }),
    shallow
  );
  
  return (
    <div>
      <select 
        value={filters.pattern || ''} 
        onChange={(e) => setFilter('pattern', e.target.value)}
      >
        <option value="">All Patterns</option>
        <option value="Alpha_SingleWord">Single Word</option>
        <option value="Alpha_DoubleWord">Double Word</option>
      </select>
      
      <button onClick={clearFilters}>Clear Filters</button>
    </div>
  );
}
```

### 3. Memoization and Computed Values
```typescript
// Use useMemo for expensive computations
function DomainAnalytics() {
  const domains = useDomainStore(state => state.domains);
  
  const analytics = useMemo(() => {
    const patternCounts = domains.reduce((acc, domain) => {
      acc[domain.pattern] = (acc[domain.pattern] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const averageScore = domains.reduce((sum, domain) => 
      sum + domain.brandability_score, 0) / domains.length;
    
    return {
      patternCounts,
      averageScore,
      totalDomains: domains.length,
    };
  }, [domains]);
  
  return (
    <div>
      <h2>Domain Analytics</h2>
      <p>Total Domains: {analytics.totalDomains}</p>
      <p>Average Brandability: {(analytics.averageScore * 100).toFixed(1)}%</p>
      {/* Pattern counts display */}
    </div>
  );
}
```

## Custom Hooks and Utilities

### 1. Custom Hook for Domain Operations
```typescript
// hooks/useDomainOperations.ts
import { useDomainStore } from '@/stores/domainStore';
import { useCallback } from 'react';

export function useDomainOperations() {
  const store = useDomainStore();
  
  const operations = useCallback(() => ({
    async createDomain(domain: Omit<Domain, 'id'>) {
      await store.createDomain(domain);
    },
    
    async updateDomain(id: number, updates: Partial<Domain>) {
      await store.updateDomainAsync(id, updates);
    },
    
    async deleteDomain(id: number) {
      const confirmed = window.confirm('Are you sure you want to delete this domain?');
      if (confirmed) {
        await store.deleteDomainAsync(id);
      }
    },
    
    async bulkUpdateDomains(ids: number[], updates: Partial<Domain>) {
      await Promise.all(
        ids.map(id => store.updateDomainAsync(id, updates))
      );
    },
  }), [store]);
  
  return operations();
}
```

### 2. Store Subscription Hook
```typescript
// hooks/useStoreSubscription.ts
import { useEffect, useRef } from 'react';
import { useDomainStore } from '@/stores/domainStore';

export function useStoreSubscription<T>(
  selector: (state: any) => T,
  callback: (value: T, previousValue: T) => void,
  deps: any[] = []
) {
  const store = useDomainStore;
  const previousValue = useRef<T>();
  
  useEffect(() => {
    const unsubscribe = store.subscribe((state) => {
      const currentValue = selector(state);
      if (previousValue.current !== currentValue) {
        callback(currentValue, previousValue.current as T);
        previousValue.current = currentValue;
      }
    });
    
    return unsubscribe;
  }, deps);
}

// Usage
function DomainWatcher() {
  useStoreSubscription(
    state => state.domains.length,
    (currentCount, previousCount) => {
      console.log(`Domain count changed from ${previousCount} to ${currentCount}`);
    }
  );
  
  return null;
}
```

## Testing Best Practices

### 1. Store Testing
```typescript
// __tests__/stores/domainStore.test.ts
import { act, renderHook } from '@testing-library/react';
import { useDomainStore } from '@/stores/domainStore';

describe('useDomainStore', () => {
  beforeEach(() => {
    // Reset store state before each test
    useDomainStore.setState({
      domains: [],
      selectedDomain: null,
      isLoading: false,
      error: null,
    });
  });
  
  it('should add a domain', () => {
    const { result } = renderHook(() => useDomainStore());
    
    const newDomain = {
      id: 1,
      name: 'example',
      tld: 'com',
      pattern: 'Alpha_SingleWord',
      brandability_score: 0.85,
      created_at: '2025-01-01',
    };
    
    act(() => {
      result.current.addDomain(newDomain);
    });
    
    expect(result.current.domains).toHaveLength(1);
    expect(result.current.domains[0]).toEqual(newDomain);
  });
  
  it('should update a domain', () => {
    const domain = {
      id: 1,
      name: 'example',
      tld: 'com',
      pattern: 'Alpha_SingleWord',
      brandability_score: 0.85,
      created_at: '2025-01-01',
    };
    
    const { result } = renderHook(() => useDomainStore());
    
    act(() => {
      result.current.addDomain(domain);
    });
    
    act(() => {
      result.current.updateDomain(1, { brandability_score: 0.95 });
    });
    
    expect(result.current.domains[0].brandability_score).toBe(0.95);
  });
  
  it('should delete a domain', () => {
    const domain = {
      id: 1,
      name: 'example',
      tld: 'com',
      pattern: 'Alpha_SingleWord',
      brandability_score: 0.85,
      created_at: '2025-01-01',
    };
    
    const { result } = renderHook(() => useDomainStore());
    
    act(() => {
      result.current.addDomain(domain);
    });
    
    act(() => {
      result.current.deleteDomain(1);
    });
    
    expect(result.current.domains).toHaveLength(0);
  });
});
```

### 2. Component Testing with Zustand
```typescript
// __tests__/components/DomainList.test.tsx
import { render, screen } from '@testing-library/react';
import { useDomainStore } from '@/stores/domainStore';
import { DomainList } from '@/components/DomainList';

// Mock the store
jest.mock('@/stores/domainStore');

describe('DomainList', () => {
  beforeEach(() => {
    (useDomainStore as jest.Mock).mockReturnValue({
      domains: [
        {
          id: 1,
          name: 'example',
          tld: 'com',
          pattern: 'Alpha_SingleWord',
          brandability_score: 0.85,
          created_at: '2025-01-01',
        },
      ],
      isLoading: false,
      error: null,
    });
  });
  
  it('renders domain list', () => {
    render(<DomainList />);
    
    expect(screen.getByText('example.com')).toBeInTheDocument();
    expect(screen.getByText('Alpha_SingleWord')).toBeInTheDocument();
  });
  
  it('shows loading state', () => {
    (useDomainStore as jest.Mock).mockReturnValue({
      domains: [],
      isLoading: true,
      error: null,
    });
    
    render(<DomainList />);
    
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });
  
  it('shows error state', () => {
    (useDomainStore as jest.Mock).mockReturnValue({
      domains: [],
      isLoading: false,
      error: 'Failed to load domains',
    });
    
    render(<DomainList />);
    
    expect(screen.getByText('Failed to load domains')).toBeInTheDocument();
  });
});
```

## Integration with Other Libraries

### 1. React Query Integration
```typescript
// hooks/useDomainQuery.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useDomainStore } from '@/stores/domainStore';

export function useDomainQuery(filters?: SearchFilters) {
  const setDomains = useDomainStore(state => state.setDomains);
  const setLoading = useDomainStore(state => state.setLoading);
  const setError = useDomainStore(state => state.setError);
  
  return useQuery({
    queryKey: ['domains', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.pattern) params.append('pattern', filters.pattern);
      
      const response = await fetch(`/api/domains?${params}`);
      if (!response.ok) throw new Error('Failed to fetch domains');
      
      return response.json();
    },
    onSuccess: (data) => {
      setDomains(data);
      setLoading(false);
      setError(null);
    },
    onError: (error) => {
      setError(error instanceof Error ? error.message : 'Unknown error');
      setLoading(false);
    },
    onSettled: () => {
      setLoading(false);
    },
  });
}

export function useDomainMutation() {
  const queryClient = useQueryClient();
  const addDomain = useDomainStore(state => state.addDomain);
  
  return useMutation({
    mutationFn: async (domain: Omit<Domain, 'id'>) => {
      const response = await fetch('/api/domains', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(domain),
      });
      
      if (!response.ok) throw new Error('Failed to create domain');
      return response.json();
    },
    onSuccess: (newDomain) => {
      addDomain(newDomain);
      queryClient.invalidateQueries({ queryKey: ['domains'] });
    },
  });
}
```

### 2. Form Integration
```typescript
// components/DomainForm.tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDomainStore } from '@/stores/domainStore';

const domainSchema = z.object({
  name: z.string().min(1, 'Domain name is required'),
  tld: z.string().min(1, 'TLD is required'),
  pattern: z.string().optional(),
});

type DomainFormData = z.infer<typeof domainSchema>;

export function DomainForm() {
  const createDomain = useDomainStore(state => state.createDomain);
  const isLoading = useDomainStore(state => state.isLoading);
  
  const form = useForm<DomainFormData>({
    resolver: zodResolver(domainSchema),
    defaultValues: {
      name: '',
      tld: 'com',
      pattern: '',
    },
  });
  
  const onSubmit = async (data: DomainFormData) => {
    await createDomain({
      ...data,
      brandability_score: 0,
      created_at: new Date().toISOString(),
    });
    
    form.reset();
  };
  
  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <input
        {...form.register('name')}
        placeholder="Domain name"
        disabled={isLoading}
      />
      
      <select {...form.register('tld')} disabled={isLoading}>
        <option value="com">com</option>
        <option value="net">net</option>
        <option value="org">org</option>
      </select>
      
      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Creating...' : 'Create Domain'}
      </button>
    </form>
  );
}
```

## Best Practices Summary

### 1. Store Organization
- **Single Responsibility**: Each store should have a clear, focused purpose
- **Slice Pattern**: Use slices for complex applications to maintain organization
- **Type Safety**: Always use TypeScript for better development experience

### 2. Performance
- **Selective Subscriptions**: Only subscribe to the state you need
- **Shallow Comparison**: Use shallow comparison for objects and arrays
- **Memoization**: Use useMemo for expensive computations

### 3. Side Effects
- **Async Actions**: Handle async operations within store actions
- **Error Handling**: Always handle errors gracefully
- **Loading States**: Provide clear loading and error states

### 4. Testing
- **Store Testing**: Test store logic independently
- **Component Testing**: Mock stores for component tests
- **Integration Testing**: Test store and component integration

### 5. Maintenance
- **Middleware**: Use middleware for cross-cutting concerns
- **DevTools**: Use Redux DevTools for debugging
- **Persistence**: Use persistence middleware for data that should survive refreshes

## Conclusion

Zustand provides an excellent balance between simplicity and power for React state management. Its key advantages include:

1. **Minimal Boilerplate**: No providers, actions, or complex setup required
2. **Excellent Performance**: Selective subscriptions and optimized rendering
3. **TypeScript Support**: First-class TypeScript support with excellent DX
4. **Flexibility**: Works well with other libraries and patterns
5. **Small Bundle Size**: Minimal impact on application size

For the DMQA project, Zustand is particularly well-suited because it can handle complex domain search state, filter management, and UI state while maintaining simplicity and performance. The patterns outlined in this document will help you build a scalable, maintainable state management solution that grows with your application needs.