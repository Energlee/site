"use client"

import React, { useState, useEffect } from "react"
import { motion, useScroll, useTransform } from "framer-motion"
import { Bell, Search } from "lucide-react"
import { Input } from "@/components/ui/Input"
import { Button } from "@/components/ui/Button"
import { cn } from "@/lib/utils"

interface TopBarClientProps {
    children: React.ReactNode // Slot for Profile/LoginButton
}

export function TopBarClient({ children }: TopBarClientProps) {
    const { scrollY } = useScroll()
    const [isScrolled, setIsScrolled] = useState(false)
    const isScrolledValue = useTransform(scrollY, (value) => value > 10)

    useEffect(() => {
        return isScrolledValue.on("change", (latest) => {
            setIsScrolled(latest)
        })
    }, [isScrolledValue])

    return (
        <motion.header
            className={cn(
                "fixed top-0 left-64 right-0 z-20 flex items-center justify-between px-6 border-b transition-all duration-300",
                isScrolled
                    ? "h-14 bg-background/80 backdrop-blur-md border-border/50 shadow-sm"
                    : "h-20 bg-transparent border-transparent"
            )}
            initial={false}
        >
            <div className="flex items-center gap-4 flex-1">
                <div className={cn("relative transition-all duration-300", isScrolled ? "w-64" : "w-96")}>
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search..."
                        className={cn(
                            "pl-9 bg-secondary/50 border-transparent focus:bg-background transition-all duration-200 rounded-full",
                            isScrolled ? "h-9 text-xs" : "h-10"
                        )}
                    />
                </div>
            </div>

            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground">
                    <Bell className="h-5 w-5" />
                    <span className="absolute top-2 right-2 h-2 w-2 bg-primary rounded-full animate-pulse border border-background" />
                </Button>
                <div className="h-6 w-px bg-border/50 mx-1" />
                {children}
            </div>
        </motion.header>
    )
}
