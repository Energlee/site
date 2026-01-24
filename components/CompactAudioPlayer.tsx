import { Button } from "@/components/ui/Button";

export function CompactAudioPlayer() {
    return (
        <div className="fixed bottom-4 right-4 z-40 bg-white border border-slate-200 shadow-lg rounded-full p-2 pr-6 flex items-center gap-3 animate-in slide-in-from-bottom-4 fade-in duration-300">
            <div className="h-10 w-10 bg-slate-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold text-slate-400">♫</span>
            </div>
            <div className="flex flex-col">
                <span className="text-xs font-semibold text-slate-900 leading-tight">Civic Update</span>
                <span className="text-[10px] text-slate-500 leading-tight">02:14 remaining</span>
            </div>
            <div className="flex items-center gap-1 ml-2">
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                    ⏮
                </Button>
                <Button variant="primary" size="icon" className="h-8 w-8 rounded-full shadow-md">
                    ▶
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                    ⏭
                </Button>
            </div>
        </div>
    );
}
