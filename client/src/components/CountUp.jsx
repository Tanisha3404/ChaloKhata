import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { formatINR } from '../utils/helpers'
import { prefersReducedMotion } from '../utils/motion'

//animates a number counting up to the given value with INR formatting
export default function CountUp({ value }) {
  const ref = useRef(null)
  const shown = useRef(value)

  useLayoutEffect(() => {
    const el = ref.current
    if (prefersReducedMotion() || shown.current === value) {
      shown.current = value
      el.textContent = formatINR(value)
      return
    }
    const state = { v: shown.current }
    const tween = gsap.to(state, {
      v: value,
      duration: 0.9,
      ease: 'power2.out',
      onUpdate() {
        shown.current = state.v
        el.textContent = formatINR(Math.round(state.v))
      },
      onComplete() {
        shown.current = value
        el.textContent = formatINR(value)
      },
    })
    return () => tween.kill()
  }, [value])

  return <span ref={ref} />
}