import React, { useEffect, useRef, useCallback, memo } from 'react';

export function measurePerformance<T>(name: string, fn: () => T): T {
  const start = performance.now();
  const result = fn();
  const end = performance.now();
  if (__DEV__) {
    console.log(`[Performance] ${name}: ${(end - start).toFixed(2)}ms`);
  }
  return result;
}

export async function measureAsyncPerformance<T>(name: string, fn: () => Promise<T>): Promise<T> {
  const start = performance.now();
  const result = await fn();
  const end = performance.now();
  if (__DEV__) {
    console.log(`[Performance] ${name}: ${(end - start).toFixed(2)}ms`);
  }
  return result;
}

export function useRenderCount(componentName: string): void {
  const renderCount = useRef(0);
  useEffect(() => {
    renderCount.current++;
    if (__DEV__) {
      console.log(`[RenderCount] ${componentName}: ${renderCount.current}`);
    }
  });
}

export function useWhyDidUpdate(componentName: string, props: Record<string, unknown>): void {
  const prevProps = useRef<Record<string, unknown>>({});

  useEffect(() => {
    const changedProps: string[] = [];
    Object.entries(props).forEach(([key, value]) => {
      if (prevProps.current[key] !== value) {
        changedProps.push(key);
      }
    });
    if (changedProps.length > 0 && __DEV__) {
      console.log(`[WhyDidUpdate] ${componentName} updated:`, changedProps);
    }
    prevProps.current = props;
  });
}

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = React.useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export function useThrottle<T>(value: T, limit: number): T {
  const [throttledValue, setThrottledValue] = React.useState(value);
  const lastRan = useRef(Date.now());

  useEffect(() => {
    const handler = setTimeout(() => {
      if (Date.now() - lastRan.current >= limit) {
        setThrottledValue(value);
        lastRan.current = Date.now();
      }
    }, limit - (Date.now() - lastRan.current));

    return () => {
      clearTimeout(handler);
    };
  }, [value, limit]);

  return throttledValue;
}

export function useLazyLoad<T>(
  loadFn: () => Promise<T>,
  deps: React.DependencyList
): { data: T | null; loading: boolean; error: Error | null } {
  const [data, setData] = React.useState<T | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    loadFn()
      .then((result) => {
        if (!cancelled) {
          setData(result);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, deps);

  return { data, loading, error };
}

export function useIntersectionObserver(
  callback: (isIntersecting: boolean) => void,
  options?: IntersectionObserverInit
): (element: HTMLElement | null) => void {
  const observer = useRef<IntersectionObserver | null>(null);

  const setElement = useCallback((element: HTMLElement | null) => {
    if (observer.current) {
      observer.current.disconnect();
    }

    if (element) {
      observer.current = new IntersectionObserver(
        ([entry]) => {
          callback(entry.isIntersecting);
        },
        options
      );
      observer.current.observe(element);
    }
  }, [callback, options]);

  useEffect(() => {
    return () => {
      if (observer.current) {
        observer.current.disconnect();
      }
    };
  }, []);

  return setElement;
}

export function useVirtualizedList<T>(
  items: T[],
  itemHeight: number,
  containerHeight: number
): { visibleItems: T[]; startIndex: number; endIndex: number; offsetY: number } {
  const [scrollY, setScrollY] = React.useState(0);

  const startIndex = Math.floor(scrollY / itemHeight);
  const visibleCount = Math.ceil(containerHeight / itemHeight) + 2;
  const endIndex = Math.min(startIndex + visibleCount, items.length);
  const visibleItems = items.slice(startIndex, endIndex);
  const offsetY = startIndex * itemHeight;

  const onScroll = useCallback((event: { nativeEvent: { contentOffset: { y: number } } }) => {
    setScrollY(event.nativeEvent.contentOffset.y);
  }, []);

  return { visibleItems, startIndex, endIndex, offsetY };
}

export function useMemoizedValue<T>(value: T, deps: React.DependencyList): T {
  const memoRef = useRef(value);
  const prevDepsRef = useRef(deps);

  const changed = deps.some((dep, i) => dep !== prevDepsRef.current[i]);

  if (changed) {
    memoRef.current = value;
    prevDepsRef.current = deps;
  }

  return memoRef.current;
}

export function useStableCallback<T extends (...args: unknown[]) => unknown>(fn: T): T {
  const fnRef = useRef(fn);
  fnRef.current = fn;

  return useCallback((...args: unknown[]) => {
    return fnRef.current(...args);
  }, []) as T;
}

export const MemoizedComponent = memo;
