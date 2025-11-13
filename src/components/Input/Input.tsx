import React from 'react'
import { cn } from '@/utils/cn'

const inputVariants = {
  variant: {
    default: 'border-secondary-300 focus-visible:ring-primary-500',
    error: 'border-error-500 focus-visible:ring-error-500',
  },
  size: {
    sm: 'h-8 px-2 text-xs',
    md: 'h-10 px-3 text-sm',
    lg: 'h-12 px-4 text-base',
  },
}

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  icon?: React.ReactNode
  variant?: keyof typeof inputVariants.variant
  size?: keyof typeof inputVariants.size
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, variant = 'default', size = 'md', label, error, icon, id, ...props }, ref) => {
    const inputId = id || `input-${React.useId()}`
    
    const getVariantClass = () => {
      const variantClass = inputVariants.variant[variant || 'default']
      return error ? inputVariants.variant.error : variantClass
    }
    
    return (
      <div className="space-y-1">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-secondary-700 dark:text-secondary-300"
          >
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400">
              {icon}
            </div>
          )}
          <input
            className={cn(
              'flex w-full rounded-lg border bg-white px-3 py-2 text-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-secondary-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-secondary-600 dark:bg-secondary-900 dark:text-white dark:placeholder-secondary-400',
              getVariantClass(),
              inputVariants.size[size || 'md'],
              icon && 'pl-10',
              className
            )}
            id={inputId}
            ref={ref}
            {...props}
          />
        </div>
        {error && (
          <p className="text-xs text-error-600 dark:text-error-400">{error}</p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'

export { Input }