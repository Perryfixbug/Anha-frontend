import { useEffect, useState } from "react";

export function useDebounce<T>(value: T | null, delay: 500) {
  const [debounceValue, setDebounceValue] = useState<T | null>(null)

  useEffect(()=>{
    setDebounceValue(null)
    const timer = setTimeout(()=>{
      setDebounceValue(value)
    }, delay)

    return ()=> clearTimeout(timer)
  }, [value, delay])

  return debounceValue
}
