# Design System - Modrinth Blue Theme

A modern, blue-themed design system inspired by Modrinth, built with React, TypeScript, and Tailwind CSS.

## Features

- 🎨 **Modern Blue Theme**: Inspired by Modrinth's design language with a primary blue color palette
- 🌙 **Dark Mode Support**: Built-in light and dark theme variants
- 📱 **Responsive Design**: Mobile-first approach with responsive grid system
- ♿ **Accessible**: WCAG compliant with proper focus states and keyboard navigation
- 🎯 **TypeScript**: Full type safety with comprehensive TypeScript definitions
- 📚 **Storybook Documentation**: Interactive component documentation and examples
- 🧩 **Component Library**: Comprehensive set of reusable UI components

## Components

### Base Components
- **Button**: Multiple variants (primary, secondary, outline, ghost, accent, success, warning, error)
- **Input**: Form inputs with labels, error states, and icons
- **Dropdown**: Select dropdowns with search and multi-select support
- **Card**: Flexible card component with multiple variants
- **Tabs**: Tab navigation with different styles (default, pills, underline)
- **Modal**: Modal dialogs with multiple sizes and configurations
- **Loader**: Loading indicators (spinner, dots, pulse variants)

### Layout Components
- **Grid**: Responsive grid system
- **Container**: Responsive container with max-width constraints
- **Flex**: Flexbox utilities

### Navigation Components
- **Sidebar**: Collapsible sidebar navigation
- **TopBar**: Application header with search and user menu

## Design Tokens

The design system uses centrally defined design tokens for:

- **Colors**: Primary blue palette with semantic colors (success, warning, error)
- **Typography**: Inter font family with consistent scale
- **Spacing**: Consistent spacing scale
- **Shadows**: Soft elevation shadows
- **Animations**: Smooth transitions and micro-interactions

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
# Start the development server
npm run dev

# Start Storybook
npm run storybook
```

### Build

```bash
# Build the application
npm run build

# Build Storybook
npm run build-storybook
```

## Usage

```tsx
import { Button, Card, Input } from '@/components'

function App() {
  return (
    <div className="p-6">
      <Card variant="elevated" padding="lg">
        <h2 className="text-xl font-semibold mb-4">Welcome</h2>
        <Input label="Email" placeholder="Enter your email" />
        <Button variant="primary" className="mt-4">
          Submit
        </Button>
      </Card>
    </div>
  )
}
```

## Theme Customization

The design system supports light and dark themes. Use the `dark` class on the root element to enable dark mode:

```tsx
// Enable dark mode
document.documentElement.classList.add('dark')

// Disable dark mode
document.documentElement.classList.remove('dark')
```

## Color Palette

### Primary Colors
- Primary Blue: `#3b82f6` (500)
- Primary Dark: `#1d4ed8` (700)
- Primary Light: `#93c5fd` (300)

### Semantic Colors
- Success: Green variants
- Warning: Amber variants  
- Error: Red variants
- Accent: Purple variants

## Typography

- **Font Family**: Inter (sans-serif), JetBrains Mono (monospace)
- **Scale**: 12px to 60px with consistent line heights
- **Weights**: 300 (light) to 800 (extrabold)

## Accessibility

All components follow WCAG 2.1 guidelines:

- Proper color contrast ratios (4.5:1 minimum)
- Keyboard navigation support
- Focus indicators
- Screen reader friendly
- Semantic HTML structure

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing

1. Follow the existing code style and patterns
2. Add TypeScript types for new components
3. Include Storybook stories for new components
4. Test accessibility features
5. Ensure responsive design works across breakpoints

## License

MIT License - see LICENSE file for details.