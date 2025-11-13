import type { Meta, StoryObj } from '@storybook/react'
import React from 'react'
import { Tabs } from './Tabs'

const meta: Meta<typeof Tabs> = {
  title: 'Components/Tabs',
  component: Tabs,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'pills', 'underline'],
    },
  },
}

export default meta
type Story = StoryObj<typeof meta>

const sampleTabs = [
  {
    id: 'tab1',
    label: 'Overview',
    content: (
      <div className="p-4">
        <h3 className="text-lg font-semibold mb-2">Overview</h3>
        <p className="text-secondary-600 dark:text-secondary-400">
          This is the overview tab content. It provides a general summary of the information.
        </p>
      </div>
    ),
  },
  {
    id: 'tab2',
    label: 'Details',
    content: (
      <div className="p-4">
        <h3 className="text-lg font-semibold mb-2">Details</h3>
        <p className="text-secondary-600 dark:text-secondary-400">
          This tab contains detailed information about the subject matter.
        </p>
      </div>
    ),
  },
  {
    id: 'tab3',
    label: 'Settings',
    content: (
      <div className="p-4">
        <h3 className="text-lg font-semibold mb-2">Settings</h3>
        <p className="text-secondary-600 dark:text-secondary-400">
          Configuration options and settings are available in this tab.
        </p>
      </div>
    ),
  },
]

export const Default: Story = {
  args: {
    tabs: sampleTabs,
  },
}

export const Pills: Story = {
  args: {
    tabs: sampleTabs,
    variant: 'pills',
  },
}

export const Underline: Story = {
  args: {
    tabs: sampleTabs,
    variant: 'underline',
  },
}

export const WithDefaultTab: Story = {
  args: {
    tabs: sampleTabs,
    defaultTab: 'tab2',
  },
}

export const WithDisabledTab: Story = {
  args: {
    tabs: [
      ...sampleTabs.slice(0, 2),
      {
        id: 'tab3',
        label: 'Disabled',
        content: (
          <div className="p-4">
            <h3 className="text-lg font-semibold mb-2">Disabled Tab</h3>
            <p className="text-secondary-600 dark:text-secondary-400">
              This tab is disabled and cannot be accessed.
            </p>
          </div>
        ),
        disabled: true,
      },
    ],
  },
}

export const Interactive: Story = {
  render: () => {
    const [activeTab, setActiveTab] = React.useState('tab1')
    
    return (
      <div className="w-full max-w-2xl">
        <Tabs
          tabs={sampleTabs}
          defaultTab={activeTab}
          onTabChange={(tabId) => {
            setActiveTab(tabId)
            console.log('Active tab:', tabId)
          }}
        />
        <div className="mt-4 p-4 bg-secondary-50 dark:bg-secondary-800 rounded-lg">
          <p className="text-sm text-secondary-600 dark:text-secondary-400">
            Currently active tab: <strong>{activeTab}</strong>
          </p>
        </div>
      </div>
    )
  },
}