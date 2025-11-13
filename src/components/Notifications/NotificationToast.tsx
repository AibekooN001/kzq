import React from 'react'
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react'
import { useNotifications } from './NotificationProvider'
import { cn } from '@/utils/cn'

export const NotificationToast: React.FC = () => {
  const { notifications, removeNotification } = useNotifications()

  if (notifications.length === 0) return null

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {notifications.map((notification) => {
        const icons = {
          success: <CheckCircle className="h-5 w-5 text-success-500" />,
          error: <AlertCircle className="h-5 w-5 text-error-500" />,
          warning: <AlertTriangle className="h-5 w-5 text-warning-500" />,
          info: <Info className="h-5 w-5 text-primary-500" />,
        }

        const bgColors = {
          success: 'bg-success-50 border-success-200 dark:bg-success-900/20 dark:border-success-800',
          error: 'bg-error-50 border-error-200 dark:bg-error-900/20 dark:border-error-800',
          warning: 'bg-warning-50 border-warning-200 dark:bg-warning-900/20 dark:border-warning-800',
          info: 'bg-primary-50 border-primary-200 dark:bg-primary-900/20 dark:border-primary-800',
        }

        const textColors = {
          success: 'text-success-800 dark:text-success-200',
          error: 'text-error-800 dark:text-error-200',
          warning: 'text-warning-800 dark:text-warning-200',
          info: 'text-primary-800 dark:text-primary-200',
        }

        return (
          <div
            key={notification.id}
            className={cn(
              'max-w-sm w-full bg-white border rounded-lg shadow-lg p-4 animate-slide-in',
              bgColors[notification.type]
            )}
          >
            <div className="flex items-start">
              <div className="flex-shrink-0">
                {icons[notification.type]}
              </div>
              <div className="ml-3 flex-1">
                <p className={cn('text-sm font-medium', textColors[notification.type])}>
                  {notification.title}
                </p>
                {notification.message && (
                  <p className="mt-1 text-sm text-secondary-600 dark:text-secondary-400">
                    {notification.message}
                  </p>
                )}
              </div>
              <div className="ml-4 flex-shrink-0">
                <button
                  className={cn(
                    'inline-flex text-secondary-400 hover:text-secondary-600 focus:outline-none focus:text-secondary-600',
                    'transition-colors duration-200'
                  )}
                  onClick={() => removeNotification(notification.id)}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}