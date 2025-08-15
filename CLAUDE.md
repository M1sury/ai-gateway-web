# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

AI Gateway is a full-stack web application that serves as an aggregation gateway for charitable AI service sites. It consists of a Go backend providing API services and a React frontend for administration. The system provides unified access interfaces, health monitoring, load balancing, and request forwarding for multiple AI service endpoints.

## Development Commands

### Backend Setup and Database
```bash
# Backend setup (work in /backend directory)
cd backend
go mod download
mysql -u root -p -e "CREATE DATABASE ai_gateway;"
mysql -u root -p ai_gateway < database/schema.sql

# Configure environment
cp .env.example .env
# Edit .env file to set DATABASE_URL and other config
```

### Frontend Setup
```bash
# Frontend setup (work in /frontend directory)
cd frontend
npm install

# For development with live reload
npm run dev  # Runs on http://localhost:3000

# Production build
npm run build  # Output to dist/
npm run preview  # Preview built version
```

### Running the Full Application
```bash
# Backend (from /backend directory)
go run main.go  # Runs on http://localhost:8080
# OR using script
./start.sh

# Frontend (from /frontend directory) 
npm run dev  # Runs on http://localhost:3000
# OR using scripts
./start.sh  # Linux/Mac
start.bat   # Windows
```

### Testing and Quality Checks
```bash
# Backend testing
cd backend
./test_api.sh  # Comprehensive API tests
curl http://localhost:8080/health  # Health check

# Frontend testing
cd frontend
npm run lint         # ESLint checks
npm run lint:fix     # Auto-fix ESLint issues
npm run type-check   # TypeScript type checking
```

## Architecture Overview

This is a full-stack application with separate backend and frontend:

### Backend Architecture (Go)
The backend follows a service-oriented architecture with these key services:

- **SiteService** (`internal/services/site_service.go`): Manages AI sites, performs health checks, handles site CRUD operations
- **KeyService** (`internal/services/key_service.go`): Generates/manages unified API keys, tracks usage statistics  
- **ProxyService** (`internal/services/proxy_service.go`): Handles request forwarding with load balancing, failure retry logic, and logging

### Frontend Architecture (React + TypeScript)
The frontend is a modern React application with these key characteristics:

- **Technology Stack**: React 18, TypeScript, Vite, Tailwind CSS, TanStack Query, React Router v6
- **Component Structure**: Modular components in `src/components/` organized by feature (sites, keys, layout, ui)
- **State Management**: TanStack Query for server state, React hooks for local state
- **Styling**: Tailwind CSS with custom components, supports dark/light theme switching
- **API Integration**: Axios-based API client with full TypeScript types
- **Build System**: Vite with proxy configuration for local development

### Request Flow Architecture
1. **Frontend** (`localhost:3000`): React admin dashboard with API proxy to backend
2. **Management APIs** (`/api/*`): Direct database operations, no auth required
3. **Proxy APIs** (`/v1/*`): 
   - API key authentication via middleware
   - Load balancing across healthy sites using round-robin
   - Automatic retry on failure (up to 3 attempts)
   - Request logging and usage tracking

### Middleware & Infrastructure
- **AuthenticateKey** middleware: Validates API keys for proxy requests (`/v1/*` routes)
- **Scheduler**: Background gocron-based health checker running every 5 minutes  
- **Database**: GORM-based MySQL integration with auto-migration
- **Frontend Proxy**: Vite dev server proxies `/api`, `/v1`, and `/health` to backend

### Data Models
Key database entities in `internal/models/models.go`:
- **Site**: AI service endpoints with health status tracking
- **UnifiedKey**: Generated API keys with usage statistics
- **RequestLog**: Audit trail for all proxied requests

## Load Balancing & Health Strategy

The system implements intelligent request routing:
- **Health Monitoring**: Automatic site health checks every 5 minutes via scheduler
- **Failure Handling**: Sites marked unhealthy are excluded from load balancing
- **Retry Logic**: Failed requests automatically retry on different healthy sites
- **Response Time Tracking**: Performance monitoring influences health status

## Key Configuration

Environment variables in `.env`:
- `DATABASE_URL`: MySQL connection string (required)
- `HEALTH_CHECK_INTERVAL`: Health check frequency in minutes (default: 5)
- `RETRY_ATTEMPTS`: Max proxy retry attempts (default: 3)
- `MAX_RESPONSE_TIME`: Health check timeout in milliseconds (default: 30000)

## API Authentication Model

- **Management APIs**: No authentication (should be secured in production)
- **Proxy APIs**: Bearer token authentication using unified API keys
- **Key Generation**: Automatic generation with prefixes based on key type (production/development/testing/mobile)

## Database Schema Notes

The system uses four main tables:
- `sites`: Core AI service endpoints
- `unified_keys`: Generated access keys
- `request_logs`: Audit and analytics data
- `system_config`: Runtime configuration storage

Auto-migration is handled by GORM on startup, but initial data should be seeded via `database/schema.sql`.

## Frontend Development Notes

### Key Directories
- `src/components/ui/`: Reusable UI components (Button, Dialog, Input, etc.)
- `src/components/sites/`: Site management components (AddSiteDialog, EditSiteDialog)  
- `src/components/keys/`: API key management components (GenerateKeyDialog, KeyStatsDialog)
- `src/pages/`: Main page components (SitesPage, ApiKeysPage, AnalyticsPage, SettingsPage)
- `src/services/api.ts`: Centralized API client with TypeScript types

### Development Proxy Configuration
The Vite dev server is configured in `vite.config.ts` to proxy API calls to the backend:
- Frontend runs on `http://localhost:3000`
- Backend APIs proxied from `http://localhost:8080` 
- Start both servers independently for full-stack development

### UI Component System
Uses custom components built on Tailwind CSS with consistent styling patterns. All components are fully typed with TypeScript and follow React best practices with proper prop validation.