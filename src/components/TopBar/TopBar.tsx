import React from 'react'
import { Menu, Bell, Search, User, Settings, Moon, Sun } from 'lucide-react'
import { cn } from '@/utils/cn'

export interface TopBarProps {
  title?: string
  onMenuToggle?: () => void
  showMenuButton?: boolean
  user?: {
    name: string
    avatar?: string
    email?: string
  }
  actions?: React.ReactNode
  className?: string
  darkMode?: boolean
  onDarkModeToggle?: () => void
}

const TopBar = React.forwardRef<HTMLDivElement, TopBarProps>(
  ({ 
    title, 
    onMenuToggle, 
    showMenuButton = true, 
    user, 
    actions, 
    className,
    darkMode = false,
    onDarkModeToggle
  }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'flex h-16 items-center justify-between px-4 bg-white border-b border-secondary-200 dark:bg-secondary-900 dark:border-secondary-700',
          className
        )}
      >
        {/* Left Section */}
        <div className="flex items-center space-x-4">
          {showMenuButton && (
            <button
              type="button"
              className="p-2 text-secondary-600 hover:text-secondary-900 hover:bg-secondary-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-secondary-400 dark:hover:text-secondary-200 dark:hover:bg-secondary-800"
              onClick={onMenuToggle}
            >
              <Menu className="h-5 w-5" />
            </button>
          )}
          
          {title && (
            <h1 className="text-lg font-semibold text-secondary-900 dark:text-white">
              {title}
            </h1>
          )}
        </div>
        
        {/* Center Section - Search */}
        <div className="flex-1 max-w-md mx-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-secondary-400" />
            <input
              type="text"
              placeholder="Search..."
              className="w-full pl-10 pr-4 py-2 text-sm border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-secondary-50 dark:bg-secondary-800 dark:border-secondary-600 dark:text-white dark:placeholder-secondary-400"
            />
          </div>
        </div>
        
        {/* Right Section */}
        <div className="flex items-center space-x-2">
          {/* Dark Mode Toggle */}
          {onDarkModeToggle && (
            <button
              type="button"
              className="p-2 text-secondary-600 hover:text-secondary-900 hover:bg-secondary-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-secondary-400 dark:hover:text-secondary-200 dark:hover:bg-secondary-800"
              onClick={onDarkModeToggle}
            >
              {darkMode ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </button>
          )}
          
          {/* Notifications */}
          <button
            type="button"
            className="p-2 text-secondary-600 hover:text-secondary-900 hover:bg-secondary-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-secondary-400 dark:hover:text-secondary-200 dark:hover:bg-secondary-800 relative"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute top-1 right-1 h-2 w-2 bg-error-500 rounded-full"></span>
          </button>
          
          {/* Custom Actions */}
          {actions}
          
          {/* User Menu */}
          {user && (
            <div className="flex items-center space-x-3 pl-2 border-l border-secondary-200 dark:border-secondary-700">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="h-8 w-8 rounded-full object-cover"
                />
              ) : (
                <div className="h-8 w-8 rounded-full bg-primary-500 flex items-center justify-center">
                  <User className="h-4 w-4 text-white" />
                </div>
              )}
              <div className="hidden md:block">
                <p className="text-sm font-medium text-secondary-900 dark:text-white">
                  {user.name}
                </p>
                {user.email && (
                  <p className="text-xs text-secondary-500 dark:text-secondary-400">
                    {user.email}
                  </p>
                )}
              </div>
              <button
                type="button"
                className="p-1 text-secondary-600 hover:text-secondary-900 hover:bg-secondary-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-secondary-400 dark:hover:text-secondary-200 dark:hover:bg-secondary-800"
              >
                <Settings className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    )
  }
)

TopBar.displayName = 'TopBar'

export { TopBar }