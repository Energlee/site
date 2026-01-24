import { cn } from "@/lib/utils"
import { Activity, FileText, MapPin, Zap } from "lucide-react"

interface ActivityItemProps {
    type: "update" | "upload" | "alert" | "milestone"
    content: React.ReactNode
    timeAgo: string
    className?: string
}

export function ActivityItem({ type, content, timeAgo, className }: ActivityItemProps) {
    const Icon = {
        update: Activity,
        upload: FileText,
        alert: Zap,
        milestone: MapPin,
    }[type]

    const colorClass = {
        update: "text-blue-500 bg-blue-500/10",
        upload: "text-slate-500 bg-slate-500/10",
        alert: "text-amber-500 bg-amber-500/10",
        milestone: "text-green-500 bg-green-500/10",
    }[type]

    return (
        <div className={cn("flex gap-3 py-3 items-start", className)}>
            <div className={cn("mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full", colorClass)}>
                <Icon className="h-4 w-4" />
            </div>
            <div className="flex-1 space-y-1">
                <p className="text-sm text-foreground leading-snug">{content}</p>
                <p className="text-xs text-muted-foreground">{timeAgo}</p>
            </div>
        </div>
    )
}
