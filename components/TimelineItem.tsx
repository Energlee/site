import { cn } from "@/lib/utils";

interface TimelineItemProps {
    title: string;
    date: string;
    description?: string;
    status?: "completed" | "active" | "pending";
    isLast?: boolean;
}

export function TimelineItem({ title, date, description, status = "pending", isLast }: TimelineItemProps) {
    return (
        <div className="relative pb-8">
            {!isLast && (
                <span
                    className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-slate-200"
                    aria-hidden="true"
                />
            )}
            <div className="relative flex space-x-3">
                <div>
                    <span className={cn(
                        "h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white",
                        {
                            "bg-green-500": status === "completed",
                            "bg-blue-500": status === "active",
                            "bg-slate-200": status === "pending",
                        }
                    )}>
                        {/* Icon placeholder */}
                        <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            {status === "completed" ? (
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            ) : (
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            )}
                        </svg>
                    </span>
                </div>
                <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                    <div>
                        <p className="text-sm font-medium text-slate-900">{title}</p>
                        {description && <p className="text-sm text-slate-500 mt-0.5">{description}</p>}
                    </div>
                    <div className="whitespace-nowrap text-right text-sm text-slate-500">
                        <time dateTime={date}>{date}</time>
                    </div>
                </div>
            </div>
        </div>
    );
}
