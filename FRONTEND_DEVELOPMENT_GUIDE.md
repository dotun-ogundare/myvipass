# ViPass Frontend - Development Guidelines & Next Steps

## 🎨 Design System Reference

### Color Usage Guide

```typescript
// Primary Actions (buttons, links, active states)
background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'

// Status Colors
success: #10B981  // Active, approved, success
error: #EF4444    // Rejected, error, critical
warning: #F59E0B  // Suspended, pending, warning
info: #3B82F6     // Information, neutral states

// Text Hierarchy
primary: #111827    // Headlines, important text
secondary: #6B7280  // Supporting text, labels
disabled: #9CA3AF   // Disabled states
```

### Spacing System (8px base unit)

```typescript
sx={{
  p: 1,    // 8px padding
  p: 2,    // 16px padding
  p: 3,    // 24px padding
  p: 4,    // 32px padding
  gap: 2,  // 16px gap
  mb: 3,   // 24px margin-bottom
}}
```

### Typography Scale

```typescript
variant = 'h3' // Page titles (1.5rem, 600 weight)
variant = 'h4' // Section headers (1.25rem, 600 weight)
variant = 'h6' // Card titles (1rem, 600 weight)
variant = 'body1' // Main content (1rem)
variant = 'body2' // Secondary content (0.875rem)
variant = 'caption' // Small labels (0.75rem)
```

---

## 📝 Component Patterns to Follow

### 1. Page Structure

```tsx
import { Box, Container, Typography, Button } from '@mui/material'
import { Layout } from '../components/Layout'
import { PageLoader } from '../components/Loaders'
import { ErrorMessage } from '../components/ErrorBoundary'
import { EmptyState } from '../components/EmptyState'

export function YourPage() {
  const { data, isLoading, error } = useYourQuery()

  if (isLoading)
    return (
      <Layout>
        <PageLoader />
      </Layout>
    )

  return (
    <Layout>
      <Box
        sx={{ bgcolor: 'background.default', minHeight: 'calc(100vh - 64px)' }}
      >
        <Container maxWidth="xl" sx={{ py: 4 }}>
          {/* Header */}
          <Stack direction="row" justifyContent="space-between" sx={{ mb: 4 }}>
            <Box>
              <Typography variant="h4" fontWeight={700}>
                Page Title
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Description
              </Typography>
            </Box>
            <Button variant="contained">Action</Button>
          </Stack>

          {/* Error State */}
          {error && <ErrorMessage message="Error text" onRetry={refetch} />}

          {/* Content */}
          {data ? <YourContent /> : <EmptyState />}
        </Container>
      </Box>
    </Layout>
  )
}
```

### 2. Form with Validation

```tsx
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
})

type FormData = z.infer<typeof schema>

export function YourForm() {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
  })

  const onSubmit = async (data: FormData) => {
    // Handle submission
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Controller
        name="name"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            label="Name"
            error={!!errors.name}
            helperText={errors.name?.message}
            fullWidth
          />
        )}
      />
      <Button type="submit">Submit</Button>
    </form>
  )
}
```

### 3. Data Table

```tsx
<TableContainer component={Paper} elevation={0}>
  <Table>
    <TableHead>
      <TableRow>
        <TableCell sx={{ fontWeight: 600 }}>Column 1</TableCell>
        <TableCell sx={{ fontWeight: 600 }}>Column 2</TableCell>
      </TableRow>
    </TableHead>
    <TableBody>
      {data.map((item) => (
        <TableRow
          key={item.id}
          hover
          sx={{ cursor: 'pointer' }}
          onClick={() => handleClick(item.id)}
        >
          <TableCell>{item.name}</TableCell>
          <TableCell>{item.value}</TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
</TableContainer>
```

### 4. Status Chip

```tsx
<Chip
  label={status}
  color={getStatusColor(status)} // 'success' | 'warning' | 'error' | 'default'
  size="small"
  sx={{ fontWeight: 500 }}
/>
```

---

## 🚀 Next Pages to Redesign

### Priority 1: Critical User Flow

1. **SelectDomainPage** - Card-based selection (high priority)
2. **HomePage** - Dashboard with welcome + stats
3. **Layout/Navbar** - Professional navigation

### Priority 2: Admin Features

4. **AccountsPage** - User management table
5. **MembershipsPage** - Membership management
6. **CreateDomainPage** - Step-based form

### Priority 3: Detail Views

7. **DomainDetailPage** - Tabs for stats/settings
8. **AccountDetailPage** - Profile view

---

## 📋 Checklist for Each New Page

