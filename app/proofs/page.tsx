import { auth0 } from "../../lib/auth0";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Search, ExternalLink, ShieldCheck, Clock } from "lucide-react";
import { Card } from "@/components/ui/Card";

export default async function ProofsPage() {
    await auth0.getSession();

    const proofs = [
        { id: "0x123...abc", project: "Solar Array A", type: "Generation", timestamp: "10 mins ago", status: "Verified", hash: "8f7...2a1" },
        { id: "0x456...def", project: "Wind Farm B", type: "Distribution", timestamp: "25 mins ago", status: "Verified", hash: "3b2...9c4" },
        { id: "0x789...ghi", project: "Community Grid", type: "Carbon Offset", timestamp: "1 hour ago", status: "Pending", hash: "1e5...7f0" },
        { id: "0xabc...jkl", project: "Solar Array A", type: "Maintenance", timestamp: "3 hours ago", status: "Verified", hash: "9d8...4e2" },
        { id: "0xdef...mno", project: "Storage Hub 1", type: "Capacity", timestamp: "5 hours ago", status: "Verified", hash: "5a6...1b3" },
    ];

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground">Audit Proofs</h2>
                    <p className="text-muted-foreground mt-1">Immutable Solana records of system activity.</p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="relative w-full md:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Search hash or ID..." className="pl-9" />
                    </div>
                </div>
            </header>

            <Card className="overflow-hidden border-border/50 shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-muted-foreground uppercase bg-secondary/50 border-b border-border/50">
                            <tr>
                                <th className="px-6 py-4 font-medium">Tx Hash</th>
                                <th className="px-6 py-4 font-medium">Project</th>
                                <th className="px-6 py-4 font-medium">Type</th>
                                <th className="px-6 py-4 font-medium">Timestamp</th>
                                <th className="px-6 py-4 font-medium">Status</th>
                                <th className="px-6 py-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/50">
                            {proofs.map((proof) => (
                                <tr key={proof.id} className="bg-card hover:bg-muted/30 transition-colors">
                                    <td className="px-6 py-4 font-mono text-xs text-primary">{proof.id}</td>
                                    <td className="px-6 py-4 font-medium text-foreground">{proof.project}</td>
                                    <td className="px-6 py-4">
                                        <Badge variant="outline" className="font-normal">{proof.type}</Badge>
                                    </td>
                                    <td className="px-6 py-4 text-muted-foreground flex items-center gap-2">
                                        <Clock className="h-3 w-3" /> {proof.timestamp}
                                    </td>
                                    <td className="px-6 py-4">
                                        <Badge variant={proof.status === "Verified" ? "success" : "warning"} className="gap-1">
                                            {proof.status === "Verified" && <ShieldCheck className="h-3 w-3" />}
                                            {proof.status}
                                        </Badge>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                            <ExternalLink className="h-4 w-4 text-muted-foreground" />
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}
