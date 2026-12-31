import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

type OdometerStatProps = {
  value: number
  suffix?: string
  delayIndex?: number
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

export function OdometerStat({ value, suffix = '', delayIndex = 0 }: OdometerStatProps) {
  const rootRef = useRef<HTMLSpanElement>(null)
  const chars = String(value).split('')

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tracks = gsap.utils.toArray<HTMLElement>('.odometer-digit__track')
        tracks.forEach((track, idx) => {
          const targetDigit = Number(track.dataset.digit ?? '0')
          const totalSteps = 10 + targetDigit
          gsap.fromTo(
            track,
            { y: 0, yPercent: 0, filter: 'blur(0.7px)' },
            {
              y: 0,
              yPercent: -(totalSteps * 5),
              filter: 'blur(0px)',
              duration: 1.6 + (delayIndex + idx) * 0.16,
              ease: 'power3.out',
              clearProps: 'filter',
            },
          )
        })
      })
      mm.add('(prefers-reduced-motion: reduce)', () => {
        const tracks = gsap.utils.toArray<HTMLElement>('.odometer-digit__track')
        tracks.forEach((track) => {
          const targetDigit = Number(track.dataset.digit ?? '0')
          gsap.set(track, {
            y: 0,
            yPercent: -(targetDigit * 5),
            clearProps: 'filter',
          })
        })
      })
      return () => mm.revert()
    },
    { scope: rootRef, dependencies: [value, delayIndex], revertOnUpdate: true },
  )

  return (
    <span ref={rootRef} className="odometer" aria-label={`${value}${suffix}`}>
      {chars.map((char, idx) => {
        const digit = Number(char)
        if (Number.isNaN(digit)) {
          return (
            <span key={idx} aria-hidden="true">
              {char}
            </span>
          )
        }

        const repeatedDigits = [...DIGITS, ...DIGITS]
        return (
          <span key={idx} className="odometer-digit" aria-hidden="true">
            <span
              className="odometer-digit__track"
              data-digit={digit}
              style={{ transform: `translateY(-${digit * 5}%)` }}
            >
              {repeatedDigits.map((d, dIdx) => (
                <span key={dIdx} className="odometer-digit__num">
                  {d}
                </span>
              ))}
            </span>
          </span>
        )
      })}
      {suffix && <span aria-hidden="true">{suffix}</span>}
    </span>
  )
}
