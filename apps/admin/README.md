# ImagineCreator Admin Dashboard

Administrative interface for managing the ImagineCreator platform.

## Features

### 📊 Dashboard Overview

- Real-time statistics and metrics
- User growth tracking
- Generation performance monitoring
- Recent activity feed

### 👥 User Management

- User account management
- Role-based access control
- Activity monitoring
- Premium user tracking

### 🎨 Template Management

- Template approval workflow
- Category management
- Template analytics
- Quality control

### 📈 Analytics & Reporting

- Usage statistics
- Performance metrics
- Revenue tracking
- Growth analysis

## Development

### Running the Admin Dashboard

```bash
# Start admin dashboard on port 3011
nx serve admin

# Or using npm scripts
npm run dev:admin
```

### Building for Production

```bash
nx build admin
```

### Testing

```bash
nx test admin
```

## Architecture

### Tech Stack

- **Framework**: Next.js 15.4 with App Router
- **UI Library**: Custom @imagine-creator/ui components
- **Styling**: Tailwind CSS with custom design system
- **State Management**: Zustand for global state
- **Forms**: React Hook Form + Zod validation
- **Icons**: Lucide React

### Project Structure

```
apps/admin/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── dashboard/          # Main dashboard
│   │   ├── users/              # User management
│   │   ├── templates/          # Template management
│   │   └── analytics/          # Analytics pages
│   ├── components/             # React components
│   │   ├── layout/             # Layout components
│   │   ├── dashboard/          # Dashboard widgets
│   │   ├── users/              # User management
│   │   └── ui/                 # UI components
│   ├── lib/                    # Utilities
│   └── providers/              # Context providers
├── package.json
├── tailwind.config.js
└── tsconfig.json
```

### Key Components

#### AdminLayout

Main layout component with sidebar navigation and header.

#### Dashboard Components

- **StatsOverview**: Key metrics cards
- **RecentActivity**: Activity feed
- **UserGrowthChart**: User growth visualization
- **GenerationMetrics**: Generation performance metrics

#### User Management

- **UsersTable**: User listing with actions
- **UserStats**: User statistics overview

## API Integration

The admin dashboard integrates with the ImagineCreator backend services:

```typescript
// API endpoints
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8090';

// User management endpoints
GET /api/users              # List users
GET /api/users/:id          # Get user details
PUT /api/users/:id          # Update user
DELETE /api/users/:id       # Delete user

// Template management endpoints
GET /api/templates          # List templates
POST /api/templates/approve # Approve template
DELETE /api/templates/:id   # Delete template

// Analytics endpoints
GET /api/analytics/stats    # Get platform statistics
GET /api/analytics/growth   # Get growth metrics
```

## Authentication

Admin dashboard uses JWT authentication with role-based access:

```typescript
// Required roles
- Admin: Full access to all features
- Moderator: Limited access to content management
- Viewer: Read-only access to analytics
```

## Deployment

### Environment Variables

```bash
NEXT_PUBLIC_API_URL=http://localhost:8090
NODE_ENV=production
```

### Docker Build

```bash
# Build admin dashboard
docker build -t imagine-creator-admin -f apps/admin/Dockerfile .

# Run container
docker run -p 3011:3011 imagine-creator-admin
```

## Usage

### Starting the Admin Dashboard

1. Ensure backend services are running
2. Start the admin dashboard: `nx serve admin`
3. Navigate to: `http://localhost:3011`
4. Login with admin credentials

### Key Features

- **Dashboard**: Overview of platform metrics
- **User Management**: Create, edit, and manage users
- **Template Management**: Review and approve templates
- **Analytics**: View detailed platform analytics
- **Settings**: Configure platform settings

## Contributing

1. Follow the existing code structure
2. Use the shared UI component library
3. Implement proper TypeScript types
4. Add tests for new features
5. Follow the design system guidelines

## Security

- All API calls are authenticated
- Role-based access control
- Input validation and sanitization
- CORS protection
- Rate limiting on API endpoints
