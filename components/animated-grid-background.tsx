'use client'

import { useEffect, useRef } from 'react'

export function AnimatedGridBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationFrameId: number

    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    const drawGrid = (time: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      const gridSize = 50
      const cols = Math.ceil(canvas.width / gridSize) + 1
      const rows = Math.ceil(canvas.height / gridSize) + 1
      
      // Grid animation offset
      const offsetX = (time * 0.02) % gridSize
      const offsetY = (time * 0.015) % gridSize

      ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--border').trim()
      ctx.lineWidth = 1
      ctx.globalAlpha = 0.3

      // Draw vertical lines
      for (let i = 0; i < cols; i++) {
        const x = i * gridSize - offsetX
        
        // Create a pulsing effect
        const pulse = Math.sin(time * 0.003 + i * 0.1) * 0.2 + 0.8
        ctx.globalAlpha = 0.3 * pulse
        
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, canvas.height)
        ctx.stroke()
      }

      // Draw horizontal lines
      for (let i = 0; i < rows; i++) {
        const y = i * gridSize - offsetY
        
        // Create a pulsing effect
        const pulse = Math.sin(time * 0.003 + i * 0.1) * 0.2 + 0.8
        ctx.globalAlpha = 0.3 * pulse
        
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(canvas.width, y)
        ctx.stroke()
      }

      // Add some animated dots at intersections
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()
      
      for (let i = 0; i < cols; i += 3) {
        for (let j = 0; j < rows; j += 3) {
          const x = i * gridSize - offsetX
          const y = j * gridSize - offsetY
          
          // Animated dot size
          const dotPulse = Math.sin(time * 0.005 + i * 0.2 + j * 0.15) * 0.5 + 0.5
          const dotSize = 1 + dotPulse * 1.5
          
          ctx.globalAlpha = 0.6 * dotPulse
          ctx.beginPath()
          ctx.arc(x, y, dotSize, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }

    const animate = (time: number) => {
      drawGrid(time)
      animationFrameId = requestAnimationFrame(animate)
    }

    resizeCanvas()
    animate(0)

    const handleResize = () => {
      resizeCanvas()
    }

    window.addEventListener('resize', handleResize)

    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ background: 'transparent' }}
    />
  )
}