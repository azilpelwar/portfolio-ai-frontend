# CapitalPulse Design System Guide

A comprehensive guide to using the CapitalPulse design system components and styling patterns.

---

## 🎨 Color Palette

### Primary Colors (Blue)
Main brand color for actions, links, and active states.

```javascript
primary-50:  #E6F7FF  // Hover backgrounds
primary-100: #BAE7FF  // Light accents
primary-500: #007AFF  // Main brand color ⭐
primary-600: #096DD9  // Hover states
primary-900: #002766  // Dark accents
```

**Usage**:
- Primary buttons: `bg-primary-500 hover:bg-primary-600`
- Active navigation: `bg-primary-50 text-primary-600`
- Links: `text-primary-600 hover:text-primary-700`
- Icons: `text-primary-500`

### Accent Colors (Teal)
For success states, growth indicators, and positive trends.

```javascript
accent-50:  #E0F7FA  // Light backgrounds
accent-500: #00BFA5  // Main accent ⭐
accent-600: #00ACC1  // Hover states
```

**Usage**:
- Success badges: `bg-accent-50 text-accent-600`
- Positive trends: `text-accent-500`
- Secondary buttons: `bg-accent-500 hover:bg-accent-600`
- Growth indicators: Icon with `text-accent-600`

### Neutral Colors (Gray)
For text, borders, backgrounds, and UI structure.

```javascript
neutral-50:  #F8FAFB  // Page background ⭐
neutral-100: #F1F3F5  // Secondary background
neutral-200: #E9ECEF  // Borders, dividers ⭐
neutral-300: #DEE2E6  // Subtle borders
neutral-600: #6C757D  // Secondary text ⭐
neutral-700: #495057  // Body text
neutral-900: #1C1E26  // Headings, primary text ⭐
```

**Usage**:
- Page background: `bg-neutral-50`
- Card borders: `border-neutral-200`
- Headings: `text-neutral-900`
- Body text: `text-neutral-700`
- Secondary text: `text-neutral-600`
- Hover backgrounds: `hover:bg-neutral-50`

### Semantic Colors

```javascript
Success: #00BFA5 (accent-500)
Warning: #FFB020
Error:   #FF3B30
Info:    #007AFF (primary-500)
```

---

## 🧩 Component Library

### Button Component

Import: `import { Button } from '../Common/Button';`

#### Variants

```jsx
// Primary (default) - Main actions
<Button variant="primary">
  Save Changes
</Button>

// Secondary - Secondary actions
<Button variant="secondary">
  Cancel
</Button>

// Ghost - Tertiary actions
<Button variant="ghost">
  Learn More
</Button>

// Danger - Destructive actions
<Button variant="danger">
  Delete
</Button>

// Accent - Alternative primary
<Button variant="accent">
  Sync Now
</Button>
```

#### Sizes

```jsx
<Button size="sm">Small</Button>    // px-3 py-1.5
<Button size="md">Medium</Button>   // px-6 py-3 (default)
<Button size="lg">Large</Button>    // px-8 py-4
```

#### With Icons

```jsx
import { Plus, RefreshCw } from 'lucide-react';

<Button icon={<Plus size={16} />}>
  Add Holding
</Button>

<Button variant="secondary" icon={<RefreshCw size={16} />}>
  Refresh
</Button>
```

#### Loading State

```jsx
<Button loading={isLoading}>
  {isLoading ? 'Saving...' : 'Save'}
</Button>
```

---

### Card Component

Import: `import { Card, StatsCard } from '../Common/Card';`

#### Basic Card

```jsx
<Card>
  <h3>Card Title</h3>
  <p>Card content goes here</p>
</Card>
```

#### Card with Hover Effect

```jsx
<Card hover>
  <h3>Hoverable Card</h3>
  <p>Elevates on hover</p>
</Card>
```

#### Interactive Card

```jsx
<Card interactive onClick={handleClick}>
  <h3>Clickable Card</h3>
  <p>Click me!</p>
</Card>
```

#### Stats Card

```jsx
import { DollarSign, Users, TrendingUp } from 'lucide-react';

<StatsCard
  title="Total Portfolio"
  value="$125,430.50"
  change="+2.5%"
  icon={<DollarSign className="w-5 h-5" />}
  trend="up"
/>

<StatsCard
  title="Family Members"
  value="4"
  change="2 active accounts"
  icon={<Users className="w-5 h-5" />}
/>

<StatsCard
  title="Today's Change"
  value="-$240.00"
  change="-0.19%"
  icon={<TrendingUp className="w-5 h-5" />}
  trend="down"
/>
```

