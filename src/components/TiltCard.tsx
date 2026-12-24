import { useRef, type CSSProperties, type ReactNode } from 'react'
import { useSceneStore } from '../store/sceneStore'
import { tokens } from '../tokens'

type TiltCardProps = {
  children: ReactNode
  maxTilt?: number
  className?: string
}

export function TiltCard({
  children,
  maxTilt = tokens.motion.tiltMax,
  className = '',
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const frame = useRef<number | null>(null)
  const reducedMotion = useSceneStore((s) => s.reducedMotion)

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (reducedMotion) return
    if (event.pointerType !== 'mouse') return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    const element = ref.current
    if (!element) return

    const rect = element.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width
    const py = (event.clientY - rect.top) / rect.height

    if (frame.current !== null) cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      const rotateY = (px - 0.5) * maxTilt * 2
      const rotateX = (0.5 - py) * maxTilt * 2
      element.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`
      element.style.setProperty('--tilt-x', `${(px * 100).toFixed(1)}%`)
      element.style.setProperty('--tilt-y', `${(py * 100).toFixed(1)}%`)
    })
  }

  function handlePointerLeave() {
    const element = ref.current
    if (!element) return
    if (frame.current !== null) cancelAnimationFrame(frame.current)
    element.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)'
  }

  const style = {
    transformStyle: 'preserve-3d',
  } as CSSProperties

  return (
    <div
      ref={ref}
      className={`tilt-card ${className}`.trim()}
      style={style}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
    >
      {children}
    </div>
  )
}
