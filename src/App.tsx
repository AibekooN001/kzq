import React, { useState } from 'react'
import { Container, Grid, Card, Button, Input, Dropdown, Tabs, Modal, Loader } from './components'

function App() {
  const [darkMode, setDarkMode] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedDropdown, setSelectedDropdown] = useState('')
  
  React.useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  const dropdownOptions = [
    { value: 'option1', label: 'Option 1' },
    { value: 'option2', label: 'Option 2' },
    { value: 'option3', label: 'Option 3' },
  ]

  const tabs = [
    {
      id: 'tab1',
      label: 'Components',
      content: (
        <div className="space-y-6">
          <h3 className="text-lg font-semibold text-secondary-900 dark:text-white">Component Showcase</h3>
          <Grid cols={2} gap="lg">
            <Card variant="elevated">
              <h4 className="text-md font-medium mb-3">Buttons</h4>
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <Button variant="primary">Primary</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm">Small</Button>
                  <Button size="md">Medium</Button>
                  <Button size="lg">Large</Button>
                </div>
              </div>
            </Card>
            
            <Card variant="elevated">
              <h4 className="text-md font-medium mb-3">Inputs</h4>
              <div className="space-y-3">
                <Input placeholder="Enter text..." />
                <Input label="With label" placeholder="Enter text..." />
                <Input 
                  label="With error" 
                  placeholder="Enter text..." 
                  error="This field is required"
                />
              </div>
            </Card>
            
            <Card variant="elevated">
              <h4 className="text-md font-medium mb-3">Loaders</h4>
              <div className="space-y-3">
                <div className="flex items-center space-x-4">
                  <Loader size="sm" />
                  <Loader size="md" />
                  <Loader size="lg" />
                </div>
                <div className="flex items-center space-x-4">
                  <Loader variant="dots" />
                  <Loader variant="pulse" />
                </div>
              </div>
            </Card>
            
            <Card variant="elevated">
              <h4 className="text-md font-medium mb-3">Dropdown</h4>
              <Dropdown
                options={dropdownOptions}
                value={selectedDropdown}
                onSelect={setSelectedDropdown}
                placeholder="Select an option"
              />
            </Card>
          </Grid>
        </div>
      ),
    },
    {
      id: 'tab2',
      label: 'Layout',
      content: (
        <div className="space-y-6">
          <h3 className="text-lg font-semibold text-secondary-900 dark:text-white">Layout Components</h3>
          <Grid cols={3} gap="md">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} variant="outlined" padding="md">
                <div className="h-20 flex items-center justify-center bg-secondary-100 dark:bg-secondary-800 rounded">
                  <span className="text-secondary-600 dark:text-secondary-400">Card {i}</span>
                </div>
              </Card>
            ))}
          </Grid>
        </div>
      ),
    },
    {
      id: 'tab3',
      label: 'Interactive',
      content: (
        <div className="space-y-6">
          <h3 className="text-lg font-semibold text-secondary-900 dark:text-white">Interactive Elements</h3>
          <Card variant="elevated" padding="lg">
            <div className="space-y-4">
              <p className="text-secondary-600 dark:text-secondary-400">
                This is a demonstration of the design system's interactive components.
              </p>
              <div className="flex space-x-3">
                <Button onClick={() => setIsModalOpen(true)}>
                  Open Modal
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setDarkMode(!darkMode)}
                >
                  Toggle {darkMode ? 'Light' : 'Dark'} Mode
                </Button>
              </div>
            </div>
          </Card>
        </div>
      ),
    },
  ]

  return (
    <div className={`min-h-screen bg-background text-foreground ${darkMode ? 'dark' : ''}`}>
      {/* Header */}
      <header className="bg-white border-b border-secondary-200 dark:bg-secondary-900 dark:border-secondary-700">
        <Container>
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-bold text-primary-600 dark:text-primary-400">
                Design System
              </h1>
              <span className="text-sm text-secondary-500 dark:text-secondary-400">
                Modrinth Blue Theme
              </span>
            </div>
            <div className="flex items-center space-x-3">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setDarkMode(!darkMode)}
              >
                {darkMode ? '☀️' : '🌙'}
              </Button>
            </div>
          </div>
        </Container>
      </header>

      {/* Main Content */}
      <main className="py-8">
        <Container>
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-secondary-900 dark:text-white mb-2">
              Welcome to the Design System
            </h2>
            <p className="text-lg text-secondary-600 dark:text-secondary-400">
              A modern, blue-themed component library inspired by Modrinth
            </p>
          </div>

          <Tabs tabs={tabs} defaultTab="tab1" />
        </Container>
      </main>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Example Modal"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-secondary-600 dark:text-secondary-400">
            This is an example modal showcasing the Modal component from our design system.
          </p>
          <div className="flex justify-end space-x-3">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setIsModalOpen(false)}>
              Confirm
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default App