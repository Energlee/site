"use client"

import { Card } from "@/components/ui/Card"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { ChevronRight } from "lucide-react"

interface ListCardProps {
    title: string
    subtitle?: string
    meta?: React.ReactNode
    badge?: React.ReactNode
    selected?: boolean
    onClick?: () => void
    className?: string
}

export function ListCard({
    title,
    subtitle,
    meta,
    badge,
    selected,
    onClick,
    className,
}: ListCardProps) {
    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={onClick}
        >
            <Card
                className={cn(
                    "group flex items-center p-4 cursor-pointer transition-colors border-l-4",
                    selected
                        ? "border-l-primary bg-primary/5 ring-1 ring-primary/20"
                        : "border-l-transparent hover:border-l-muted-foreground/30 hover:bg-secondary/30",
                    className
                )}
            >
                <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                        <h4 className={cn("font-medium leading-none", selected && "text-primary")}>
                            {title}
                        </h4>
                        {badge && <div className="ml-2">{badge}</div>}
                    </div>
                    {subtitle && <p className="text-sm text-muted-foreground line-clamp-1">{subtitle}</p>}
                    {meta && <div className="text-xs text-muted-foreground mt-2 flex items-center gap-2">{meta}</div>}
                </div>
                <ChevronRight
                    className={cn(
                        "ml-4 h-4 w-4 text-muted-foreground transition-transform opacity-0 group-hover:opacity-100",
                        selected && "opacity-100 text-primary"
                    )}
                />
            </Card>
        </motion.div>
    )
}
