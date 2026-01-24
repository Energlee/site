"use client"

import { Button } from "@/components/ui/Button"
import { ListCard } from "@/components/ui/list-card"
import { Badge } from "@/components/ui/Badge"
import { Input } from "@/components/ui/Input"
import { Search, Filter, MapPin, Calendar, Activity } from "lucide-react"

export default function ProjectsPage() {
    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground">Projects</h2>
                    <p className="text-muted-foreground mt-1">Manage and monitor energy infrastructure.</p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="relative w-full md:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Search projects..." className="pl-9" />
                    </div>
                    <Button variant="outline" size="icon">
                        <Filter className="h-4 w-4" />
                    </Button>
                </div>
            </header>

            <div className="flex gap-2 pb-2 overflow-x-auto">
                <Badge variant="default" className="bg-primary/10 text-primary hover:bg-primary/20 border-primary/20 cursor-pointer">
                    All Projects
                </Badge>
                <Badge variant="outline" className="cursor-pointer hover:bg-secondary">
                    Planning
                </Badge>
                <Badge variant="outline" className="cursor-pointer hover:bg-secondary">
                    Construction
                </Badge>
                <Badge variant="outline" className="cursor-pointer hover:bg-secondary">
                    Operational
                </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                    <ListCard
                        key={i}
                        title={`Solar Array Project ${String.fromCharCode(64 + i)}`}
                        subtitle="Community owned photovoltaic system"
                        badge={
                            i % 2 === 0
                                ? <Badge variant="success">Operational</Badge>
                                : <Badge variant="warning">Planning</Badge>
                        }
                        meta={
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> Zone {i}</span>
                                <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> 2024</span>
                                <span className="flex items-center gap-1"><Activity className="h-3 w-3" /> {(i * 2.5).toFixed(1)} MW</span>
                            </div>
                        }
                    />
                ))}
            </div>
        </div>
    );
}
