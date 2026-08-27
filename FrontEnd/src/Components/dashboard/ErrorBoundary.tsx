import { Component, type ErrorInfo, type ReactNode } from 'react'
import './ErrorBoundary.css'

interface Props {
  children: ReactNode
}

interface State {
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled error in Tennis MatchPoint:', error, info.componentStack)
  }

  handleResetData = () => {
    localStorage.clear()
    window.location.href = '/'
  }

  render() {
    if (this.state.error) {
      return (
        <div className="auth-screen">
          <div className="auth-card">
            <h1>Something went wrong</h1>
            <p className="auth-subtitle">
              The app hit an unexpected error, often caused by data saved in your browser from an older version of
              this app.
            </p>
            <pre className="error-details">{this.state.error.message}</pre>
            <button className="btn-primary" onClick={this.handleResetData}>
              Reset app data and reload
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
