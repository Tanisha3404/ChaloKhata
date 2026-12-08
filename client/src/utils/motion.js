import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, MotionPathPlugin)

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

const INTRO_KEY = 'chalokhata:intro'

//the welcome screen plays once per visit
export function introAlreadySeen() {
  try {
    if (sessionStorage.getItem(INTRO_KEY) === '1') return true
  } catch {
    /* storage blocked: just play the intro */
  }
  return prefersReducedMotion()
}

export function markIntroSeen() {
  try {
    sessionStorage.setItem(INTRO_KEY, '1')
  } catch {
    /* ignore */
  }
}