# Zenban - Enterprise Kanban Management System

A modern, full-stack Kanban project management system built with **NestJS + Next.js 15**, featuring enterprise-grade multi-tenant architecture, fine-grained permission control, and complete task management workflows.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org/)
[![NestJS](https://img.shields.io/badge/NestJS-11.0+-red.svg)](https://nestjs.com/)
[![Next.js](https://img.shields.io/badge/Next.js-15.0+-black.svg)](https://nextjs.org/)
[![pnpm](https://img.shields.io/badge/pnpm-9.0+-ffca28.svg?logo=pnpm&logoColor=white)](https://pnpm.io/)
[![Prisma](https://img.shields.io/badge/Prisma-5.0+-2D3748.svg?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16+-336791.svg?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.0+-38B2AC.svg?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![shadcn/ui](https://img.shields.io/badge/shadcn/ui-latest-000000.svg?logo=radix-ui&logoColor=white)](https://ui.shadcn.com/)

## 🌟 Key Features

### 🏢 **Enterprise Architecture**

- **Multi-tenant SaaS Architecture**: Support for multiple teams with complete data isolation
- **Four-tier Permission System**: System → Workspace → Board → Resource inheritance with RBAC
- **Workspace-based Collaboration**: Team management with role-based access control
- **Enterprise-grade Security**: JWT authentication, input sanitization, rate limiting

### 📋 **Complete Kanban Workflow**

- **Hierarchical Organization**: Workspaces → Boards → Lists → Cards
- **Drag & Drop Interface**: Smooth card and list reordering with @dnd-kit
- **Task Management**: Card assignment, due dates, descriptions, and activity tracking
- **Real-time Updates**: Optimistic UI updates with proper state management

### 🔧 **Technical Excellence**

- **Monorepo Architecture**: pnpm workspace for unified code management
- **Full-stack Type Safety**: Shared TypeScript types between frontend and backend
- **Modern Frontend**: Next.js 15 with App Router, React Server Components
- **Enterprise Backend**: NestJS with Fastify, Prisma ORM, PostgreSQL
- **Containerized Deployment**: Docker support with health checks and orchestration

## 🏗️ Project Architecture

```
zenban/
├── apps/                          # Applications
│   ├── api/                       # Backend API (NestJS)
│   │   ├── src/                   # Backend source code
│   │   ├── prisma/                # Database schema and migrations
│   │   ├── generated/             # Generated Prisma client
│   │   └── package.json           # Backend dependencies
│   └── web/                       # Frontend (Next.js 15)
│       ├── app/                   # Next.js App Router
│       ├── components/            # React components
│       ├── lib/                   # Utilities and API clients
│       └── package.json           # Frontend dependencies
├── packages/                      # Shared packages
│   └── shared-types/              # Shared TypeScript definitions
│       ├── src/
│       │   ├── user.ts            # User types
│       │   ├── workspace.ts       # Workspace types
│       │   ├── board.ts           # Board types
│       │   ├── auth.ts            # Authentication types
│       │   └── index.ts           # Unified exports
│       └── package.json
├── docker-compose.yml            # Production Docker setup
├── docker-compose.dev.yml        # Development Docker setup
├── pnpm-workspace.yaml           # pnpm workspace configuration
└── package.json                  # Root package management
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** >= 18.0.0
- **pnpm** >= 8.0.0 (recommended package manager)
- **Docker** & **Docker Compose** (for containerized deployment)
- **PostgreSQL** 14+ (or use Docker)

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/zenban.git
cd zenban

# Install dependencies
pnpm install

# Set up environment variables
cp env.example .env
# Edit .env file with your configuration
```

### Development Mode

```bash
# Start all services (frontend + backend)
pnpm dev

# Or start individually
pnpm dev:api    # Backend only: http://localhost:8080
pnpm dev:web    # Frontend only: http://localhost:3000

# With Docker database
pnpm dev:full   # PostgreSQL + development servers
```

### Building

```bash
# Build all projects
pnpm build

# Build individually
pnpm build:api
pnpm build:web
```

## 🛠️ Technology Stack

### Backend (apps/api)

- **Framework**: NestJS 11 with Fastify adapter
- **Database**: PostgreSQL 16 with Prisma ORM
- **Authentication**: JWT with Passport.js strategy
- **Security**: Rate limiting, input sanitization, CORS
- **Documentation**: Swagger/OpenAPI 3.0
- **Validation**: class-validator with class-transformer
- **Caching**: Redis integration ready

### Frontend (apps/web)

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript 5 with strict mode
- **UI Components**: shadcn/ui with Radix UI primitives
- **Styling**: TailwindCSS v4 with CSS variables
- **Forms**: React Hook Form with Zod validation
- **Drag & Drop**: @dnd-kit for kanban functionality
- **State Management**: Server Components + Client Components
- **Build Tool**: Turbopack for development

### Shared Package (packages/shared-types)

- **@zenban/shared-types**: TypeScript type definitions
- **Build System**: TypeScript compiler
- **Exports**: User, Auth, Workspace, Board types and DTOs

## 📦 Monorepo Architecture

This project uses **pnpm workspaces** for efficient monorepo management:

### Key Benefits

- **Unified Dependency Management**: Single lockfile for all packages
- **Type Safety**: Shared TypeScript definitions across frontend and backend
- **Workspace Linking**: Local packages use `workspace:*` protocol
- **Build Orchestration**: Coordinated builds with dependency resolution
- **Code Reusability**: Shared utilities, types, and validation logic

### Package Structure

```json
// Workspace dependencies
"@zenban/shared-types": "workspace:*"
```

## 🔐 Security Features

### Authentication & Authorization

- **JWT-based Authentication**: Access tokens with configurable expiration
- **Refresh Token Support**: Secure token rotation mechanism
- **Password Security**: bcrypt hashing with salt rounds
- **Role-based Access Control**: Four-tier permission inheritance

### Data Protection

- **Input Sanitization**: XSS prevention and SQL injection protection
- **Rate Limiting**: API endpoint protection against abuse
- **CORS Configuration**: Cross-origin request security
- **Security Headers**: Comprehensive HTTP security headers

### Permission System

```
System Level → Workspace Level → Board Level → Resource Level
     ↓              ↓               ↓              ↓
   OWNER          OWNER          ADMIN        FULL_ACCESS
   MEMBER         MEMBER         MEMBER       READ_WRITE
   VIEWER         VIEWER         VIEWER       READ_ONLY
```

## 🐳 Docker Deployment

### Production Deployment

```bash
# 1. Configure environment
cp env.example .env
# Edit .env with production settings

# 2. One-click deployment
pnpm deploy
```

### Development with Docker

```bash
# Start development environment (database + hot reload)
pnpm dev:full

# Or manually
pnpm docker:dev    # Start PostgreSQL database
pnpm dev          # Start development servers
```

### Docker Commands

```bash
pnpm docker:build     # Build all images
pnpm docker:up        # Start all services
pnpm docker:down      # Stop all services
pnpm docker:logs      # View service logs
```

## 📊 Database Schema

### Core Entities

- **User**: Authentication and profile information
- **Workspace**: Multi-tenant organization units
- **Board**: Kanban boards within workspaces
- **List**: Columns within boards (with ordering)
- **Card**: Tasks within lists (with ordering and assignees)
- **Member**: Workspace and board membership with roles

### Relationships

```
User → WorkspaceMember → Workspace → Board → BoardMember → List → Card
```

## 🔧 Development Guidelines

### Adding New Shared Types

1. Create type definitions in `packages/shared-types/src/`
2. Export from `packages/shared-types/src/index.ts`
3. Build the package: `pnpm --filter @zenban/shared-types build`
4. Import and use in both frontend and backend

### API Development Patterns

- **RESTful Design**: Consistent resource-based URLs
- **DTO Validation**: Input validation with class-validator
- **Error Handling**: Standardized error response format
- **Pagination**: Use `page` and `limit` query parameters
- **Sorting**: Use `sortBy` and `sortOrder` parameters

### Frontend Development Patterns

- **Component Architecture**: Reusable shadcn/ui components
- **Form Handling**: React Hook Form with Zod schemas
- **API Integration**: Centralized client with error handling
- **State Management**: Server Components for data fetching
- **UI Consistency**: Design system with TailwindCSS

## 🧪 Testing

### Backend Testing

```bash
# Unit tests
pnpm test:api

# Test coverage
pnpm test:cov

# End-to-end tests
pnpm test:e2e
```

### Frontend Testing

```bash
# Component tests (when implemented)
pnpm test:web
```

## 🚀 Performance Optimizations

### Backend Optimizations

- **Database Indexing**: Optimized queries with Prisma
- **Connection Pooling**: PostgreSQL connection management
- **Caching Strategy**: Redis integration for frequently accessed data
- **Query Optimization**: N+1 query prevention with Prisma

### Frontend Optimizations

- **Server Components**: Reduced client-side JavaScript
- **Image Optimization**: Next.js Image component
- **Code Splitting**: Automatic route-based splitting
- **Bundle Analysis**: Build optimization with Turbopack

## 📚 API Documentation

Interactive API documentation available at:

- **Development**: <http://localhost:8080/api-docs>
- **Swagger UI**: Full REST API documentation
- **OpenAPI 3.0**: Standard API specification

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [NestJS](https://nestjs.com/) for the amazing backend framework
- [Next.js](https://nextjs.org/) for the powerful React framework
- [shadcn/ui](https://ui.shadcn.com/) for the beautiful UI components
- [Prisma](https://prisma.io/) for the excellent database toolkit
- [pnpm](https://pnpm.io/) for the efficient package manager

## 📞 Support

For support and questions:

- Create an issue in the GitHub repository
- Check the documentation links provided above
- Review the existing code and configuration files

---

**Built with ❤️ using modern web technologies**
