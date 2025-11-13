import React from 'react'
import { cn } from '@/utils/cn'

export interface LoaderProps {
  size?: 'sm' | 'md' | 'lg'
  variant?: 'spinner' | 'dots' | 'pulse'
  className?: string
}

const Loader = React.forwardRef<HTMLDivElement, LoaderProps>(
  ({ size = 'md', variant = 'spinner', className }, ref) => {
    const sizeClasses = {
      sm: 'w-4 h-4',
      md: 'w-6 h-6',
      lg: 'w-8 h-8',
    }

    if (variant === 'dots') {
      return (
        <div ref={ref} className={cn('flex space-x-1', className)}>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={cn(
                'bg-primary-600 rounded-full animate-bounce',
                sizeClasses[size],
                i === 1 ? 'animation-delay-100' : '',
                i === 2 ? 'animation-delay-200' : ''
              )}
              style={{
                animationDelay: `${i * 100}ms`,
              }}
            />
          ))}
        </div>
      )
    }

    if (variant === 'pulse') {
      return (
        <div
          ref={ref}
          className={cn(
            'bg-primary-600 rounded-full animate-pulse',
            sizeClasses[size],
            className
          )}
        />
      )
    }

    return (
      <div ref={ref} className={cn('animate-spin', className)}>
        <svg
          className={cn('text-primary-600', sizeClasses[size])}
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
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      </div>
    )
  }
)

Loader.displayName = 'Loader'

export { Loader }