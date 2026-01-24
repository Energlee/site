import { ReactNode } from "react";
import { cn } from "@/lib/utils";

// Simplified visual tooltip for scaffolding
export function Tooltip({ children, content, className }: { children: ReactNode; content: string; className?: string }) {
    return (
        <div className="group relative inline-block">
            {children}
            <div className={cn(
                "absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50",
                className
            )}>
                {content}
                {/* Arrow */}
                <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-800" />
            </div>
        </div>
    );
}
