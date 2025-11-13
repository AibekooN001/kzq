import React, { useState } from 'react'
import { cn } from '@/utils/cn'

export interface Tab {
  id: string
  label: string
  content: React.ReactNode
  disabled?: boolean
}

export interface TabsProps {
  tabs: Tab[]
  defaultTab?: string
  onTabChange?: (tabId: string) => void
  className?: string
  variant?: 'default' | 'pills' | 'underline'
}

const Tabs = React.forwardRef<HTMLDivElement, TabsProps>(
  ({ tabs, defaultTab, onTabChange, className, variant = 'default' }, ref) => {
    const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id || '')
    
    const handleTabChange = (tabId: string) => {
      if (tabs.find(tab => tab.id === tabId)?.disabled) return
      
      setActiveTab(tabId)
      onTabChange?.(tabId)
    }
    
    const baseClasses = 'w-full'
    
    const tabListClasses = cn(
      'flex space-x-1',
      variant === 'default' && 'border-b border-secondary-200 dark:border-secondary-700',
      variant === 'pills' && 'bg-secondary-100 dark:bg-secondary-800 p-1 rounded-lg',
      variant === 'underline' && 'border-b-2 border-secondary-200 dark:border-secondary-700'
    )
    
    const getTabClasses = (tab: Tab) => {
      const baseTabClasses = 'px-4 py-2 text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2'
      
      if (tab.disabled) {
        return cn(baseTabClasses, 'cursor-not-allowed opacity-50')
      }
      
      switch (variant) {
        case 'default':
          return cn(
            baseTabClasses,
            'border-b-2 -mb-px',
            activeTab === tab.id
              ? 'border-primary-500 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-secondary-500 hover:text-secondary-700 dark:text-secondary-400 dark:hover:text-secondary-200'
          )
        case 'pills':
          return cn(
            baseTabClasses,
            'rounded-md',
            activeTab === tab.id
              ? 'bg-white text-primary-600 shadow-sm dark:bg-secondary-900 dark:text-primary-400'
              : 'text-secondary-600 hover:text-secondary-900 dark:text-secondary-400 dark:hover:text-secondary-200'
          )
        case 'underline':
          return cn(
            baseTabClasses,
            'border-b-2 -mb-px',
            activeTab === tab.id
              ? 'border-primary-500 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-secondary-500 hover:text-secondary-700 dark:text-secondary-400 dark:hover:text-secondary-200'
          )
        default:
          return baseTabClasses
      }
    }
    
    return (
      <div className={cn(baseClasses, className)} ref={ref}>
        <div className={tabListClasses}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={getTabClasses(tab)}
              onClick={() => handleTabChange(tab.id)}
              disabled={tab.disabled}
            >
              {tab.label}
            </button>
          ))}
        </div>
        
        <div className="mt-4">
          {tabs.find(tab => tab.id === activeTab)?.content}
        </div>
      </div>
    )
  }
)

Tabs.displayName = 'Tabs'

export { Tabs }