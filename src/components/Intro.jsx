import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import '../utils/motion'

// 
const PLACES = ['Goa', 'Jaipur', 'Kerala', 'Ladakh', 'Manali', 'Nainital', 'Rishikesh', 'Shimla', 'Udaipur', 'Varanasi']
const ROUTE = 'M 20 160 C 80 20, 240 20, 300 160'

export default function Intro({ onDone }) {
  const root = useRef(null)
  const tlRef = useRef(null)

  //prevent scrolling while the intro is playing & restore it afterward
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  useGSAP(
    () => {
      const q = (s) => root.current.querySelector(s)
      const steps = PLACES.length - 1

      const tl = gsap.timeline({ onComplete: onDone })
      tlRef.current = tl

      gsap.set(q('[data-i="plane"]'), { opacity: 0 })

      // Beat 1: the seal draws itself
      tl.to(q('[data-i="ring"]'), { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' }, 0)
        .from(q('[data-i="dots"]'), { opacity: 0, duration: 0.5 }, 0.3)
        .from(
          q('[data-i="coin"]'),
          { opacity: 0, scale: 0.4, svgOrigin: '160 120', duration: 0.5, ease: 'back.out(2)' },
          0.35,
        )
        // Beat 2: the dotted route draws and the plane flies along it
        .to(q('[data-i="reveal"]'), { strokeDashoffset: 0, duration: 1.2, ease: 'power1.inOut' }, 0.5)
        .set(q('[data-i="plane"]'), { opacity: 1 }, 0.5)
        .to(
          q('[data-i="plane"]'),
          {
            motionPath: {
              path: q('[data-i="route"]'),
              align: q('[data-i="route"]'),
              alignOrigin: [0.5, 0.5],
              autoRotate: true,
            },
            duration: 1.2,
            ease: 'power1.inOut',
          },
          0.5,
        )
        .to(q('[data-i="plane"]'), { opacity: 0, duration: 0.2 }, 1.7)
        // Beat 3: name and destination roller
        .from(q('[data-i="name"]'), { opacity: 0, y: 18, duration: 0.5, ease: 'power3.out' }, 1.2)
        .from(q('[data-i="next"]'), { opacity: 0, duration: 0.4 }, 1.3)
        .to(
          q('[data-i="track"]'),
          { yPercent: (-100 * steps) / PLACES.length, duration: 1, ease: `steps(${steps})` },
          1.3,
        )
        // Beat 4: curtains part
        .to(q('[data-i="stage"]'), { opacity: 0, scale: 1.05, duration: 0.35, ease: 'power1.in' }, 2.35)
        .to(q('[data-i="left"]'), { xPercent: -100, duration: 0.7, ease: 'power3.inOut' }, 2.35)
        .to(q('[data-i="right"]'), { xPercent: 100, duration: 0.7, ease: 'power3.inOut' }, 2.35)
    },
    { scope: root },
  )

  function skip() {
    tlRef.current?.kill()
    gsap.to(root.current, { opacity: 0, duration: 0.25, onComplete: onDone })
  }

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && skip()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className="intro" ref={root} role="status" aria-label="Loading Chalokhata">
      <div className="intro-curtain intro-left" data-i="left" />
      <div className="intro-curtain intro-right" data-i="right" />

      <div className="intro-stage" data-i="stage">
        <svg viewBox="0 0 320 200" className="intro-art" aria-hidden="true">
          <defs>
            <mask id="intro-route-mask">
              <path
                data-i="reveal"
                d={ROUTE}
                fill="none"
                stroke="#fff"
                strokeWidth="8"
                pathLength="1"
                strokeDasharray="1"
                strokeDashoffset="1"
              />
            </mask>
          </defs>

          <path
            data-i="route"
            d={ROUTE}
            fill="none"
            stroke="#F2A33A"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="3 9"
            mask="url(#intro-route-mask)"
          />

          <circle
            data-i="ring"
            cx="160"
            cy="120"
            r="46"
            fill="none"
            stroke="#F6F1E7"
            strokeWidth="2"
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset="1"
            transform="rotate(-90 160 120)"
          />
          <circle
            data-i="dots"
            cx="160"
            cy="120"
            r="38"
            fill="none"
            stroke="#F6F1E7"
            strokeWidth="1.5"
            strokeDasharray="1.5 6"
            strokeLinecap="round"
            opacity="0.6"
          />
          <circle data-i="coin" cx="160" cy="120" r="24" fill="#F2A33A" />
          <text
            x="160"
            y="129"
            textAnchor="middle"
            fontFamily="Fraunces, Georgia, serif"
            fontWeight="600"
            fontSize="26"
            fill="#1F2A44"
          >
            C
          </text>

          <g data-i="plane">
            <path d="M 12 0 L -9 -7 L -4 0 L -9 7 Z" fill="#F2A33A" />
          </g>
        </svg>

        <h1 className="intro-name" data-i="name">
          Chalokhata
        </h1>

        <div className="intro-next" data-i="next">
          <span>Next stop</span>
          <span className="intro-roller">
            <span className="intro-track" data-i="track">
              {PLACES.map((p) => (
                <span key={p}>{p}</span>
              ))}
            </span>
          </span>
        </div>
      </div>

      <button type="button" className="intro-skip" onClick={skip}>
        Skip
      </button>
    </div>
  )
}