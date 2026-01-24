"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Separator } from "@radix-ui/react-separator";
import { cn } from "@/lib/utils";
import { Home, Zap, ShieldCheck, Settings } from "lucide-react";

export default function Sidebar() {
    const pathname = usePathname();

    const navItems = [
        { label: "Dashboard", href: "/", icon: Home },
        { label: "Projects", href: "/projects", icon: Zap },
        { label: "Proofs", href: "/proofs", icon: ShieldCheck },
    ];

    const settingsItem = { label: "Settings", href: "/settings", icon: Settings };

    const isActive = (href: string) => pathname === href;

    return (
        <aside className="fixed left-0 top-0 h-full w-64 bg-card/50 backdrop-blur-xl border-r border-border z-30 flex flex-col shadow-[1px_0_20px_0px_rgba(0,0,0,0.05)]">
            <div className="h-16 flex items-center px-6 border-b border-border/50">
                <Link href="/" className="flex items-center gap-2 group">
                    <div className="h-8 w-8 bg-primary/20 text-primary rounded-lg flex items-center justify-center font-bold transition-transform group-hover:scale-105 group-hover:bg-primary/30">
                        E
                    </div>
                    <span className="font-bold text-xl tracking-tight text-foreground">
                        <span className="text-primary">Energ</span>lee
                    </span>
                </Link>
            </div>

            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                <div className="space-y-1">
                    <p className="px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 mt-2">
                        Platform
                    </p>
                    {navItems.map((item) => (
                        <Link key={item.href} href={item.href} className="block relative group">
                            {isActive(item.href) && (
                                <div className="absolute left-0 top-1 bottom-1 w-1 bg-primary rounded-r-full" />
                            )}
                            <Button
                                variant={isActive(item.href) ? "secondary" : "ghost"}
                                className={cn(
                                    "w-full justify-start gap-3 font-medium px-4 transition-all duration-200",
                                    isActive(item.href)
                                        ? "bg-primary/10 text-primary hover:bg-primary/15"
                                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                                )}
                            >
                                <item.icon className={cn("h-4 w-4", isActive(item.href) && "text-primary")} />
                                {item.label}
                            </Button>
                        </Link>
                    ))}
                </div>

                <Separator className="my-4 bg-border/50" />

                <div className="space-y-1">
                    <p className="px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                        System
                    </p>
                    <Link href={settingsItem.href} className="block relative group">
                        {isActive(settingsItem.href) && (
                            <div className="absolute left-0 top-1 bottom-1 w-1 bg-primary rounded-r-full" />
                        )}
                        <Button
                            variant={isActive(settingsItem.href) ? "secondary" : "ghost"}
                            className={cn(
                                "w-full justify-start gap-3 font-medium px-4",
                                isActive(settingsItem.href)
                                    ? "bg-primary/10 text-primary hover:bg-primary/15"
                                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                            )}
                        >
                            <settingsItem.icon className={cn("h-4 w-4", isActive(settingsItem.href) && "text-primary")} />
                            {settingsItem.label}
                        </Button>
                    </Link>
                </div>
            </nav>

            <div className="p-4 border-t border-border/50 bg-secondary/20">
                <div className="rounded-lg bg-card border border-border/50 p-4 shadow-sm">
                    <p className="text-xs font-semibold text-foreground uppercase tracking-wider">System Status</p>
                    <div className="mt-2 flex items-center gap-2">
                        <span className="relative flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                        </span>
                        <span className="text-xs text-muted-foreground font-medium">Operational</span>
                    </div>
                </div>
            </div>
        </aside>
    );
}
