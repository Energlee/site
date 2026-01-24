import { ReactNode } from "react";

export function Dialog({ open, children }: { open?: boolean; children: ReactNode }) {
    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="relative w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl animate-in zoom-in-95 duration-200 sm:rounded-2xl">
                {children}
            </div>
        </div>
    );
}

export function DialogHeader({ children }: { children: ReactNode }) {
    return <div className="mb-4 space-y-1.5 text-center sm:text-left">{children}</div>;
}

export function DialogTitle({ children }: { children: ReactNode }) {
    return <h2 className="text-lg font-semibold leading-none tracking-tight text-slate-900">{children}</h2>;
}

export function DialogDescription({ children }: { children: ReactNode }) {
    return <p className="text-sm text-slate-500">{children}</p>;
}
