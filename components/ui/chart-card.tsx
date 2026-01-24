"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
// Note: We might need a real Select component wrapper later, using generic div for now as placeholders if Select is not fully implemented in UI folder

interface ChartCardProps {
    title: string
    description?: string
    periods?: string[]
    onPeriodChange?: (period: string) => void
    children: React.ReactNode
    className?: string
    footer?: React.ReactNode
}

export function ChartCard({
    title,
    description,
    periods,
    onPeriodChange,
    children,
    className,
    footer,
}: ChartCardProps) {
    return (
        <Card className={cn("flex flex-col overflow-hidden", className)}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="space-y-1">
                    <CardTitle className="text-base font-semibold">{title}</CardTitle>
                    {description && <CardDescription>{description}</CardDescription>}
                </div>
                {periods && (
                    <div className="flex items-center space-x-2">
                        {/* TODO: Implement formal Select component. Using simple buttons for now to avoid dependency hell if Select primitive isn't ready */}
                        <div className="flex bg-secondary/50 rounded-md p-1">
                            {periods.map(p => (
                                <button
                                    key={p}
                                    onClick={() => onPeriodChange?.(p)}
                                    className="px-2 py-1 text-xs font-medium rounded hover:bg-background transition-colors"
                                >
                                    {p}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </CardHeader>
            <CardContent className="flex-1">
                <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="h-full w-full"
                >
                    {children}
                </motion.div>
            </CardContent>
            {footer && (
                <div className="border-t bg-muted/20 p-4 text-xs text-muted-foreground">
                    {footer}
                </div>
            )}
        </Card>
    )
}
