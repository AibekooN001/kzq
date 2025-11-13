import React from 'react'
import { cn } from '@/utils/cn'

const Grid = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    cols?: 1 | 2 | 3 | 4 | 6 | 12
    gap?: 'sm' | 'md' | 'lg'
  }
>(({ className, cols = 1, gap = 'md', ...props }, ref) => {
  const colsClass = {
    1: 'grid-cols-1',
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
    6: 'grid-cols-6',
    12: 'grid-cols-12',
  }[cols]

  const gapClass = {
    sm: 'gap-2',
    md: 'gap-4',
    lg: 'gap-6',
  }[gap]

  return (
    <div
      ref={ref}
      className={cn('grid', colsClass, gapClass, className)}
      {...props}
    />
  )
})

Grid.displayName = 'Grid'

const Container = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
  }
>(({ className, size = 'lg', ...props }, ref) => {
  const sizeClass = {
    sm: 'max-w-2xl',
    md: 'max-w-4xl',
    lg: 'max-w-6xl',
    xl: 'max-w-7xl',
    full: 'max-w-full',
  }[size]

  return (
    <div
      ref={ref}
      className={cn('mx-auto px-4 sm:px-6 lg:px-8', sizeClass, className)}
      {...props}
    />
  )
})

Container.displayName = 'Container'

const Flex = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    direction?: 'row' | 'col'
    align?: 'start' | 'center' | 'end' | 'stretch'
    justify?: 'start' | 'center' | 'end' | 'between' | 'around'
    gap?: 'sm' | 'md' | 'lg'
    wrap?: boolean
  }
>(({ className, direction = 'row', align = 'start', justify = 'start', gap = 'md', wrap = false, ...props }, ref) => {
  const directionClass = direction === 'col' ? 'flex-col' : 'flex-row'
  const alignClass = {
    start: 'items-start',
    center: 'items-center',
    end: 'items-end',
    stretch: 'items-stretch',
  }[align]
  const justifyClass = {
    start: 'justify-start',
    center: 'justify-center',
    end: 'justify-end',
    between: 'justify-between',
    around: 'justify-around',
  }[justify]
  const gapClass = {
    sm: 'gap-2',
    md: 'gap-4',
    lg: 'gap-6',
  }[gap]

  return (
    <div
      ref={ref}
      className={cn(
        'flex',
        directionClass,
        alignClass,
        justifyClass,
        gapClass,
        wrap && 'flex-wrap',
        className
      )}
      {...props}
    />
  )
})

Flex.displayName = 'Flex'

export { Grid, Container, Flex }