import { cn } from "@/lib/utils"
import { Check, Circle } from "lucide-react"

interface TimelineItemProps {
    title: React.ReactNode
    description?: React.ReactNode
    date: string
    status?: "completed" | "current" | "pending"
    isLast?: boolean
}

export function TimelineItem({
    title,
    description,
    date,
    status = "pending",
    isLast = false,
}: TimelineItemProps) {
    return (
        <div className="relative pl-6 pb-6 last:pb-0">
            {/* Connector Line */}
            {!isLast && (
                <div className="absolute left-[9px] top-6 bottom-0 w-px bg-border group-last:hidden" />
            )}

            {/* Dot */}
            <div
                className={cn(
                    "absolute left-0 top-1.5 flex h-5 w-5 items-center justify-center rounded-full border bg-background ring-4 ring-background transition-colors",
                    status === "completed" && "border-primary bg-primary text-primary-foreground",
                    status === "current" && "border-primary ring-primary/20",
                    status === "pending" && "border-muted-foreground/30"
                )}
            >
                {status === "completed" ? (
                    <Check className="h-3 w-3" />
                ) : (
                    <Circle className={cn("h-2 w-2 fill-current", status === "current" ? "text-primary" : "text-transparent")} />
                )}
            </div>

            {/* Content */}
            <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                    <p className="text-sm font-medium leading-none">{title}</p>
                    <span className="text-xs text-muted-foreground">{date}</span>
                </div>
                {description && (
                    <p className="text-sm text-muted-foreground text-pretty">
                        {description}
                    </p>
                )}
            </div>
        </div>
    )
}
