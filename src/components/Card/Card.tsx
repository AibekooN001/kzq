import React from 'react'
import { cn } from '@/utils/cn'

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'outlined' | 'elevated'
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl'
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', padding = 'md', children, ...props }, ref) => {
    const baseClasses = 'rounded-lg transition-all duration-200'
    
    const variants = {
      default: 'bg-white dark:bg-secondary-900',
      outlined: 'bg-white border border-secondary-200 dark:bg-secondary-900 dark:border-secondary-700',
      elevated: 'bg-white shadow-medium dark:bg-secondary-900 dark:shadow-strong',
    }
    
    const paddings = {
      none: '',
      sm: 'p-3',
      md: 'p-4',
      lg: 'p-6',
      xl: 'p-8',
    }
    
    const classes = cn(
      baseClasses,
      variants[variant],
      paddings[padding],
      className
    )
    
    return (
      <div className={classes} ref={ref} {...props}>
        {children}
      </div>
    )
  }
)

Card.displayName = 'Card'

export { Card }