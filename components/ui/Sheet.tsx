import { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Sheet({ open, children, side = "right" }: { open?: boolean; children: ReactNode; side?: "left" | "right" }) {
    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className={cn(
                "fixed inset-y-0 z-50 h-full w-3/4  bg-white p-6 shadow-xl transition ease-in-out data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:duration-300 data-[state=open]:duration-500 sm:max-w-sm",
                {
                    "right-0 border-l border-slate-200 slide-in-from-right": side === "right",
                    "left-0 border-r border-slate-200 slide-in-from-left": side === "left",
                }
            )}>
                {children}
            </div>
        </div>
    );
}
