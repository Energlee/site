"use client"

import { Button } from "@/components/ui/Button"
import { MetricCard } from "@/components/ui/metric-card"
import { ChartCard } from "@/components/ui/chart-card"
import { MapView } from "@/components/ui/map-kit"
import { ActivityItem } from "@/components/ui/activity-item"
import { ListCard } from "@/components/ui/list-card"
import { Zap, Activity, Leaf, Coins, Plus } from "lucide-react"

export default function Home() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h2>
          <p className="text-muted-foreground mt-1">Overview of civic energy projects and impact.</p>
        </div>
        <Button size="lg" className="shadow-lg shadow-primary/20">
          <Plus className="mr-2 h-4 w-4" /> New Project
        </Button>
      </header>

      {/* Metrics Row */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Capacity"
          value="12.5 MW"
          delta={{ value: "12%", positive: true }}
          icon={Zap}
          accentColor="primary"
        />
        <MetricCard
          title="Active Projects"
          value="24"
          delta={{ value: "4", positive: true }}
          icon={Activity}
          accentColor="info"
        />
        <MetricCard
          title="Carbon Offset"
          value="850 t"
          delta={{ value: "8%", positive: true }}
          icon={Leaf}
          accentColor="accent"
        />
        <MetricCard
          title="Community Funds"
          value="$1.2M"
          delta={{ value: "0%", neutral: true }}
          icon={Coins}
          accentColor="accent" // Using accent/Sun for money
        />
      </div>

      <div className="grid gap-6 md:grid-cols-7">
        {/* Regional Impact Map */}
        <ChartCard
          title="Regional Impact"
          description="Active energy nodes and coverage"
          className="md:col-span-4 lg:col-span-5 min-h-[500px]"
        >
          <MapView
            className="w-full h-full min-h-[400px]"
          />
        </ChartCard>

        {/* Recent Activity Rail */}
        <div className="md:col-span-3 lg:col-span-2 space-y-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold tracking-tight">Recent Activity</h3>
            <div className="space-y-0 relative border-l border-border/50 ml-3 pl-6">
              <ActivityItem
                type="milestone"
                content={<span className="font-medium">Solar Array A connected to grid</span>}
                timeAgo="2h ago"
              />
              <ActivityItem
                type="update"
                content={<span>Maintenance scheduled for <b>Wind Farm B</b></span>}
                timeAgo="5h ago"
              />
              <ActivityItem
                type="alert"
                content="Proposal #124 pending community vote"
                timeAgo="1d ago"
              />
              <ActivityItem
                type="upload"
                content="Quarterly impact report uploaded"
                timeAgo="2d ago"
              />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold tracking-tight">System Status</h3>
            <ListCard
              title="Grid Operational"
              subtitle="All systems normal"
              badge={<span className="relative flex h-2.5 w-2.5 ml-auto"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span></span>}
              className="bg-emerald-500/5 border-emerald-500/20"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
