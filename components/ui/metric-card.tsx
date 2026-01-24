"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card"
import { Badge } from "@/components/ui/Badge"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { ArrowUpRight, ArrowDownRight, Minus, LucideIcon } from "lucide-react"

interface MetricCardProps {
    title: string
    value: string | number
    icon: LucideIcon
    delta?: {
        value: string
        positive?: boolean
        neutral?: boolean
    }
    trendline?: React.ReactNode // Placeholder for a mini-chart
    accentColor?: "primary" | "accent" | "info" | "destructive"
    className?: string
    onClick?: () => void
}

export function MetricCard({
    title,
    value,
    icon: Icon,
    delta,
    trendline,
    accentColor = "primary",
    className,
    onClick,
}: MetricCardProps) {
    const accentClass = {
        primary: "text-primary bg-primary/10",
        accent: "text-accent bg-accent/10",
        info: "text-info bg-info/10",
        destructive: "text-destructive bg-destructive/10",
    }[accentColor]

    return (
        <motion.div
            whileHover={{ y: -4, transition: { type: "spring", stiffness: 300 } }}
            whileTap={{ scale: 0.98 }}
        >
            <Card
                className={cn(
                    "relative overflow-hidden cursor-pointer transition-all hover:shadow-md",
                    "group",
                    className
                )}
                onClick={onClick}
            >
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                        {title}
                    </CardTitle>
                    <div className={cn("p-2 rounded-full transition-colors group-hover:bg-opacity-20", accentClass)}>
                        <Icon className="h-4 w-4" />
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{value}</div>
                    {delta && (
                        <div className="flex items-center space-x-2 mt-2">
                            <Badge
                                variant={delta.neutral ? "secondary" : delta.positive ? "success" : "destructive"}
                                className={cn("px-1.5 py-0.5")}
                            >
                                {delta.neutral ? <Minus className="h-3 w-3 mr-1" /> :
                                    delta.positive ? <ArrowUpRight className="h-3 w-3 mr-1" /> :
                                        <ArrowDownRight className="h-3 w-3 mr-1" />}
                                {delta.value}
                            </Badge>
                            <p className="text-xs text-muted-foreground">from last period</p>
                        </div>
                    )}
                    {trendline && <div className="mt-4 h-8 w-full opacity-50">{trendline}</div>}

                    {/* Hover Glow Ring Effect */}
                    <div
                        className={cn(
                            "absolute inset-0 rounded-xl ring-2 ring-transparent transition-all duration-500 group-hover:ring-[hsl(var(--primary)/0.2)]",
                            {
                                "group-hover:ring-[hsl(var(--primary)/0.2)]": accentColor === "primary",
                                "group-hover:ring-[hsl(var(--accent)/0.2)]": accentColor === "accent",
                                "group-hover:ring-[hsl(var(--info)/0.2)]": accentColor === "info",
                                "group-hover:ring-[hsl(var(--destructive)/0.2)]": accentColor === "destructive",
                            }
                        )}
                    />
                </CardContent>
            </Card>
        </motion.div>
    )
}
