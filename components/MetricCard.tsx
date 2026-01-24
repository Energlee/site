import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

interface MetricCardProps {
    title: string;
    value: string | number;
    description?: string;
    trend?: {
        value: number;
        direction: "up" | "down" | "neutral";
    };
    icon?: React.ReactNode;
    className?: string;
}

export function MetricCard({ title, value, description, trend, icon, className }: MetricCardProps) {
    return (
        <Card className={cn("overflow-hidden", className)}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-500">
                    {title}
                </CardTitle>
                {icon && <div className="text-slate-400">{icon}</div>}
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-slate-900">{value}</div>
                {(description || trend) && (
                    <div className="flex items-center text-xs text-slate-500 mt-1">
                        {trend && (
                            <span className={cn(
                                "font-medium mr-1",
                                trend.direction === "up" ? "text-green-600" :
                                    trend.direction === "down" ? "text-red-600" : "text-slate-500"
                            )}>
                                {trend.direction === "up" ? "↑" : trend.direction === "down" ? "↓" : "→"} {Math.abs(trend.value)}%
                            </span>
                        )}
                        {description && <span>{description}</span>}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