---

### Loading Components

Import: `import { LoadingSpinner, PageLoader } from '../Common/LoadingSpinner';`

#### Inline Spinner

```jsx
<LoadingSpinner size="sm" />   // Small (w-4 h-4)
<LoadingSpinner size="md" />   // Medium (w-6 h-6)
<LoadingSpinner size="lg" />   // Large (w-8 h-8)
<LoadingSpinner size="xl" />   // Extra large (w-12 h-12)
```

#### Full Page Loader

```jsx
{isLoading && <PageLoader message="Loading portfolio..." />}
```

---

### Badge Component

Import: `import { Badge } from '../Common/Badge';`

```jsx
<Badge variant="success">Connected</Badge>
<Badge variant="warning">Pending</Badge>
<Badge variant="error">Failed</Badge>
<Badge variant="info">Syncing</Badge>
<Badge variant="neutral">Inactive</Badge>
```

---

### Form Components

Import: `import { Input, Select, Toggle } from '../Common/Input';`

#### Text Input

```jsx
<Input
  label="Email Address"
  type="email"
  placeholder="you@example.com"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  error={emailError}
/>
```

#### Select Dropdown

```jsx
<Select
  label="Currency"
  options={[
    { value: 'USD', label: 'US Dollar' },
    { value: 'CAD', label: 'Canadian Dollar' },
    { value: 'INR', label: 'Indian Rupee' }
  ]}
  value={currency}
  onChange={(e) => setCurrency(e.target.value)}
/>
```

#### Toggle Switch

```jsx
<Toggle
  label="Auto-sync enabled"
  enabled={autoSync}
  onChange={setAutoSync}
/>
```

---

## 📐 Layout Patterns

### Page Structure

```jsx
<div className="min-h-screen bg-neutral-50">
  {/* Header */}
  <div className="bg-white shadow-sm border-b border-neutral-200">
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">Page Title</h1>
          <p className="mt-1 text-sm text-neutral-600 font-medium">
            Page description
          </p>
        </div>
        <Button>Action</Button>
      </div>
    </div>
  </div>

  {/* Main Content */}
  <div className="max-w-7xl mx-auto px-6 py-8">
    {/* Content here */}
  </div>
</div>
```

### Grid Layouts

```jsx
// 3-column grid (responsive)
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  <Card>Column 1</Card>
  <Card>Column 2</Card>
  <Card>Column 3</Card>
</div>

// 2-column grid
<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
  <Card>Left column</Card>
  <Card>Right column</Card>
</div>
```

### Spacing

```javascript
// Use these consistent spacing values
gap-2   // 0.5rem (8px)  - tight spacing
gap-3   // 0.75rem (12px) - compact spacing
gap-4   // 1rem (16px)    - default spacing
gap-6   // 1.5rem (24px)  - comfortable spacing
gap-8   // 2rem (32px)    - spacious

// Padding
p-4     // 1rem - tight padding
p-6     // 1.5rem - default card padding
p-8     // 2rem - generous padding

// Page margins
px-6    // 1.5rem horizontal
py-8    // 2rem vertical
```

---

## 🎬 Animations & Transitions

### Utility Classes

```jsx
// Fade in on mount
<div className="animate-fade-in">
  Content
</div>

// Hover lift
<div className="hover-lift">
  Lifts on hover
</div>

// Click scale
<button className="click-scale">
  Scales on click
</button>

// Gradient text
<h1 className="gradient-text">
  Gradient Title
</h1>

// Shimmer loading
<div className="h-4 w-32 shimmer rounded">
  Loading skeleton
</div>
```

### Transition Durations

```javascript
duration-150  // Quick feedback (clicks)
duration-200  // Default transitions
duration-300  // Smooth transitions (hover)
```

### Common Animation Patterns

```jsx
// Hover shadow elevation
className="shadow-sm hover:shadow-lg transition-all duration-300"

// Scale on hover
className="transform hover:scale-[1.02] transition-transform duration-200"

// Color transition
className="transition-colors duration-200"

// All properties
className="transition-all duration-200"
```

---

## 🎯 Common Patterns

