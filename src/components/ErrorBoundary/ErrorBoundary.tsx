import React, { Component, ErrorInfo, ReactNode } from 'react'
import { Card, CardContent, Button } from '@/components'
import { AlertTriangle, RefreshCw } from 'lucide-react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error?: Error
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo)
  }

  handleReset = () => {
    this.setState({ hasError: false, error: undefined })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-secondary-50 dark:bg-secondary-900">
          <Card className="max-w-md w-full">
            <CardContent className="p-6 text-center">
              <div className="mx-auto w-12 h-12 bg-error-100 rounded-full flex items-center justify-center mb-4">
                <AlertTriangle className="h-6 w-6 text-error-600" />
              </div>
              <h1 className="text-lg font-semibold text-secondary-900 dark:text-white mb-2">
                Oops! Something went wrong
              </h1>
              <p className="text-sm text-secondary-600 dark:text-secondary-400 mb-4">
                The launcher encountered an unexpected error. You can try refreshing the application.
              </p>
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <details className="mb-4 text-left">
                  <summary className="text-sm font-medium text-secondary-700 dark:text-secondary-300 cursor-pointer">
                    Error Details
                  </summary>
                  <pre className="mt-2 text-xs bg-secondary-100 dark:bg-secondary-800 p-2 rounded overflow-auto">
                    {this.state.error.stack}
                  </pre>
                </details>
              )}
              <Button onClick={this.handleReset} className="w-full">
                <RefreshCw className="h-4 w-4 mr-2" />
                Try Again
              </Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    return this.props.children
  }
}