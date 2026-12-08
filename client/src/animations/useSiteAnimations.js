import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import '../utils/motion'

const PLACES = ['Goa', 'Jaipur', 'Kerala', 'Ladakh', 'Manali', 'Nainital', 'Rishikesh', 'Shimla', 'Udaipur', 'Varanasi']

//registers the GSAP plugins once & holds small motion helpers
export default function useSiteAnimations(rootRef, ready) {
  useGSAP(
    () => {
      if (!ready) return
      const root = rootRef.current
      const q = (s) => root.querySelector(s)
      const qa = (s) => gsap.utils.toArray(s, root)

      // Header: add a class when the page is scrolled down
      ScrollTrigger.create({
        start: 24,
        end: 'max',
        toggleClass: { targets: q('[data-anim="header"]'), className: 'is-scrolled' },
      })

      const mm = gsap.matchMedia()
      mm.add(
        { motion: '(prefers-reduced-motion: no-preference)', wide: '(min-width: 700px)' },
        (ctx) => {
          const { motion, wide } = ctx.conditions
          if (!motion) return // reduced motion: leave everything still

          // 1) Hero entrance
          const split = SplitText.create(q('[data-anim="hero-headline"]'), {
            type: 'words',
            wordsClass: 'split-word',
          })
          const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
          tl.from(qa('[data-anim="hero-contours"] ellipse'), {
            opacity: 0,
            scale: 0.9,
            svgOrigin: '980 290',
            duration: 1.2,
            stagger: 0.08,
          })
            .from(q('[data-anim="hero-chip"]'), { opacity: 0, y: 16, duration: 0.5 }, 0.1)
            .from(split.words, { opacity: 0, y: 28, duration: 0.7, stagger: 0.06 }, 0.2)
            .from(q('.hero-inner > p'), { opacity: 0, y: 16, duration: 0.6 }, 0.7)
            .from(q('.hero-actions'), { opacity: 0, y: 16, duration: 0.6 }, 0.85)
            .from(q('[data-anim="hero-route"]'), { opacity: 0, duration: 1 }, 0.8)

          // 2) Destination chip rotates: Manali -> Goa -> Jaipur -> ...
          const dest = q('[data-anim="hero-dest"]')
          let i = 0
          const rotate = gsap.timeline({ repeat: -1 })
          rotate
            .to(dest, { yPercent: -120, opacity: 0, duration: 0.35, delay: 2.4, ease: 'power2.in' })
            .call(() => {
              i = (i + 1) % PLACES.length
              dest.textContent = PLACES[i]
            })
            .fromTo(
              dest,
              { yPercent: 120, opacity: 0 },
              { yPercent: 0, opacity: 1, duration: 0.4, ease: 'power2.out', immediateRender: false },
            )

          // 3) Parallax: hero art drifts at different speeds while scrolling
          if (wide) {
            const scrub = { trigger: q('#top'), start: 'top top', end: 'bottom top', scrub: true }
            gsap.to(q('[data-anim="hero-contours"]'), { y: 90, ease: 'none', scrollTrigger: scrub })
            gsap.to(q('[data-anim="hero-route"]'), { y: -50, ease: 'none', scrollTrigger: scrub })
            gsap.to(q('[data-anim="hero-compass"]'), {
              y: -90,
              rotation: 120,
              svgOrigin: '1130 440',
              ease: 'none',
              scrollTrigger: scrub,
            })
            gsap.to('.hero-inner', {
              y: 50,
              opacity: 0.35,
              ease: 'none',
              scrollTrigger: scrub,
            })
          }

          // 4) Scroll reveals: cards and headings rise in as they enter the screen
          const reveal = qa('[data-anim="how-card"], [data-anim="stat-card"], .section-title, .section-sub')
          gsap.set(reveal, { opacity: 0, y: 36 })
          ScrollTrigger.batch(reveal, {
            start: 'top 90%',
            once: true,
            onEnter: (batch) =>
              gsap.to(batch, {
                opacity: 1,
                y: 0,
                duration: 0.7,
                stagger: 0.12,
                ease: 'power3.out',
                overwrite: true,
                clearProps: 'transform,opacity',
              }),
          })

          return () => {
            split.revert()
            rotate.kill()
            dest.textContent = PLACES[0]
          }
        },
      )

      //refresh ScrollTrigger after fonts load
      document.fonts?.ready.then(() => ScrollTrigger.refresh())

      return () => mm.revert()
    },
    { scope: rootRef, dependencies: [ready], revertOnUpdate: true },
  )
}