import { describe, it, expect, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useTypewriter } from './useTypewriter'

describe('useTypewriter', () => {
  it('시간이 지나며 글자가 차오르고 done이 된다', () => {
    vi.useFakeTimers()
    const { result } = renderHook(() => useTypewriter('국물 사건', 10)) // 10cps=100ms/자
    expect(result.current.shown).toBe('')
    act(() => vi.advanceTimersByTime(250))
    expect(result.current.shown.length).toBeGreaterThanOrEqual(2)
    expect(result.current.done).toBe(false)
    act(() => vi.advanceTimersByTime(2000))
    expect(result.current.shown).toBe('국물 사건')
    expect(result.current.done).toBe(true)
    vi.useRealTimers()
  })
  it('skip()이 즉시 완성한다', () => {
    vi.useFakeTimers()
    const { result } = renderHook(() => useTypewriter('탐정님', 10))
    act(() => result.current.skip())
    expect(result.current.shown).toBe('탐정님')
    expect(result.current.done).toBe(true)
    vi.useRealTimers()
  })
})
