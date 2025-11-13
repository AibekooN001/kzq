import React, { useState, useRef, useEffect } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/utils/cn'

export interface DropdownOption {
  value: string
  label: string
  disabled?: boolean
}

export interface DropdownProps {
  options: DropdownOption[]
  value?: string
  placeholder?: string
  onSelect?: (value: string) => void
  className?: string
  disabled?: boolean
  error?: string
  label?: string
}

const Dropdown = React.forwardRef<HTMLDivElement, DropdownProps>(
  ({ options, value, placeholder = 'Select an option', onSelect, className, disabled, error, label }, ref) => {
    const [isOpen, setIsOpen] = useState(false)
    const [selectedOption, setSelectedOption] = useState<DropdownOption | null>(
      options.find(option => option.value === value) || null
    )
    const dropdownRef = useRef<HTMLDivElement>(null)
    
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
          setIsOpen(false)
        }
      }
      
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])
    
    useEffect(() => {
      const option = options.find(option => option.value === value)
      setSelectedOption(option || null)
    }, [value, options])
    
    const handleSelect = (option: DropdownOption) => {
      if (option.disabled) return
      setSelectedOption(option)
      setIsOpen(false)
      onSelect?.(option.value)
    }
    
    const baseClasses = 'relative w-full'
    const buttonClasses = cn(
      'flex h-10 w-full items-center justify-between rounded-lg border border-secondary-300 bg-white px-3 py-2 text-sm placeholder:text-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50 dark:bg-secondary-900 dark:border-secondary-600 dark:text-white dark:placeholder:text-secondary-500',
      error && 'border-error-500 focus:ring-error-500',
      disabled && 'cursor-not-allowed opacity-50'
    )
    
    return (
      <div className={cn(baseClasses, className)} ref={ref}>
        {label && (
          <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1">
            {label}
          </label>
        )}
        <button
          type="button"
          className={buttonClasses}
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
        >
          <span className={selectedOption ? 'text-secondary-900 dark:text-white' : 'text-secondary-500 dark:text-secondary-400'}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <ChevronDown className={cn('h-4 w-4 text-secondary-400 transition-transform', isOpen && 'rotate-180')} />
        </button>
        
        {isOpen && (
          <div className="absolute z-10 mt-1 w-full rounded-lg border border-secondary-200 bg-white shadow-soft dark:border-secondary-700 dark:bg-secondary-900">
            <div className="max-h-60 overflow-auto rounded-lg py-1">
              {options.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={cn(
                    'w-full px-3 py-2 text-left text-sm hover:bg-secondary-100 focus:bg-secondary-100 focus:outline-none dark:hover:bg-secondary-800 dark:focus:bg-secondary-800',
                    option.disabled && 'cursor-not-allowed opacity-50',
                    selectedOption?.value === option.value && 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
                  )}
                  onClick={() => handleSelect(option)}
                  disabled={option.disabled}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        )}
        
        {error && (
          <p className="mt-1 text-sm text-error-600 dark:text-error-400">{error}</p>
        )}
      </div>
    )
  }
)

Dropdown.displayName = 'Dropdown'

export { Dropdown }