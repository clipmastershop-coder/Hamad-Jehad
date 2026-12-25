import { useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { motion, MotionConfig } from 'motion/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import './style.css'

gsap.registerPlugin(ScrollTrigger, useGSAP)
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const scroll = { p: 0 } // 0 to 1 over the whole page, read inside the 3D scene

// Placeholder: replace with useGLTF('./model.glb')
function Model() {
  const ref = useRef()
  const { width, height } = useThree(s => s.viewport)
  const size = Math.min(width / 3.2, height / 4.2) // fits any screen, above the text
  useFrame((state, dt) => {
    const k = calm ? 1 : 1 - Math.exp(-6 * dt)
    ref.current.rotation.y += (scroll.p * Math.PI * 2 - ref.current.rotation.y) * k
    ref.current.position.x += (Math.sin(scroll.p * Math.PI) * -0.12 * width - ref.current.position.x) * k
  })
  return (
    <mesh ref={ref} rotation-x={0.35} scale={size} position-y={height * 0.12}>
      <torusKnotGeometry args={[0.8, 0.27, 180, 32]} />
      <meshPhysicalMaterial color="#c9ccd1" metalness={0.9} roughness={0.32} />
    </mesh>
  )
}

function App() {
  const main = useRef()
  useEffect(() => {
    if (calm) return
    const lenis = new Lenis()
    const raf = t => lenis.raf(t * 1000)
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    return () => { gsap.ticker.remove(raf); lenis.destroy() }
  }, [])
  useGSAP(() => {
    ScrollTrigger.create({ trigger: main.current, start: 'top top', end: 'bottom bottom', onUpdate: s => { scroll.p = s.progress } })
  }, { scope: main })
  return (
    <MotionConfig reducedMotion="user">
      <div className="stage" aria-hidden="true">
        <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 5], fov: 38 }}>
          <Model />
          <Environment resolution={128}>
            <color attach="background" args={["#8b9097"]} />
            <Lightformer position={[0, 4, 2]} scale={[8, 2, 1]} intensity={3} />
            <Lightformer position={[-4, 1, 2]} rotation-y={1.2} scale={[3, 4, 1]} intensity={2} />
            <Lightformer position={[4, 0, 1]} rotation-y={-1.2} scale={[2, 4, 1]} intensity={1.2} />
          </Environment>
        </Canvas>
      </div>
      <main ref={main}>
        <section><motion.h1 initial={{ y: 30 }} animate={{ y: 0 }} transition={{ duration: 0.7 }}>العنوان الرئيسي</motion.h1></section>
        <section><motion.h2 initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}>القسم الثاني</motion.h2></section>
        <section><motion.h2 initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}>القسم الأخير</motion.h2></section>
      </main>
    </MotionConfig>
  )
}
createRoot(document.getElementById('root')).render(<App />)
