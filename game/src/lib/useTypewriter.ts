import { useLayoutEffect, useRef, useState } from 'react'

export function useTypewriter(text: string, cps = 30) {
  const [count, setCount] = useState(0)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)

  useLayoutEffect(() => {
    setCount(0)
    timer.current = setInterval(() => {
      setCount((n) => {
        if (n + 1 >= text.length && timer.current) clearInterval(timer.current)
        return Math.min(n + 1, text.length)
      })
    }, 1000 / cps)
    return () => { if (timer.current) clearInterval(timer.current) }
  }, [text, cps])

  return {
    shown: text.slice(0, count),
    done: count >= text.length,
    skip() {
      if (timer.current) clearInterval(timer.current)
      setCount(text.length)
    },
  }
}
