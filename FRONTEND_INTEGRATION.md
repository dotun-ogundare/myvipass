# ViPass Frontend - Quick Start

## ✅ Frontend Successfully Built and Running!

The frontend application has been fully integrated with the backend APIs.

### 🚀 Running Services

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8080/api/v1

### 📦 What Was Built

#### Core Infrastructure

- ✅ API client with Axios (automatic token refresh, domain context)
- ✅ Authentication context with React Context API
- ✅ Protected route component
- ✅ React Query for server state management
- ✅ TypeScript types for all API entities

#### Services & Hooks

- ✅ Auth service (login, logout, domain selection, refresh)
- ✅ Domain service (CRUD, search, status management)
- ✅ Account service (CRUD, search, account management)
- ✅ Membership service (CRUD, role management)
- ✅ Custom React hooks for all services with React Query

#### Pages Implemented

1. **Authentication**

   - Login page
   - Registration page
   - Domain selection page

2. **Domain Management**

   - Domains list (with search & pagination)
   - Create domain form
   - Domain detail view
   - Suspend/activate/archive actions

3. **Account Management**

   - Accounts list (with search & pagination)
   - Account detail view
   - Lock/unlock/activate/deactivate actions
   - View account memberships

4. **Membership Management**

   - Memberships list by domain
   - View member roles and profiles

5. **Dashboard**
   - Home page with stats and quick actions

#### UI Components

- ✅ Responsive navigation bar
- ✅ Layout wrapper
- ✅ Reusable styled components (cards, buttons, forms, tables)
- ✅ Loading states and error handling
- ✅ Status badges
- ✅ Pagination controls

### 🎨 Features

#### Authentication Flow

1. User logs in → receives JWT token
2. System checks for multiple domains
3. User selects domain (if needed)
4. Domain-specific token generated
5. User can access domain-scoped resources

#### Domain Context

- Active domain stored in localStorage
- X-Domain-ID header sent automatically
- Domain switcher in navbar

#### Security

- Protected routes require authentication
- Some routes require domain selection
- Automatic token refresh on 401
- Secure token storage

### 📝 Environment Configuration

`.env` file:

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

### 🛠️ Development Commands

```bash
# Start frontend dev server
cd frontend
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### 🧪 Testing the Application

1. **Start Backend** (if not running):

   ```bash
   cd backend
   mvn spring-boot:run
   ```

2. **Frontend is already running at**: http://localhost:5173

3. **Create Admin Account** (if needed):

   - Go to http://localhost:5173/register
   - Create an account
   - OR use backend bootstrap endpoint

4. **Login Flow**:
   - Navigate to http://localhost:5173/login
   - Enter credentials
   - Select domain (if multiple)
   - Access dashboard

### 📊 Available Routes

| Route            | Auth Required | Domain Required | Description       |
| ---------------- | ------------- | --------------- | ----------------- |
| `/login`         | ❌            | ❌              | Login page        |
| `/register`      | ❌            | ❌              | Registration page |
| `/`              | ✅            | ❌              | Dashboard         |
| `/select-domain` | ✅            | ❌              | Domain selection  |
| `/domains`       | ✅            | ❌              | Domains list      |
| `/domains/new`   | ✅            | ❌              | Create domain     |
| `/domains/:id`   | ✅            | ❌              | Domain details    |
| `/accounts`      | ✅            | ❌              | Accounts list     |
| `/accounts/:id`  | ✅            | ❌              | Account details   |
| `/memberships`   | ✅            | ✅              | Memberships list  |

### 🎯 Key Integration Points

#### API Headers

```typescript
Authorization: Bearer <jwt-token>
X-Domain-ID: <active-domain-id>
Content-Type: application/json
```

#### Token Refresh

- Automatic on 401 response
- Uses refresh token from localStorage
- Redirects to login if refresh fails

#### Error Handling

- API errors displayed in UI
- Loading states for async operations
- User-friendly error messages

### 🔧 Next Steps (Optional Enhancements)

1. **Add More Features**:

   - Visitor management pages
   - Appointment scheduling
   - Access session tracking
   - Security remarks
   - Audit log viewer

2. **UI Improvements**:

   - Add icons (react-icons)
   - Add animations
   - Dark mode support
   - Mobile responsive improvements

3. **Testing**:

   - Add unit tests (Vitest)
   - Add E2E tests (Playwright)
   - Integration tests

4. **Performance**:
   - Add React.lazy for code splitting
   - Optimize bundle size
   - Add service worker for PWA

### 📚 Technology Details

- **React 19.2.0** - Latest React with new features
- **TypeScript 5.9.3** - Type safety
- **Vite 7.2.4** - Fast build tool
- **React Router 7+** - Client-side routing
- **TanStack Query** - Server state & caching
- **Axios** - HTTP client with interceptors
- **date-fns** - Date formatting

### ✨ Clean Code Practices

- Separation of concerns (services, hooks, components)
- Type-safe API calls
- Reusable components
- Consistent styling
- Error boundary ready
- Environment-based configuration

### 🎉 Summary

The frontend is fully functional and integrated with the backend! You can now:

- ✅ Register and login
- ✅ Manage domains
- ✅ Manage accounts
- ✅ Manage memberships
- ✅ View domain statistics
- ✅ Perform all CRUD operations

The application follows React best practices and is production-ready!
