# Next.js 15 Best Practices (2025)

## Overview

This document outlines the latest best practices for Next.js 15 development, incorporating the App Router, React 19 support, and performance optimizations released in 2025.

## Key Features in Next.js 15

### App Router with React 19 Support
Next.js 15 uses React 19 RC with the App Router, providing backwards compatibility for React 18 with the Pages Router.

### Caching Changes
Next.js 15 changes the caching defaults for GET Route Handlers and the Client Router Cache from cached by default to **uncached by default**, based on community feedback.

### New Features
- **Turbopack Dev** (stable): Improved development server performance
- **Static Indicator**: Visual indicator for static vs dynamic pages during development
- **unstable_after API** (experimental): Execute code after response is sent
- **instrumentation.js API** (stable): Server startup lifecycle hooks
- **Enhanced Forms** (next/form): Improved form handling with better UX

## Project Structure Best Practices

### Recommended App Router Structure
```
src/
├── app/
│   ├── (auth)/              # Route groups
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── register/
│   │       └── page.tsx
│   ├── dashboard/
│   │   ├── layout.tsx       # Dashboard layout
│   │   ├── page.tsx         # Dashboard page
│   │   └── loading.tsx      # Loading UI
│   ├── api/                 # API routes
│   │   └── domains/
│   │       └── route.ts
│   ├── globals.css          # Global styles
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Home page
├── components/
│   ├── ui/                  # Reusable UI components
│   ├── forms/               # Form components
│   └── charts/              # Chart components
├── lib/
│   ├── auth.ts              # Authentication utilities
│   ├── db.ts                # Database utilities
│   └── utils.ts             # General utilities
└── types/
    └── index.ts             # Type definitions
```

### File-Based Routing
```typescript
// app/domains/[id]/page.tsx
interface DomainPageProps {
  params: {
    id: string;
  };
  searchParams: {
    tab?: string;
  };
}

export default function DomainPage({ params, searchParams }: DomainPageProps) {
  return (
    <div>
      <h1>Domain {params.id}</h1>
      {searchParams.tab && <p>Current tab: {searchParams.tab}</p>}
    </div>
  );
}
```

## Performance Optimization

### 1. Server Components by Default
```typescript
// app/domains/page.tsx - Server Component (default)
import { getDomains } from '@/lib/db';

export default async function DomainsPage() {
  const domains = await getDomains();
  
  return (
    <div>
      <h1>Domains</h1>
      <DomainList domains={domains} />
    </div>
  );
}

// Use 'use client' only when needed
'use client';
import { useState } from 'react';

export function DomainFilter() {
  const [filter, setFilter] = useState('');
  
  return (
    <input
      type="text"
      value={filter}
      onChange={(e) => setFilter(e.target.value)}
      placeholder="Filter domains..."
    />
  );
}
```

### 2. Static Generation with Dynamic Routes
```typescript
// app/domains/[id]/page.tsx
import { getDomain, getDomainIds } from '@/lib/db';

// Generate static params at build time
export async function generateStaticParams() {
  const domains = await getDomainIds();
  
  return domains.map((domain) => ({
    id: domain.id.toString(),
  }));
}

export default async function DomainPage({ params }: { params: { id: string } }) {
  const domain = await getDomain(params.id);
  
  return (
    <div>
      <h1>{domain.name}</h1>
      <p>TLD: {domain.tld}</p>
    </div>
  );
}
```

### 3. Data Fetching Patterns
```typescript
// app/dashboard/page.tsx
import { Suspense } from 'react';
import { getDomains, getPatterns } from '@/lib/db';

// Parallel data fetching
async function DashboardContent() {
  const [domains, patterns] = await Promise.all([
    getDomains(),
    getPatterns()
  ]);
  
  return (
    <div>
      <DomainStats domains={domains} />
      <PatternChart patterns={patterns} />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div>
      <h1>Dashboard</h1>
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </div>
  );
}
```

### 4. Streaming with Loading States
```typescript
// app/domains/loading.tsx
export default function Loading() {
  return (
    <div className="space-y-4">
      <div className="h-8 bg-gray-200 rounded animate-pulse" />
      <div className="h-64 bg-gray-200 rounded animate-pulse" />
    </div>
  );
}

// app/domains/page.tsx with streaming
import { Suspense } from 'react';

export default function DomainsPage() {
  return (
    <div>
      <h1>Domains</h1>
      <Suspense fallback={<DomainListSkeleton />}>
        <DomainList />
      </Suspense>
    </div>
  );
}
```

