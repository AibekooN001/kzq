import React, { useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { cn } from '@/utils/cn'

export interface SidebarItem {
  id: string
  label: string
  icon?: React.ReactNode
  href?: string
  active?: boolean
  disabled?: boolean
  badge?: string | number
  children?: SidebarItem[]
}

export interface SidebarProps {
  items: SidebarItem[]
  collapsed?: boolean
  onCollapse?: (collapsed: boolean) => void
  className?: string
  logo?: React.ReactNode
}

const Sidebar = React.forwardRef<HTMLDivElement, SidebarProps>(
  ({ items, collapsed = false, onCollapse, className, logo }, ref) => {
    const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set())
    
    const toggleExpanded = (itemId: string) => {
      const newExpanded = new Set(expandedItems)
      if (newExpanded.has(itemId)) {
        newExpanded.delete(itemId)
      } else {
        newExpanded.add(itemId)
      }
      setExpandedItems(newExpanded)
    }
    
    const renderSidebarItem = (item: SidebarItem, level: number = 0) => {
      const hasChildren = item.children && item.children.length > 0
      const isExpanded = expandedItems.has(item.id)
      
      const itemClasses = cn(
        'flex items-center w-full px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500',
        item.active
          ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
          : 'text-secondary-700 hover:bg-secondary-100 dark:text-secondary-300 dark:hover:bg-secondary-800',
        item.disabled && 'cursor-not-allowed opacity-50',
        level > 0 && 'ml-4'
      )
      
      if (hasChildren) {
        return (
          <div key={item.id}>
            <button
              type="button"
              className={itemClasses}
              onClick={() => toggleExpanded(item.id)}
              disabled={item.disabled}
            >
              {item.icon && <span className="mr-3">{item.icon}</span>}
              {!collapsed && (
                <>
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.badge && (
                    <span className="ml-2 px-2 py-1 text-xs rounded-full bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400">
                      {item.badge}
                    </span>
                  )}
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4 ml-2" />
                  ) : (
                    <ChevronRight className="h-4 w-4 ml-2" />
                  )}
                </>
              )}
            </button>
            
            {isExpanded && !collapsed && (
              <div className="mt-1">
                {item.children!.map(child => renderSidebarItem(child, level + 1))}
              </div>
            )}
          </div>
        )
      }
      
      return (
        <a
          key={item.id}
          href={item.href || '#'}
          className={itemClasses}
          onClick={(e) => {
            if (!item.href) e.preventDefault()
          }}
        >
          {item.icon && <span className="mr-3">{item.icon}</span>}
          {!collapsed && (
            <>
              <span className="flex-1">{item.label}</span>
              {item.badge && (
                <span className="ml-2 px-2 py-1 text-xs rounded-full bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400">
                  {item.badge}
                </span>
              )}
            </>
          )}
        </a>
      )
    }
    
    return (
      <div
        ref={ref}
        className={cn(
          'flex flex-col h-full bg-white border-r border-secondary-200 dark:bg-secondary-900 dark:border-secondary-700 transition-all duration-300',
          collapsed ? 'w-16' : 'w-64',
          className
        )}
      >
        {/* Logo */}
        {logo && (
          <div className="p-4 border-b border-secondary-200 dark:border-secondary-700">
            {logo}
          </div>
        )}
        
        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto scrollbar-thin">
          {items.map(item => renderSidebarItem(item))}
        </nav>
        
        {/* Collapse Toggle */}
        {onCollapse && (
          <div className="p-4 border-t border-secondary-200 dark:border-secondary-700">
            <button
              type="button"
              className="w-full px-3 py-2 text-sm font-medium text-secondary-700 rounded-lg hover:bg-secondary-100 dark:text-secondary-300 dark:hover:bg-secondary-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
              onClick={() => onCollapse(!collapsed)}
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4 mx-auto" />
              ) : (
                <ChevronDown className="h-4 w-4 mx-auto" />
              )}
            </button>
          </div>
        )}
      </div>
    )
  }
)

Sidebar.displayName = 'Sidebar'

export { Sidebar }