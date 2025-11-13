import type { Meta, StoryObj } from '@storybook/react'
import { Card } from './Card'

const meta: Meta<typeof Card> = {
  title: 'Components/Card',
  component: Card,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'outlined', 'elevated'],
    },
    padding: {
      control: 'select',
      options: ['none', 'sm', 'md', 'lg', 'xl'],
    },
  },
}

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    children: (
      <div>
        <h3 className="text-lg font-semibold mb-2">Card Title</h3>
        <p className="text-secondary-600 dark:text-secondary-400">
          This is a default card with medium padding and no special styling.
        </p>
      </div>
    ),
  },
}

export const Outlined: Story = {
  args: {
    variant: 'outlined',
    children: (
      <div>
        <h3 className="text-lg font-semibold mb-2">Outlined Card</h3>
        <p className="text-secondary-600 dark:text-secondary-400">
          This card has an outline border.
        </p>
      </div>
    ),
  },
}

export const Elevated: Story = {
  args: {
    variant: 'elevated',
    children: (
      <div>
        <h3 className="text-lg font-semibold mb-2">Elevated Card</h3>
        <p className="text-secondary-600 dark:text-secondary-400">
          This card has a shadow elevation effect.
        </p>
      </div>
    ),
  },
}

export const CustomPadding: Story = {
  render: () => (
    <div className="space-y-4 w-96">
      <Card padding="sm">
        <h4 className="font-medium">Small Padding</h4>
        <p className="text-sm text-secondary-600 dark:text-secondary-400">
          This card has small padding.
        </p>
      </Card>
      <Card padding="md">
        <h4 className="font-medium">Medium Padding</h4>
        <p className="text-sm text-secondary-600 dark:text-secondary-400">
          This card has medium padding (default).
        </p>
      </Card>
      <Card padding="lg">
        <h4 className="font-medium">Large Padding</h4>
        <p className="text-sm text-secondary-600 dark:text-secondary-400">
          This card has large padding.
        </p>
      </Card>
      <Card padding="xl">
        <h4 className="font-medium">Extra Large Padding</h4>
        <p className="text-sm text-secondary-600 dark:text-secondary-400">
          This card has extra large padding.
        </p>
      </Card>
    </div>
  ),
}

export const ComplexContent: Story = {
  args: {
    variant: 'elevated',
    padding: 'lg',
    children: (
      <div className="space-y-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-primary-600 text-xl">🎨</span>
          </div>
          <div>
            <h3 className="text-lg font-semibold">Design System</h3>
            <p className="text-sm text-secondary-500 dark:text-secondary-400">
              Component Library
            </p>
          </div>
        </div>
        <p className="text-secondary-600 dark:text-secondary-400">
          A comprehensive design system with reusable components, consistent styling, 
          and excellent accessibility support. Built with React, TypeScript, and Tailwind CSS.
        </p>
        <div className="flex space-x-2">
          <span className="px-2 py-1 bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400 text-xs rounded-full">
            React
          </span>
          <span className="px-2 py-1 bg-secondary-100 text-secondary-700 dark:bg-secondary-800 dark:text-secondary-300 text-xs rounded-full">
            TypeScript
          </span>
          <span className="px-2 py-1 bg-accent-100 text-accent-700 dark:bg-accent-900/30 dark:text-accent-400 text-xs rounded-full">
            Tailwind
          </span>
        </div>
      </div>
    ),
  },
}