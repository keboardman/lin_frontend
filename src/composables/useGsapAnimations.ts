import { gsap } from 'gsap'

export function useGsapAnimations() {
  // ── Fireworks 烟花 ──────────────────────────────────────────────
  function playFireworks(canvas: HTMLCanvasElement, onDone: () => void) {
    const ctx = canvas.getContext('2d')!
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const COLORS = ['#ff6b9d', '#c44dff', '#ffd166', '#06d6a0', '#118ab2', '#ef476f', '#ffd700']
    const particles: {
      x: number; y: number; vx: number; vy: number
      alpha: number; color: string; radius: number
    }[] = []

    // Create 6 burst points
    const bursts = [
      { x: canvas.width * 0.2, y: canvas.height * 0.3 },
      { x: canvas.width * 0.5, y: canvas.height * 0.2 },
      { x: canvas.width * 0.8, y: canvas.height * 0.35 },
      { x: canvas.width * 0.35, y: canvas.height * 0.55 },
      { x: canvas.width * 0.65, y: canvas.height * 0.45 },
    ]

    bursts.forEach((b, i) => {
      setTimeout(() => {
        const count = 80
        for (let j = 0; j < count; j++) {
          const angle = (j / count) * Math.PI * 2
          const speed = 2 + Math.random() * 5
          particles.push({
            x: b.x, y: b.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: 1,
            color: COLORS[Math.floor(Math.random() * COLORS.length)],
            radius: 2 + Math.random() * 3
          })
        }
      }, i * 350)
    })

    const obj = { t: 0 }
    gsap.to(obj, {
      t: 1,
      duration: 3,
      ease: 'none',
      onUpdate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i]
          p.x += p.vx
          p.y += p.vy
          p.vy += 0.08  // gravity
          p.alpha -= 0.012
          if (p.alpha <= 0) { particles.splice(i, 1); continue }
          ctx.save()
          ctx.globalAlpha = p.alpha
          ctx.fillStyle = p.color
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        }
      },
      onComplete() {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        onDone()
      }
    })
  }

  // ── Lightning 闪电 ──────────────────────────────────────────────
  function playLightning(canvas: HTMLCanvasElement, onDone: () => void) {
    const ctx = canvas.getContext('2d')!
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    function bolt(x1: number, y1: number, x2: number, y2: number, depth: number): [number, number][] {
      if (depth === 0) return [[x1, y1], [x2, y2]]
      const mx = (x1 + x2) / 2 + (Math.random() - 0.5) * 80
      const my = (y1 + y2) / 2 + (Math.random() - 0.5) * 40
      return [...bolt(x1, y1, mx, my, depth - 1), ...bolt(mx, my, x2, y2, depth - 1)]
    }

    const bolts = Array.from({ length: 4 }, () => {
      const sx = Math.random() * canvas.width
      return bolt(sx, 0, sx + (Math.random() - 0.5) * 200, canvas.height * 0.7, 5)
    })

    let flash = 0
    const obj = { t: 0 }
    gsap.to(obj, {
      t: 1,
      duration: 2,
      ease: 'none',
      onUpdate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        flash += 0.15
        const alpha = Math.abs(Math.sin(flash)) * 0.9 + 0.1
        bolts.forEach(pts => {
          ctx.save()
          ctx.strokeStyle = `rgba(200, 200, 255, ${alpha})`
          ctx.shadowColor = '#aaaaff'
          ctx.shadowBlur = 20
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.moveTo(pts[0][0], pts[0][1])
          pts.slice(1).forEach(([x, y]) => ctx.lineTo(x, y))
          ctx.stroke()
          // glow core
          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.8})`
          ctx.lineWidth = 1
          ctx.shadowBlur = 5
          ctx.beginPath()
          ctx.moveTo(pts[0][0], pts[0][1])
          pts.slice(1).forEach(([x, y]) => ctx.lineTo(x, y))
          ctx.stroke()
          ctx.restore()
        })
      },
      onComplete() {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        onDone()
      }
    })
  }

  // ── Watering 浇水 ──────────────────────────────────────────────
  function playWatering(canvas: HTMLCanvasElement, onDone: () => void) {
    const ctx = canvas.getContext('2d')!
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const drops: {
      x: number; y: number; vy: number
      alpha: number; radius: number; bounces: number
    }[] = []

    // Spawn drops from top at intervals
    let spawnCount = 0
    const spawnInterval = setInterval(() => {
      if (spawnCount >= 120) { clearInterval(spawnInterval); return }
      const count = 5
      for (let i = 0; i < count; i++) {
        drops.push({
          x: Math.random() * canvas.width,
          y: -10,
          vy: 3 + Math.random() * 4,
          alpha: 0.7 + Math.random() * 0.3,
          radius: 3 + Math.random() * 4,
          bounces: 0
        })
        spawnCount++
      }
    }, 80)

    const obj = { t: 0 }
    gsap.to(obj, {
      t: 1,
      duration: 3.5,
      ease: 'none',
      onUpdate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        for (let i = drops.length - 1; i >= 0; i--) {
          const d = drops[i]
          d.y += d.vy
          d.vy += 0.2  // gravity

          if (d.y > canvas.height * 0.85) {
            if (d.bounces < 2) {
              d.vy = -d.vy * 0.4
              d.bounces++
            } else {
              d.alpha -= 0.04
            }
          }
          if (d.alpha <= 0) { drops.splice(i, 1); continue }

          ctx.save()
          ctx.globalAlpha = d.alpha
          // Teardrop shape
          ctx.fillStyle = '#60b8ff'
          ctx.shadowColor = '#4facfe'
          ctx.shadowBlur = 8
          ctx.beginPath()
          ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        }
      },
      onComplete() {
        clearInterval(spawnInterval)
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        onDone()
      }
    })
  }

  // ── Heart Rain 爱心雨 ──────────────────────────────────────────
  function playHeartRain(canvas: HTMLCanvasElement, onDone: () => void) {
    const ctx = canvas.getContext('2d')!
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const HEART_COLORS = ['#ff6b9d', '#ff85a1', '#c44dff', '#ff4f81', '#ff9ebc', '#e040fb']

    const hearts: {
      x: number; y: number; vy: number; vx: number
      size: number; alpha: number; rot: number; rotSpeed: number; color: string
    }[] = []

    function drawHeart(x: number, y: number, size: number, rot: number, alpha: number, color: string) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.globalAlpha = alpha
      ctx.fillStyle = color
      ctx.shadowColor = color
      ctx.shadowBlur = 10
      ctx.beginPath()
      const s = size * 0.06
      ctx.moveTo(0, -size * 0.2)
      ctx.bezierCurveTo(size * 0.5, -size * 0.6, size * 1.0, size * 0.0, 0, size * 0.6)
      ctx.bezierCurveTo(-size * 1.0, size * 0.0, -size * 0.5, -size * 0.6, 0, -size * 0.2)
      ctx.fill()
      ctx.restore()
    }

    let spawnCount = 0
    const spawnInterval = setInterval(() => {
      if (spawnCount >= 60) { clearInterval(spawnInterval); return }
      hearts.push({
        x: Math.random() * canvas.width,
        y: -30,
        vy: 0.8 + Math.random() * 1.5,
        vx: (Math.random() - 0.5) * 0.8,
        size: 16 + Math.random() * 24,
        alpha: 0.6 + Math.random() * 0.4,
        rot: (Math.random() - 0.5) * 0.5,
        rotSpeed: (Math.random() - 0.5) * 0.02,
        color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)]
      })
      spawnCount++
    }, 120)

    const obj = { t: 0 }
    gsap.to(obj, {
      t: 1,
      duration: 5,
      ease: 'none',
      onUpdate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        for (let i = hearts.length - 1; i >= 0; i--) {
          const h = hearts[i]
          h.y += h.vy
          h.x += h.vx
          h.rot += h.rotSpeed
          if (h.y > canvas.height + 50) {
            h.alpha -= 0.02
          }
          if (h.alpha <= 0) { hearts.splice(i, 1); continue }
          drawHeart(h.x, h.y, h.size, h.rot, h.alpha, h.color)
        }
      },
      onComplete() {
        clearInterval(spawnInterval)
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        onDone()
      }
    })
  }

  return { playFireworks, playLightning, playWatering, playHeartRain }
}
