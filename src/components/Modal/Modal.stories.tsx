import type { Meta, StoryObj } from '@storybook/react'
import React from 'react'
import { Modal } from './Modal'
import { Button } from '../Button/Button'

const meta: Meta<typeof Modal> = {
  title: 'Components/Modal',
  component: Modal,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl', 'full'],
    },
  },
}

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => {
    const [isOpen, setIsOpen] = React.useState(false)
    
    return (
      <>
        <Button onClick={() => setIsOpen(true)}>Open Modal</Button>
        <Modal
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          title="Example Modal"
        >
          <div className="space-y-4">
            <p className="text-secondary-600 dark:text-secondary-400">
              This is a basic modal dialog. You can add any content here.
            </p>
            <div className="flex justify-end space-x-3">
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button onClick={() => setIsOpen(false)}>
                Confirm
              </Button>
            </div>
          </div>
        </Modal>
      </>
    )
  },
}

export const WithoutTitle: Story = {
  render: () => {
    const [isOpen, setIsOpen] = React.useState(false)
    
    return (
      <>
        <Button onClick={() => setIsOpen(true)}>Open Simple Modal</Button>
        <Modal
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          showCloseButton={false}
        >
          <div className="space-y-4">
            <p className="text-secondary-600 dark:text-secondary-400">
              This modal has no title or close button in the header.
            </p>
            <Button onClick={() => setIsOpen(false)}>Close</Button>
          </div>
        </Modal>
      </>
    )
  },
}

export const Small: Story = {
  render: () => {
    const [isOpen, setIsOpen] = React.useState(false)
    
    return (
      <>
        <Button onClick={() => setIsOpen(true)}>Open Small Modal</Button>
        <Modal
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          title="Small Modal"
          size="sm"
        >
          <p className="text-secondary-600 dark:text-secondary-400">
            This is a small modal with minimal content.
          </p>
        </Modal>
      </>
    )
  },
}

export const Large: Story = {
  render: () => {
    const [isOpen, setIsOpen] = React.useState(false)
    
    return (
      <>
        <Button onClick={() => setIsOpen(true)}>Open Large Modal</Button>
        <Modal
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          title="Large Modal"
          size="lg"
        >
          <div className="space-y-6">
            <p className="text-secondary-600 dark:text-secondary-400">
              This is a large modal that can accommodate more content.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-secondary-50 dark:bg-secondary-800 rounded-lg">
                <h4 className="font-medium mb-2">Section 1</h4>
                <p className="text-sm text-secondary-600 dark:text-secondary-400">
                  Content for the first section.
                </p>
              </div>
              <div className="p-4 bg-secondary-50 dark:bg-secondary-800 rounded-lg">
                <h4 className="font-medium mb-2">Section 2</h4>
                <p className="text-sm text-secondary-600 dark:text-secondary-400">
                  Content for the second section.
                </p>
              </div>
            </div>
            <div className="flex justify-end space-x-3">
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button onClick={() => setIsOpen(false)}>
                Save Changes
              </Button>
            </div>
          </div>
        </Modal>
      </>
    )
  },
}

export const NoCloseOnOverlay: Story = {
  render: () => {
    const [isOpen, setIsOpen] = React.useState(false)
    
    return (
      <>
        <Button onClick={() => setIsOpen(true)}>Open Persistent Modal</Button>
        <Modal
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          title="Persistent Modal"
          closeOnOverlayClick={false}
        >
          <div className="space-y-4">
            <p className="text-secondary-600 dark:text-secondary-400">
              This modal cannot be closed by clicking the overlay. You must use the close button or the action buttons.
            </p>
            <div className="flex justify-end space-x-3">
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                Close
              </Button>
              <Button onClick={() => setIsOpen(false)}>
                Confirm
              </Button>
            </div>
          </div>
        </Modal>
      </>
    )
  },
}