## API Routes Best Practices

### 1. Route Handlers with TypeScript
```typescript
// app/api/domains/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const DomainSchema = z.object({
  name: z.string().min(1),
  tld: z.string().min(1),
  pattern: z.string().optional(),
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const pattern = searchParams.get('pattern');
  
  try {
    const domains = await getDomains({ pattern });
    return NextResponse.json(domains);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch domains' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = DomainSchema.parse(body);
    
    const domain = await createDomain(validatedData);
    return NextResponse.json(domain, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to create domain' },
      { status: 500 }
    );
  }
}
```

### 2. Middleware for Authentication
```typescript
// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyJWT } from '@/lib/auth';

export async function middleware(request: NextRequest) {
  // Check if path requires authentication
  if (request.nextUrl.pathname.startsWith('/api/domains')) {
    const token = request.headers.get('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    try {
      await verifyJWT(token);
    } catch (error) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: '/api/domains/:path*',
};
```

## Form Handling with next/form

### 1. Enhanced Form Component
```typescript
// components/forms/DomainForm.tsx
'use client';

import { Form } from 'next/form';
import { useActionState } from 'react';
import { createDomain } from '@/lib/actions';

export function DomainForm() {
  const [state, action] = useActionState(createDomain, null);
  
  return (
    <Form action={action} className="space-y-4">
      <div>
        <label htmlFor="name" className="block text-sm font-medium">
          Domain Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
        />
      </div>
      
      <div>
        <label htmlFor="tld" className="block text-sm font-medium">
          TLD
        </label>
        <select
          id="tld"
          name="tld"
          required
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
        >
          <option value="com">com</option>
          <option value="net">net</option>
          <option value="org">org</option>
        </select>
      </div>
      
      <button
        type="submit"
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
      >
        Create Domain
      </button>
      
      {state?.error && (
        <p className="text-red-600 text-sm">{state.error}</p>
      )}
    </Form>
  );
}
```

### 2. Server Actions
```typescript
// lib/actions.ts
'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

const DomainSchema = z.object({
  name: z.string().min(1, 'Domain name is required'),
  tld: z.string().min(1, 'TLD is required'),
});

export async function createDomain(prevState: any, formData: FormData) {
  const validatedFields = DomainSchema.safeParse({
    name: formData.get('name'),
    tld: formData.get('tld'),
  });
  
  if (!validatedFields.success) {
    return {
      error: 'Invalid form data',
      details: validatedFields.error.flatten().fieldErrors,
    };
  }
  
  try {
    const domain = await saveDomain(validatedFields.data);
    revalidatePath('/domains');
    redirect(`/domains/${domain.id}`);
  } catch (error) {
    return {
      error: 'Failed to create domain',
    };
  }
}
```

## Database Integration

### 1. Database Connection
```typescript
// lib/db.ts
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

export async function query(text: string, params?: any[]) {
  const start = Date.now();
  const res = await pool.query(text, params);
  const duration = Date.now() - start;
  
  console.log('Executed query', { text, duration, rows: res.rowCount });
  return res;
}
```

### 2. Type-Safe Database Operations
```typescript
// lib/domains.ts
import { query } from './db';

export interface Domain {
  id: number;
  name: string;
  tld: string;
  created_at: Date;
  metadata?: Record<string, any>;
}

export async function getDomains(filters?: {
  pattern?: string;
  limit?: number;
  offset?: number;
}): Promise<Domain[]> {
  const { pattern, limit = 50, offset = 0 } = filters || {};
  
  let queryText = 'SELECT * FROM domains';
  const params: any[] = [];
  
  if (pattern) {
    queryText += ' WHERE metadata->\'pattern\' = $1';
    params.push(pattern);
  }
  
  queryText += ' ORDER BY created_at DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
  params.push(limit, offset);
  
  const result = await query(queryText, params);
  return result.rows;
}
```

## Security Best Practices

### 1. Input Validation and Sanitization
```typescript
// lib/validation.ts
import { z } from 'zod';

export const DomainSearchSchema = z.object({
  query: z.string().min(1).max(100),
  pattern: z.enum(['Alpha_SingleWord', 'Alpha_DoubleWord', 'Alpha_Brandable']).optional(),
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0),
});

export function validateDomainSearch(data: unknown) {
  return DomainSearchSchema.safeParse(data);
}
```

