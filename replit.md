# AgriGuard - Climate-Mental Resilience Platform

## Overview

AgriGuard is a comprehensive web application designed to support Indian farmers facing the triple burden of climate change, economic pressures, and mental health challenges. The platform provides real-time climate risk assessments, AI-powered mental health support, community features, and an agricultural marketplace - all integrated into a mobile-first, multilingual interface that serves marginalized farming communities across India.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type safety and modern development practices
- **Styling**: Tailwind CSS with shadcn/ui component library providing a consistent, accessible design system
- **Build Tool**: Vite for fast development and optimized production builds
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Design System**: Custom theme with CSS variables supporting light/dark modes and agricultural color palette (Earth Green, Calm Blue, Warm Neutral)

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for full-stack type safety
- **Authentication**: Replit Auth integration with OpenID Connect
- **Session Management**: Express sessions with PostgreSQL storage
- **API Design**: RESTful endpoints with consistent error handling and request/response patterns

### Data Storage Solutions
- **Database**: PostgreSQL with Neon serverless hosting
- **ORM**: Drizzle ORM for type-safe database operations and migrations
- **Schema Design**: Normalized tables for users, climate data, mental health chats, community posts, marketplace products, and crisis logs
- **Session Storage**: Database-backed sessions using connect-pg-simple

### Authentication and Authorization
- **Primary Auth**: Replit OAuth 2.0 / OpenID Connect integration
- **Session Management**: Secure HTTP-only cookies with PostgreSQL persistence
- **User Context**: Middleware-based authentication checks with user context propagation
- **Security**: CSRF protection, secure session configuration, and proper token handling

## External Dependencies

### Core Infrastructure
- **Database**: Neon PostgreSQL for serverless database hosting
- **Authentication**: Replit identity provider for seamless user onboarding
- **Build/Deploy**: Replit hosting environment with integrated development tools

### AI/ML Services
- **Mental Health AI**: OpenAI GPT integration for crisis detection and supportive chat responses
- **Language Processing**: Multilingual support (English/Hindi) with sentiment analysis capabilities

### Weather and Climate Data
- **Climate APIs**: Integration points for real-time weather data (OpenWeather API, India Meteorological Department)
- **IoT Sensors**: Framework for connecting hyperlocal climate monitoring devices
- **Satellite Data**: Hooks for integrating satellite-based agricultural monitoring

### Financial and Marketplace
- **Payment Processing**: UPI integration framework for agricultural marketplace transactions
- **Commerce Platform**: ONDC (Open Network for Digital Commerce) integration readiness
- **Supply Chain**: Agricultural input suppliers and logistics partner integrations

### Communication Services
- **Voice/SMS**: Telephony services (Twilio) for crisis helpline and voice-based interactions
- **Push Notifications**: Real-time alert system for climate warnings and mental health check-ins
- **Multilingual Support**: Translation services for vernacular language support

### Development and Monitoring
- **Package Management**: npm with lockfile for dependency stability
- **Code Quality**: TypeScript strict mode, ESLint configuration, and automated type checking
- **Asset Management**: Local asset storage with CDN-ready image optimization
- **Environment Configuration**: Environment-based configuration management for development and production deployments