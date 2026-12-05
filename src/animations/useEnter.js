import { useRef } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { prefersReducedMotion } from '../utils/motion'

//animates elements entering the viewport when their ids change
export default function useEnter(scope, selector, ids, from) {
  const seen = useRef(null)
  const key = ids.join('|')

  useGSAP(
    () => {
      const current = new Set(ids)
      if (seen.current && !prefersReducedMotion()) {
        const els = ids
          .filter((id) => !seen.current.has(id))
          .map((id) => scope.current.querySelector(`${selector}[data-id="${id}"]`))
          .filter(Boolean)
        if (els.length) {
          gsap.from(els, {
            ...from,
            stagger: 0.08,
            clearProps: 'transform,opacity',
          })
        }
      }
      seen.current = current
    },
    { scope, dependencies: [key] },
  )
}