/**
 * Performance Monitoring Service
 *
 * Track app performance metrics including:
 * - Screen load times
 * - API response times
 * - Memory usage
 * - Frame rate
 */

interface PerformanceMetric {
  name: string
  value: number
  timestamp: number
  metadata?: Record<string, any>
}

class PerformanceService {
  private metrics: PerformanceMetric[] = []
  private timers: Map<string, number> = new Map()

  /**
   * Start a performance timer
   */
  startTimer(name: string) {
    this.timers.set(name, Date.now())
  }

  /**
   * End a performance timer and record metric
   */
  endTimer(name: string, metadata?: Record<string, any>) {
    const startTime = this.timers.get(name)
    if (!startTime) {
      console.warn(`No timer found for: ${name}`)
      return
    }

    const duration = Date.now() - startTime
    this.timers.delete(name)

    this.recordMetric({
      name,
      value: duration,
      timestamp: Date.now(),
      metadata,
    })

    console.log(`⏱️ ${name}: ${duration}ms`, metadata || '')
  }

  /**
   * Record a performance metric
   */
  recordMetric(metric: PerformanceMetric) {
    this.metrics.push(metric)

    // Keep only last 100 metrics
    if (this.metrics.length > 100) {
      this.metrics.shift()
    }

    // TODO: Send to analytics service
    // analytics.trackEvent({
    //   name: 'performance_metric',
    //   properties: {
    //     metric_name: metric.name,
    //     metric_value: metric.value,
    //     ...metric.metadata,
    //   },
    // })
  }

  /**
   * Track screen load time
   */
  trackScreenLoad(screenName: string) {
    this.startTimer(`screen_load_${screenName}`)
  }

  /**
   * End screen load tracking
   */
  endScreenLoad(screenName: string) {
    this.endTimer(`screen_load_${screenName}`, { screen: screenName })
  }

  /**
   * Track API request time
   */
  trackApiRequest(endpoint: string, method: string) {
    const timerId = `api_${method}_${endpoint}_${Date.now()}`
    this.startTimer(timerId)
    return () => this.endTimer(timerId, { endpoint, method })
  }

  /**
   * Get average metric value
   */
  getAverageMetric(name: string): number | null {
    const relevantMetrics = this.metrics.filter((m) => m.name === name)
    if (relevantMetrics.length === 0) return null

    const sum = relevantMetrics.reduce((acc, m) => acc + m.value, 0)
    return sum / relevantMetrics.length
  }

  /**
   * Get all metrics
   */
  getAllMetrics(): PerformanceMetric[] {
    return [...this.metrics]
  }

  /**
   * Clear all metrics
   */
  clearMetrics() {
    this.metrics = []
  }

  /**
   * Get performance summary
   */
  getSummary() {
    const screenLoads = this.metrics.filter((m) => m.name.startsWith('screen_load_'))
    const apiCalls = this.metrics.filter((m) => m.name.startsWith('api_'))

    return {
      totalMetrics: this.metrics.length,
      averageScreenLoad: this.calculateAverage(screenLoads),
      averageApiTime: this.calculateAverage(apiCalls),
      slowestScreen: this.findSlowest(screenLoads),
      slowestApi: this.findSlowest(apiCalls),
    }
  }

  private calculateAverage(metrics: PerformanceMetric[]): number {
    if (metrics.length === 0) return 0
    const sum = metrics.reduce((acc, m) => acc + m.value, 0)
    return Math.round(sum / metrics.length)
  }

  private findSlowest(metrics: PerformanceMetric[]): PerformanceMetric | null {
    if (metrics.length === 0) return null
    return metrics.reduce((slowest, current) =>
      current.value > slowest.value ? current : slowest
    )
  }
}

// Export singleton instance
export const performance = new PerformanceService()

/**
 * Performance monitoring hook for React components
 */
export function usePerformanceMonitor(componentName: string) {
  React.useEffect(() => {
    performance.trackScreenLoad(componentName)

    return () => {
      performance.endScreenLoad(componentName)
    }
  }, [componentName])
}

/**
 * HOC for performance monitoring
 */
export function withPerformanceMonitoring<P extends object>(
  Component: React.ComponentType<P>,
  componentName: string
) {
  return (props: P) => {
    React.useEffect(() => {
      performance.trackScreenLoad(componentName)
      return () => performance.endScreenLoad(componentName)
    }, [])

    return <Component {...props} />
  }
}