- [ ] Import MUI components, not HTML elements
- [ ] Use Layout wrapper
- [ ] Add PageLoader for loading state
- [ ] Add ErrorMessage for errors
- [ ] Add EmptyState for no data
- [ ] Use consistent spacing (py: 4, mb: 3, gap: 2)
- [ ] Use Typography variants (not raw text)
- [ ] Add icons to buttons/cards
- [ ] Include hover states on interactive elements
- [ ] Make mobile-responsive
- [ ] Add proper TypeScript types
- [ ] Test with real data
- [ ] Test empty/error states

---

## 🎯 Component Library Available

### Layout Components

- `Layout` - Main app wrapper with navbar
- `ProtectedRoute` - Auth guard for routes

### Feedback Components

- `PageLoader` - Full page skeleton
- `TableLoader` - Table-specific skeleton
- `CardLoader` - Card content skeleton
- `ErrorBoundary` - Error catcher
- `ErrorMessage` - Inline error display
- `EmptyState` - No data placeholder

### Form Components (MUI)

- `TextField` - Text input
- `Button` - Actions
- `Chip` - Status badges
- `Select` - Dropdown
- `Checkbox` - Boolean input
- `DatePicker` - Date selection (install @mui/x-date-pickers if needed)

### Data Display (MUI)

- `Table` - Data tables
- `Card` - Content containers
- `Paper` - Surfaces
- `Stack` - Flex layouts
- `Grid` - Responsive layouts
- `Pagination` - Page navigation

---

## 🔧 Common Customizations

### Gradient Button

```tsx
<Button
  variant="contained"
  sx={{
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    '&:hover': {
      background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)',
    },
  }}
>
  Click Me
</Button>
```

### Card with Border

```tsx
<Card
  elevation={0}
  sx={{
    borderRadius: 2,
    border: '1px solid',
    borderColor: 'divider',
  }}
>
  <CardContent>Content</CardContent>
</Card>
```

### Icon with Background

```tsx
<Box
  sx={{
    p: 1.5,
    borderRadius: 2,
    bgcolor: 'primary.main',
    color: 'white',
    display: 'flex',
  }}
>
  <Business />
</Box>
```

---

## 🐛 Common Issues & Solutions

### Issue: Grid not working

**Solution**: Use Box/Stack instead, or import correct Grid version

### Issue: TypeScript type errors

**Solution**: Use `type` imports for types when verbatimModuleSyntax is enabled

```tsx
import type { ReactNode } from 'react'
```

### Issue: Layout shifts

**Solution**: Always show skeleton loaders during loading

### Issue: Forms not validating

**Solution**: Ensure `mode: 'onTouched'` in useForm config

---

## 📱 Mobile Responsiveness Checklist

- [ ] Use responsive breakpoints: xs, sm, md, lg
- [ ] Stack columns on mobile
- [ ] Large touch targets (min 44px)
- [ ] Readable font sizes (min 14px body text)
- [ ] No horizontal scroll
- [ ] Test on 375px, 768px, 1024px widths
- [ ] Adequate padding on small screens

---

## 🎓 Best Practices

### DO ✅

- Use MUI components consistently
- Follow established spacing system
- Add loading states to all async operations
- Provide meaningful error messages
- Use icons to enhance clarity
- Test empty states
- Keep forms simple and validated
- Make interactions responsive

### DON'T ❌

- Mix custom CSS with MUI (use sx prop)
- Use inline styles (use sx prop)
- Forget mobile users
- Leave generic error messages
- Skip loading states
- Overcomplicate layouts
- Use too many colors

---

## 🔗 Useful Resources

- [MUI Documentation](https://mui.com/material-ui/getting-started/)
- [React Hook Form](https://react-hook-form.com/)
- [Zod Validation](https://zod.dev/)
- [TanStack Query](https://tanstack.com/query/latest)

---

## 📊 Performance Tips

1. **Lazy load routes** - Use React.lazy() for code splitting
2. **Memoize expensive computations** - Use useMemo
3. **Debounce search inputs** - Prevent excessive API calls
4. **Virtual scrolling** - For long lists (use react-window)
5. **Image optimization** - Use WebP, lazy loading
6. **Bundle analysis** - Run `npm run build --analyze`

---

## 🎉 Success Criteria

A page is ready when:

- ✅ Looks professional and polished
- ✅ Works on mobile and desktop
- ✅ Has loading/error/empty states
- ✅ Forms are validated
- ✅ No console errors
- ✅ TypeScript compiles without errors
- ✅ Follows established patterns
- ✅ Provides instant feedback

---

**Remember**: The goal is "remarkably good," not just "works fine." Every component should feel intentional and polished.

**Dev Server**: http://localhost:5173
**Theme File**: `frontend/src/theme/theme.ts`
**Component Lib**: `frontend/src/components/`
