"use client"

import React from "react"
import { motion, useScroll, useTransform, useSpring } from "framer-motion"
import { cn } from "@/lib/utils"

interface BackgroundProps {
    className?: string
    intensity?: "low" | "medium" | "high"
    showOrbits?: boolean
    showGrid?: boolean
    showGrain?: boolean
    hideOnMobile?: boolean
}

export function BackgroundSystem({
    className,
    intensity = "medium",
    showOrbits = true,
    showGrid = true,
    showGrain = true,
    hideOnMobile = false,
}: BackgroundProps) {
    const opacity =
        intensity === "low" ? 0.3 : intensity === "medium" ? 0.5 : 0.8

    return (
        <div
            className={cn(
                "fixed inset-0 -z-50 overflow-hidden pointer-events-none select-none h-full w-full bg-background",
                hideOnMobile && "hidden md:block",
                className
            )}
        >
            {/* 1. Gradient Mesh Layer (Slow moving) */}
            <GradientMesh opacity={opacity} />

            {/* 2. Energy Grid Layer (Faint dotted grid + radial vignette) */}
            {showGrid && <EnergyGrid opacity={opacity * 0.5} />}

            {/* 3. Accent Orbits (Elliptical SVG strokes) */}
            {showOrbits && <AccentOrbits opacity={opacity} />}

            {/* 4. Grain Layer (Noise texture) */}
            {showGrain && <GrainOverlay opacity={0.03} />}
        </div>
    )
}

function GradientMesh({ opacity }: { opacity: number }) {
    return (
        <div className="absolute inset-0 w-full h-full opacity-[var(--mesh-opacity)]" style={{ "--mesh-opacity": opacity } as React.CSSProperties}>
            <motion.div
                animate={{
                    scale: [1, 1.1, 1],
                    opacity: [0.3, 0.5, 0.3],
                }}
                transition={{
                    duration: 10,
                    repeat: Infinity,
                    ease: "linear",
                }}
                className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/20 blur-[120px] rounded-full mix-blend-multiply dark:mix-blend-screen"
            />
            <motion.div
                animate={{
                    x: [0, 50, 0],
                    y: [0, -50, 0],
                }}
                transition={{
                    duration: 15,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
                className="absolute top-[10%] right-[-10%] w-[40%] h-[60%] bg-accent/15 blur-[130px] rounded-full mix-blend-multiply dark:mix-blend-screen"
            />
            <motion.div
                animate={{
                    scale: [1, 1.2, 1],
                }}
                transition={{
                    duration: 20,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
                className="absolute bottom-[-10%] left-[20%] w-[40%] h-[40%] bg-info/15 blur-[100px] rounded-full mix-blend-multiply dark:mix-blend-screen"
            />
        </div>
    )
}

function EnergyGrid({ opacity }: { opacity: number }) {
    return (
        <div
            className="absolute inset-0 w-full h-full"
            style={{ opacity }}
        >
            {/* Grid Pattern */}
            <div
                className="absolute inset-0 w-full h-full"
                style={{
                    backgroundImage: `radial-gradient(circle at center, var(--color-foreground) 1px, transparent 1px)`,
                    backgroundSize: '40px 40px',
                    opacity: 0.1
                }}
            />
            {/* Radial Vignette */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,var(--color-background)_100%)] opacity-80" />
        </div>
    )
}

function AccentOrbits({ opacity }: { opacity: number }) {
    return (
        <div className="absolute inset-0 w-full h-full overflow-hidden opacity-[var(--orbit-opacity)]" style={{ "--orbit-opacity": opacity } as React.CSSProperties}>
            <svg className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] max-w-none pointer-events-none">
                <motion.ellipse
                    cx="50%"
                    cy="50%"
                    rx="40%"
                    ry="25%"
                    fill="none"
                    stroke="var(--color-primary)"
                    strokeWidth="1"
                    strokeDasharray="10 20"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
                    className="opacity-20"
                />
                <motion.ellipse
                    cx="50%"
                    cy="50%"
                    rx="30%"
                    ry="40%"
                    fill="none"
                    stroke="var(--color-accent)"
                    strokeWidth="1"
                    animate={{ rotate: -360 }}
                    transition={{ duration: 80, repeat: Infinity, ease: "linear" }}
                    className="opacity-15"
                />
            </svg>
        </div>
    )
}

function GrainOverlay({ opacity }: { opacity: number }) {
    return (
        <div
            className="absolute inset-0 pointer-events-none mix-blend-overlay"
            style={{
                opacity,
                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
            }}
        />
    )
}

export function ScrollDepthGlow() {
    const { scrollY } = useScroll()
    const opacity = useTransform(scrollY, [0, 100], [0, 1])
    const opacitySpring = useSpring(opacity, { stiffness: 100, damping: 20 })

    return (
        <motion.div
            style={{ opacity: opacitySpring }}
            className="fixed top-0 left-0 right-0 h-16 bg-background/80 backdrop-blur-md border-b border-border/50 z-40 pointer-events-none"
        />
    )
}