### Navigation Item

```jsx
<button
  className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 flex items-center gap-2 ${
    isActive
      ? 'bg-primary-50 text-primary-600'
      : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
  }`}
>
  <Icon size={18} />
  <span>Label</span>
</button>
```

### Error Message

```jsx
{error && (
  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
    <p className="text-red-800 font-medium">{error}</p>
  </div>
)}
```

### Empty State

```jsx
<div className="text-center py-12">
  <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
    <Icon className="w-8 h-8 text-neutral-400" />
  </div>
  <h3 className="text-lg font-semibold text-neutral-900 mb-2">
    No items found
  </h3>
  <p className="text-neutral-600 mb-4">
    Get started by adding your first item.
  </p>
  <Button>Add Item</Button>
</div>
```

### Loading State

```jsx
{isLoading ? (
  <div className="flex items-center justify-center py-12">
    <LoadingSpinner size="lg" />
  </div>
) : (
  <Content />
)}
```

### Stat Grid

```jsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  <StatsCard
    title="Metric 1"
    value="$1,234"
    change="+5.2%"
    icon={<Icon />}
    trend="up"
  />
  <StatsCard
    title="Metric 2"
    value="42"
    change="-2.1%"
    icon={<Icon />}
    trend="down"
  />
  <StatsCard
    title="Metric 3"
    value="89%"
    change="No change"
    icon={<Icon />}
  />
</div>
```

---

## 🎨 Typography

### Headings

```jsx
<h1 className="text-3xl font-bold text-neutral-900">Page Title</h1>
<h2 className="text-2xl font-semibold text-neutral-900">Section Title</h2>
<h3 className="text-xl font-semibold text-neutral-900">Card Title</h3>
<h4 className="text-lg font-medium text-neutral-900">Sub-heading</h4>
```

### Body Text

```jsx
// Primary
<p className="text-base text-neutral-900">Primary text</p>

// Secondary
<p className="text-sm text-neutral-600 font-medium">Secondary text</p>

// Tertiary/Helper
<p className="text-xs text-neutral-500">Helper text</p>
```

### Text Colors

```jsx
text-neutral-900  // Headings, primary text
text-neutral-700  // Body text
text-neutral-600  // Secondary text
text-neutral-500  // Disabled/placeholder text
text-primary-600  // Links, active states
text-accent-500   // Success/positive
text-red-500      // Errors/negative
```

---

## 📱 Responsive Design

### Breakpoints

```javascript
sm:   640px   // Mobile large
md:   768px   // Tablet
lg:   1024px  // Desktop
xl:   1280px  // Large desktop
2xl:  1536px  // Extra large
```

### Common Responsive Patterns

```jsx
// Responsive grid
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

// Hide on mobile
<div className="hidden md:block">Desktop only</div>

// Show on mobile only
<div className="md:hidden">Mobile only</div>

// Responsive padding
<div className="px-4 md:px-6 lg:px-8">

// Responsive text
<h1 className="text-2xl md:text-3xl lg:text-4xl">
```

---

## ✅ Best Practices

1. **Always use design tokens**: Use `primary-500` instead of custom hex colors
2. **Consistent spacing**: Use `gap-4`, `gap-6`, `p-6` for consistency
3. **Hover states**: Add hover effects to interactive elements
4. **Loading states**: Always show loading spinners for async operations
5. **Error handling**: Display errors in red-50 backgrounds with red-800 text
6. **Accessibility**: Ensure focus states are visible (built-in with design system)
7. **Mobile-first**: Design for mobile, enhance for desktop
8. **Animations**: Keep animations subtle and purposeful
9. **Icons**: Use lucide-react for consistent icon style
10. **Typography**: Use font-medium for labels, font-semibold for headings

---

## 🚀 Quick Start Checklist

When creating a new page:
- [ ] Use `min-h-screen bg-neutral-50` for page wrapper
- [ ] Add white header with shadow and border
- [ ] Use `max-w-7xl mx-auto px-6 py-8` for content container
- [ ] Import shared components from `Common/`
- [ ] Add loading states with `LoadingSpinner`
- [ ] Add error states with red background
- [ ] Use consistent button variants
- [ ] Add hover effects to interactive elements
- [ ] Test on mobile viewport

---

**Remember**: This design system is built for consistency and maintainability. When in doubt, reference existing components and patterns in the codebase!

