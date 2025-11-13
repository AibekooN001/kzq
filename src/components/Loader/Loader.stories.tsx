import type { Meta, StoryObj } from '@storybook/react'
import { Loader } from './Loader'

const meta: Meta<typeof Loader> = {
  title: 'Components/Loader',
  component: Loader,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl'],
    },
    variant: {
      control: 'select',
      options: ['spinner', 'dots', 'pulse'],
    },
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'accent', 'white'],
    },
  },
}

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {},
}

export const Spinner: Story = {
  args: {
    variant: 'spinner',
  },
}

export const Dots: Story = {
  args: {
    variant: 'dots',
  },
}

export const Pulse: Story = {
  args: {
    variant: 'pulse',
  },
}

export const Sizes: Story = {
  render: () => (
    <div className="space-y-4">
      <div className="flex items-center space-x-4">
        <Loader size="sm" />
        <Loader size="md" />
        <Loader size="lg" />
        <Loader size="xl" />
      </div>
    </div>
  ),
}

export const Colors: Story = {
  render: () => (
    <div className="space-y-4">
      <div className="flex items-center space-x-4">
        <Loader color="primary" />
        <Loader color="secondary" />
        <Loader color="accent" />
        <div className="p-2 bg-secondary-900 rounded">
          <Loader color="white" />
        </div>
      </div>
    </div>
  ),
}

export const AllVariants: Story = {
  render: () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-medium mb-3">Spinner</h3>
        <div className="flex items-center space-x-4">
          <Loader variant="spinner" size="sm" />
          <Loader variant="spinner" size="md" />
          <Loader variant="spinner" size="lg" />
          <Loader variant="spinner" size="xl" />
        </div>
      </div>
      
      <div>
        <h3 className="text-sm font-medium mb-3">Dots</h3>
        <div className="flex items-center space-x-4">
          <Loader variant="dots" size="sm" />
          <Loader variant="dots" size="md" />
          <Loader variant="dots" size="lg" />
          <Loader variant="dots" size="xl" />
        </div>
      </div>
      
      <div>
        <h3 className="text-sm font-medium mb-3">Pulse</h3>
        <div className="flex items-center space-x-4">
          <Loader variant="pulse" size="sm" />
          <Loader variant="pulse" size="md" />
          <Loader variant="pulse" size="lg" />
          <Loader variant="pulse" size="xl" />
        </div>
      </div>
    </div>
  ),
}