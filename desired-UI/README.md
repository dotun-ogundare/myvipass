# ViPass Frontend

Enterprise-grade visitor access control system frontend built with React, TypeScript, and Material-UI.

## Tech Stack

- **React 18** with TypeScript
- **Vite** - Fast build tool
- **Material-UI (MUI)** - Professional UI components
- **TanStack Query** - Data fetching and caching
- **Zustand** - State management
- **React Hook Form + Zod** - Form handling and validation
- **React Router** - Routing

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── common/         # Common components (buttons, forms, etc.)
│   ├── layout/         # Layout components (navbar, sidebar, etc.)
│   └── dashboard/      # Dashboard-specific components
├── pages/              # Page components
│   ├── auth/           # Authentication pages
│   ├── super-admin/    # Super admin dashboard
│   ├── org-admin/      # Organization admin dashboard
│   ├── org-user/       # Organization user dashboard
│   └── security/       # Security control dashboard
├── services/           # API services
├── stores/             # Zustand stores
├── hooks/              # Custom React hooks
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
├── config/             # Configuration files
└── theme/              # MUI theme configuration
```

## Features

- **Multi-role Authentication**: Super Admin, Org Admin, Org User, Security Control
- **Role-based Access Control**: Different dashboards for different roles
- **Responsive Design**: Mobile-first approach
- **QR Code Scanning**: WebRTC-based camera scanning for security
- **Real-time Updates**: Using TanStack Query for data synchronization
- **Organization Branding**: Customizable logos and themes per organization

## Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_URL=http://localhost:8080/api
```

## License

Proprietary - ViPass Access Control System