### 2. Rate Limiting
```typescript
// lib/rate-limit.ts
import { NextRequest } from 'next/server';

const rateLimitMap = new Map<string, { count: number; timestamp: number }>();

export function rateLimit(request: NextRequest, limit: number = 100) {
  const ip = request.ip || 'unknown';
  const now = Date.now();
  const windowMs = 60 * 1000; // 1 minute
  
  const current = rateLimitMap.get(ip) || { count: 0, timestamp: now };
  
  if (now - current.timestamp > windowMs) {
    current.count = 1;
    current.timestamp = now;
  } else {
    current.count++;
  }
  
  rateLimitMap.set(ip, current);
  
  return current.count <= limit;
}
```

### 3. CSRF Protection
```typescript
// lib/csrf.ts
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

export function generateCSRFToken(): string {
  return crypto.randomUUID();
}

export function verifyCSRFToken(request: NextRequest): boolean {
  const token = request.headers.get('X-CSRF-Token');
  const cookieToken = cookies().get('csrf-token')?.value;
  
  return token === cookieToken;
}
```

## Error Handling

### 1. Error Boundaries
```typescript
// app/error.tsx
'use client';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-4">Something went wrong!</h2>
        <p className="text-gray-600 mb-4">{error.message}</p>
        <button
          onClick={() => reset()}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
```

### 2. Not Found Pages
```typescript
// app/domains/[id]/not-found.tsx
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-4">Domain Not Found</h2>
        <p className="text-gray-600 mb-4">
          The domain you're looking for doesn't exist.
        </p>
        <Link
          href="/domains"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Back to Domains
        </Link>
      </div>
    </div>
  );
}
```

## Testing Best Practices

### 1. Component Testing
```typescript
// __tests__/components/DomainCard.test.tsx
import { render, screen } from '@testing-library/react';
import { DomainCard } from '@/components/DomainCard';

describe('DomainCard', () => {
  const mockDomain = {
    id: 1,
    name: 'example',
    tld: 'com',
    created_at: new Date('2025-01-01'),
    metadata: { pattern: 'Alpha_SingleWord' },
  };

  it('renders domain information correctly', () => {
    render(<DomainCard domain={mockDomain} />);
    
    expect(screen.getByText('example.com')).toBeInTheDocument();
    expect(screen.getByText('Alpha_SingleWord')).toBeInTheDocument();
  });
});
```

### 2. API Route Testing
```typescript
// __tests__/api/domains.test.ts
import { GET, POST } from '@/app/api/domains/route';
import { NextRequest } from 'next/server';

describe('/api/domains', () => {
  it('handles GET request correctly', async () => {
    const request = new NextRequest('http://localhost:3000/api/domains');
    const response = await GET(request);
    
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(Array.isArray(data)).toBe(true);
  });

  it('validates POST request data', async () => {
    const request = new NextRequest('http://localhost:3000/api/domains', {
      method: 'POST',
      body: JSON.stringify({ name: '', tld: 'com' }),
    });
    
    const response = await POST(request);
    expect(response.status).toBe(400);
  });
});
```

## Deployment and Production

### 1. Environment Configuration
```typescript
// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    turbo: {
      loaders: {
        '.svg': ['@svgr/webpack'],
      },
    },
  },
  images: {
    domains: ['example.com'],
  },
  async rewrites() {
    return [
      {
        source: '/api/v1/:path*',
        destination: '/api/:path*',
      },
    ];
  },
};

module.exports = nextConfig;
```

### 2. Performance Monitoring
```typescript
// lib/monitoring.ts
export function reportWebVitals(metric: any) {
  if (metric.label === 'web-vital') {
    console.log(metric); // Replace with your analytics service
  }
}

// pages/_app.tsx (if using Pages Router)
import { reportWebVitals } from '@/lib/monitoring';

export { reportWebVitals };
```

## Conclusion

Next.js 15 with the App Router provides a powerful foundation for building modern web applications. Key principles to follow:

1. **Embrace Server Components**: Use Server Components by default, Client Components only when needed
2. **Optimize Performance**: Leverage static generation, streaming, and parallel data fetching
3. **Type Safety**: Use TypeScript throughout and validate inputs with libraries like Zod
4. **Security**: Implement proper authentication, authorization, and input validation
5. **Error Handling**: Provide meaningful error boundaries and fallbacks
6. **Testing**: Write comprehensive tests for components and API routes

By following these practices, you'll build a scalable, performant, and maintainable Next.js application that takes full advantage of the latest features and best practices in 2025.