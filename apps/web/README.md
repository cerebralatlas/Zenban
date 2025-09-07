# ZenKan Web Frontend

Modern Kanban board application built with Next.js 15, TypeScript, and Tailwind CSS.

## 🚀 Features

- **Modern UI/UX**: Built with shadcn/ui components and Radix UI primitives
- **Real-time Collaboration**: Multi-user workspace support with role-based permissions
- **Drag & Drop**: Smooth kanban board interactions using @dnd-kit
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Type Safety**: Full TypeScript support with shared types
- **Performance**: Optimized with Next.js App Router and Turbopack

## 🏗️ Architecture

### Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui with Radix UI primitives
- **Forms**: React Hook Form with Zod validation
- **Drag & Drop**: @dnd-kit for kanban functionality
- **Build Tool**: Turbopack for development
- **Package Manager**: pnpm (workspace)

### Project Structure

```
apps/web/
├── app/                    # Next.js App Router pages
│   ├── auth/              # Authentication pages
│   ├── dashboard/         # Main application pages
│   │   ├── boards/        # Board management
│   │   └── workspaces/    # Workspace management
│   └── layout.tsx         # Root layout
├── components/            # React components
│   ├── auth/             # Authentication components
│   ├── board/            # Kanban board components
│   ├── workspace/        # Workspace components
│   └── ui/               # shadcn/ui components
├── lib/                   # Utilities and API clients
│   ├── api/              # API client functions
│   └── utils.ts          # Utility functions
└── public/               # Static assets
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- pnpm package manager
- Backend API running (see `/apps/api`)

### Installation

1. Install dependencies:

```bash
pnpm install
```

2. Set up environment variables:

```bash
cp ../../env.example ../../.env
# Edit .env file with your configuration
```

3. Start the development server:

```bash
pnpm dev
```

The application will be available at [http://localhost:3000](http://localhost:3000).

### Available Scripts

```bash
# Development
pnpm dev              # Start development server with Turbopack
pnpm dev:web          # Start frontend only

# Building
pnpm build            # Build for production
pnpm build:web        # Build frontend only
pnpm start            # Start production server

# Code Quality
pnpm lint:web         # Run Biome linter
pnpm lint:web:fix     # Fix linting issues
```

## 🎨 UI Components

This project uses [shadcn/ui](https://ui.shadcn.com/) components. To add new components:

```bash
pnpm dlx shadcn-ui@latest add [component-name]
```

Available components are located in `components/ui/` and include:

- Form elements (Input, Button, Select, etc.)
- Layout components (Card, Dialog, Table, etc.)
- Feedback components (Toast, Skeleton, etc.)

## 🔌 API Integration

### API Client

The application uses a centralized API client (`lib/api/client.ts`) that handles:

- Base URL configuration
- Authentication token management
- Error handling
- Request/response interceptors

### Available API Modules

- **Auth**: Login, register, token refresh
- **Workspaces**: Create, update, delete workspaces
- **Boards**: Board management and permissions
- **Cards**: Task creation and updates

Example usage:

```typescript
import { getBoards } from '@/lib/api/board';

const boards = await getBoards(workspaceId);
```

## 🧪 Development Guidelines

### Component Patterns

1. **Server Components by Default**: Use server components for data fetching
2. **Client Components for Interactivity**: Mark with `'use client'` when needed
3. **Form Validation**: Always use Zod schemas with React Hook Form
4. **Error Handling**: Use sonner for toast notifications
5. **Loading States**: Implement skeleton components for better UX

### Styling Guidelines

- Use Tailwind CSS utility classes
- Follow the existing color scheme and spacing scale
- Use CSS variables for theming (configured in `app/globals.css`)
- Maintain responsive design patterns

### Type Safety

- Import types from `@zenban/shared-types`
- Build shared types when changed: `pnpm --filter @zenban/shared-types build`
- Use proper TypeScript interfaces for component props

## 🐳 Docker Support

The frontend can be built and run with Docker:

```bash
# Build Docker image
docker build -t zenkan-web .

# Run container
docker run -p 3000:3000 --env-file ../../.env zenkan-web
```

## 🔧 Environment Variables

Required environment variables:

- `NEXT_PUBLIC_API_BASE_URL`: Backend API URL
- `NEXTAUTH_SECRET`: NextAuth secret for production
- `NEXTAUTH_URL`: Application URL for production

See `env.example` in the root directory for full configuration.

## 📱 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 🤝 Contributing

1. Follow the existing code style and patterns
2. Write TypeScript with proper type definitions
3. Test responsive design on multiple screen sizes
4. Run linting before committing: `pnpm lint:web`
5. Update documentation for new features

## 📄 License

This project is part of the ZenKan monorepo. See the root LICENSE file for details.
