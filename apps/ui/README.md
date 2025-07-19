# @imagine-creator/ui

Shared UI component library for ImagineCreator applications.

## Components

### Button

A flexible button component with multiple variants and sizes.

```tsx
import { Button } from '@imagine-creator/ui';

<Button variant="primary" size="md">
  Click me
</Button>;
```

### Card

A versatile card component for displaying content.

```tsx
import { Card, CardHeader, CardTitle, CardContent } from '@imagine-creator/ui';

<Card>
  <CardHeader>
    <CardTitle>Card Title</CardTitle>
  </CardHeader>
  <CardContent>Card content goes here</CardContent>
</Card>;
```

### Input

A styled input component with consistent styling.

```tsx
import { Input } from '@imagine-creator/ui';

<Input placeholder="Enter text..." />;
```

### Loading

A loading indicator component with different variants.

```tsx
import { Loading } from '@imagine-creator/ui';

<Loading variant="spinner" size="md" />;
```

## Development

### Running Storybook

```bash
nx storybook ui
```

### Running Tests

```bash
nx test ui
```

### Building

```bash
nx build ui
```

## Usage in Applications

Install the library:

```bash
npm install @imagine-creator/ui
```

Import components:

```tsx
import { Button, Card, Input } from '@imagine-creator/ui';
```

Make sure to include the CSS file in your application:

```tsx
import '@imagine-creator/ui/styles.css';
```
