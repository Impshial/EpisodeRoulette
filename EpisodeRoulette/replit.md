# TV Show Episode Picker

## Overview

This is a web application that helps users discover random episodes from their favorite TV shows. Users can search for shows, import show data from TMDB (The Movie Database), and get random episode suggestions. The app features a modern React frontend with a Node.js Express backend, using PostgreSQL for data storage and Drizzle ORM for database operations.

The application follows a full-stack architecture with clear separation between client and server code, shared type definitions, and a component-based UI built with shadcn/ui components.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for build tooling
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state and caching
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Session Management**: Express sessions with PostgreSQL store
- **API Design**: RESTful endpoints with proper error handling

### Database Schema
The application uses a normalized PostgreSQL schema for TV show data:
- **Shows**: Main show information including TMDB IDs and metadata
- **Seasons**: Season organization within shows
- **Episodes**: Individual episode details with proper sequencing
- **Users**: User accounts (infrastructure in place but not actively used)

### Data Storage Solutions
- **Primary Database**: PostgreSQL via Neon serverless platform
- **ORM**: Drizzle ORM with automatic migrations
- **Connection**: Neon serverless driver with WebSocket support
- **Schema Management**: TypeScript-first schema definitions with Zod validation

### Authentication and Authorization
- Basic session management infrastructure is present but not actively implemented
- User table exists for future authentication features
- Currently operates as a public application

### Component Architecture
- **Shared Types**: Common TypeScript definitions in `/shared` directory
- **UI Components**: Reusable components following shadcn/ui patterns
- **Page Components**: Route-specific components for different app views
- **Custom Hooks**: React hooks for common functionality like mobile detection

## External Dependencies

### Third-Party Services
- **TMDB API**: The Movie Database for show and episode metadata
- **Neon Database**: Serverless PostgreSQL hosting
- **Replit**: Development environment with custom Vite plugins

### Key Libraries
- **Database**: Drizzle ORM, @neondatabase/serverless, pg
- **Frontend**: React, TanStack Query, Wouter, React Hook Form
- **UI**: Radix UI primitives, Tailwind CSS, Lucide icons
- **Validation**: Zod for runtime type validation
- **Build Tools**: Vite, TypeScript, ESBuild
- **Development**: tsx for TypeScript execution, various Replit plugins

### API Integrations
- **TMDB API**: Search and import TV show data including seasons and episodes
- **Database API**: Internal REST API for show search, episode retrieval, and random episode selection