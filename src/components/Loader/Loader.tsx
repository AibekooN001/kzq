import React from 'react'
import { cn } from '@/utils/cn'

export interface LoaderProps {
  size?: 'sm' | 'md' | 'lg' | 'xl'
  variant?: 'spinner' | 'dots' | 'pulse'
  className?: string
  color?: 'primary' | 'secondary' | 'accent' | 'white'
}

const Loader = React.forwardRef<HTMLDivElement, LoaderProps>(
  ({ size = 'md', variant = 'spinner', className, color = 'primary' }, ref) => {
    const sizeClasses = {
      sm: 'h-4 w-4',
      md: 'h-6 w-6',
      lg: 'h-8 w-8',
      xl: 'h-12 w-12',
    }
    
    const colorClasses = {
      primary: 'text-primary-600',
      secondary: 'text-secondary-600',
      accent: 'text-accent-600',
      white: 'text-white',
    }
    
    const baseClasses = cn(
      colorClasses[color],
      sizeClasses[size],
      className
    )
    
    if (variant === 'spinner') {
      return (
        <div ref={ref} className={baseClasses}>
          <svg
            className="animate-spin"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
        </div>
      )
    }
    
    if (variant === 'dots') {
      return (
        <div ref={ref} className={cn('flex space-x-1', className)}>
          <div
            className={cn(
              'rounded-full bg-current animate-bounce',
              size === 'sm' && 'h-1 w-1',
              size === 'md' && 'h-1.5 w-1.5',
              size === 'lg' && 'h-2 w-2',
              size === 'xl' && 'h-3 w-3'
            )}
            style={{ animationDelay: '0ms' }}
          ></div>
          <div
            className={cn(
              'rounded-full bg-current animate-bounce',
              size === 'sm' && 'h-1 w-1',
              size === 'md' && 'h-1.5 w-1.5',
              size === 'lg' && 'h-2 w-2',
              size === 'xl' && 'h-3 w-3'
            )}
            style={{ animationDelay: '150ms' }}
          ></div>
          <div
            className={cn(
              'rounded-full bg-current animate-bounce',
              size === 'sm' && 'h-1 w-1',
              size === 'md' && 'h-1.5 w-1.5',
              size === 'lg' && 'h-2 w-2',
              size === 'xl' && 'h-3 w-3'
            )}
            style={{ animationDelay: '300ms' }}
          ></div>
        </div>
      )
    }
    
    if (variant === 'pulse') {
      return (
        <div ref={ref} className={cn('flex space-x-2', className)}>
          <div
            className={cn(
              'rounded-full bg-current animate-pulse',
              size === 'sm' && 'h-2 w-2',
              size === 'md' && 'h-3 w-3',
              size === 'lg' && 'h-4 w-4',
              size === 'xl' && 'h-6 w-6'
            )}
          ></div>
          <div
            className={cn(
              'rounded-full bg-current animate-pulse',
              size === 'sm' && 'h-2 w-2',
              size === 'md' && 'h-3 w-3',
              size === 'lg' && 'h-4 w-4',
              size === 'xl' && 'h-6 w-6'
            )}
            style={{ animationDelay: '200ms' }}
          ></div>
          <div
            className={cn(
              'rounded-full bg-current animate-pulse',
              size === 'sm' && 'h-2 w-2',
              size === 'md' && 'h-3 w-3',
              size === 'lg' && 'h-4 w-4',
              size === 'xl' && 'h-6 w-6'
            )}
            style={{ animationDelay: '400ms' }}
          ></div>
        </div>
      )
    }
    
    return null
  }
)

Loader.displayName = 'Loader'

export { Loader }