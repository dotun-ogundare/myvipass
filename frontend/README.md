# ViPass Frontend

React + TypeScript frontend for the ViPass Access Control Management System.

## Technology Stack

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **TanStack Query** - Server state management
- **Axios** - HTTP client

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Layout.tsx
│   ├── Navbar.tsx
│   └── ProtectedRoute.tsx
├── contexts/           # React contexts
│   └── AuthContext.tsx
├── hooks/              # Custom React hooks
│   ├── useAccounts.ts
│   ├── useDomains.ts
│   └── useMemberships.ts
├── lib/                # Utilities and configurations
│   └── axios.ts
├── pages/              # Page components
│   ├── HomePage.tsx
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── SelectDomainPage.tsx
│   ├── DomainsPage.tsx
│   ├── CreateDomainPage.tsx
│   ├── DomainDetailPage.tsx
│   ├── AccountsPage.tsx
│   ├── AccountDetailPage.tsx
│   └── MembershipsPage.tsx
├── services/           # API service modules
│   ├── authService.ts
│   ├── accountService.ts
│   ├── domainService.ts
│   └── membershipService.ts
├── styles/             # CSS stylesheets
│   └── global.css
├── types/              # TypeScript type definitions
│   └── index.ts
├── App.tsx             # Main app component
└── main.tsx            # Entry point
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Backend API running on http://localhost:8080

### Installation

```bash
# Install dependencies
npm install
```

### Development

```bash
# Start development server
npm run dev
```

The application will be available at http://localhost:5173

### Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

## Features

### Authentication

- Login with username/password
- User registration
- Domain selection after login
- JWT token-based authentication
- Automatic token refresh

### Domain Management

- View all domains (with pagination and search)
- Create new domains
- View domain details
- Suspend/activate/archive domains
- Domain statistics

### Account Management

- View all accounts (with pagination and search)
- Create new accounts
- View account details
- Lock/unlock accounts
- Activate/deactivate accounts
- View account memberships

### Membership Management

- View domain memberships
- View member details and roles
- Domain-scoped access control

## API Integration

The frontend integrates with the backend REST API:

- **Base URL**: http://localhost:8080/api/v1
- **Authentication**: Bearer token in Authorization header
- **Domain Context**: X-Domain-ID header for domain-scoped requests

### API Services

- `authService` - Login, logout, token refresh, domain selection
- `domainService` - CRUD operations for domains
- `accountService` - CRUD operations for accounts
- `membershipService` - CRUD operations for memberships

## Environment Variables

Create a `.env` file:

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

## Authentication Flow

1. User logs in with credentials
2. Backend returns JWT tokens and available domains
3. User selects a domain (if multiple available)
4. Backend returns domain-specific token with roles/permissions
5. Token is stored in localStorage
6. Token is automatically included in API requests
7. Token is refreshed automatically when expired

## Protected Routes

Routes are protected using the `ProtectedRoute` component:

- **Authentication required**: All routes except `/login` and `/register`
- **Domain selection required**: `/memberships` and other domain-specific features

## State Management

- **React Query** - Server state (API data, caching, mutations)
- **React Context** - Auth state (user, tokens, active domain)
- **React Router** - Navigation state

## Styling

Custom CSS with CSS variables for theming:

- Clean, modern design
- Responsive layout
- Consistent color scheme
- Reusable component styles

## Contributing

When adding new features:

1. Create service module in `src/services/`
2. Create custom hook in `src/hooks/`
3. Create page component in `src/pages/`
4. Add route in `App.tsx`
5. Add navigation link in `Navbar.tsx`

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
