import type { Meta, StoryObj } from '@storybook/react'
import React from 'react'
import { Dropdown } from './Dropdown'

const meta: Meta<typeof Dropdown> = {
  title: 'Components/Dropdown',
  component: Dropdown,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof meta>

const options = [
  { value: 'option1', label: 'Option 1' },
  { value: 'option2', label: 'Option 2' },
  { value: 'option3', label: 'Option 3' },
  { value: 'option4', label: 'Option 4' },
  { value: 'option5', label: 'Option 5' },
]

export const Default: Story = {
  args: {
    options,
    placeholder: 'Select an option',
  },
}

export const WithLabel: Story = {
  args: {
    options,
    label: 'Choose an option',
    placeholder: 'Select an option',
  },
}

export const WithValue: Story = {
  args: {
    options,
    value: 'option2',
    placeholder: 'Select an option',
  },
}

export const WithError: Story = {
  args: {
    options,
    label: 'Country',
    placeholder: 'Select your country',
    error: 'Please select a country',
  },
}

export const Disabled: Story = {
  args: {
    options,
    label: 'Disabled Dropdown',
    placeholder: 'This is disabled',
    disabled: true,
  },
}

export const WithDisabledOptions: Story = {
  args: {
    options: [
      { value: 'option1', label: 'Option 1' },
      { value: 'option2', label: 'Option 2 (Disabled)', disabled: true },
      { value: 'option3', label: 'Option 3' },
      { value: 'option4', label: 'Option 4 (Disabled)', disabled: true },
      { value: 'option5', label: 'Option 5' },
    ],
    placeholder: 'Select an option',
  },
}

export const Interactive: Story = {
  render: () => {
    const [selected, setSelected] = React.useState('')
    
    return (
      <div className="space-y-4 w-80">
        <Dropdown
          options={options}
          value={selected}
          onSelect={setSelected}
          label="Interactive Dropdown"
          placeholder="Select an option"
        />
        {selected && (
          <p className="text-sm text-secondary-600 dark:text-secondary-400">
            Selected: <strong>{options.find(opt => opt.value === selected)?.label}</strong>
          </p>
        )}
      </div>
    )
  },
}