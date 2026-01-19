"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Target, Users, Megaphone, FileText, Calendar, BarChart3, Zap } from "lucide-react";
import { FunnelResponse } from "@/lib/funnel/types";
import { cn } from "@/lib/utils";

interface FunnelContentProps {
  result: FunnelResponse;
}

const effortColor = (effort: string) => {
  switch (effort) {
    case "Low": return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
    case "Medium": return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400";
    case "High": return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
    default: return "bg-gray-100 text-gray-700";
  }
};

const stageColor = (stage: string) => {
  switch (stage) {
    case "TOFU": return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";
    case "MOFU": return "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400";
    case "BOFU": return "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400";
    default: return "bg-gray-100 text-gray-700";
  }
};

export default function FunnelContent({ result }: FunnelContentProps) {
  return (
    <div className="space-y-6">
      {/* Executive Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-orange-500" />
            Executive Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground">Goal</p>
              <p className="font-medium">{result.executive_summary.goal}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Target Audience</p>
              <p className="font-medium">{result.executive_summary.target_audience}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Time Horizon</p>
              <p className="font-medium">{result.executive_summary.time_horizon}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Funnel Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-orange-500" />
            Funnel Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            {result.funnel_overview.items.map((item, index) => (
              <div key={index} className="border rounded-lg p-4">
                <span className={cn("inline-block px-2 py-1 rounded text-xs font-medium mb-2", stageColor(item.stage))}>
                  {item.stage}
                </span>
                <p className="font-medium mb-2">{item.objective}</p>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Channels: {item.channels.join(", ")}</p>
                  <p className="text-xs text-muted-foreground">Content: {item.content_types.join(", ")}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Channel Strategy */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-orange-500" />
            Channel Strategy
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {result.channel_strategy.items.map((item, index) => (
              <div key={index} className="border rounded-lg p-4">
                <h4 className="font-semibold mb-2">{item.channel}</h4>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Actions</p>
                    <ul className="list-disc list-inside text-sm space-y-1">
                      {item.actions.map((action, i) => (
                        <li key={i}>{action}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Expected Results</p>
                    <ul className="list-disc list-inside text-sm space-y-1">
                      {item.expected_results.map((expectedResult, i) => (
                        <li key={i}>{expectedResult}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Content Plan */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-orange-500" />
            Content Plan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {result.content_plan.items.map((item, index) => (
              <div key={index} className="border rounded-lg p-4">
                <h4 className="font-semibold mb-2">{item.content_type}</h4>
                <div className="space-y-2">
                  <div>
                    <p className="text-sm text-muted-foreground">Elements</p>
                    <p className="text-sm">{item.elements.join(", ")}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Example</p>
                    <p className="text-sm italic">"{item.example}"</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Action Plan */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-orange-500" />
            Action Plan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {result.action_plan.items.map((week, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <span className="bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 px-2 py-1 rounded text-sm font-medium">
                    Week {week.week}
                  </span>
                  <span className="font-medium">{week.focus}</span>
                </div>
                <div className="grid gap-2 md:grid-cols-2">
                  {week.days.map((day, i) => (
                    <div key={i} className="bg-gray-50 dark:bg-gray-800 rounded p-3">
                      <p className="text-sm font-medium mb-1">{day.day_range}</p>
                      <ul className="list-disc list-inside text-sm space-y-1">
                        {day.actions.map((action, j) => (
                          <li key={j}>{action}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-orange-500" />
            Key Metrics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            {result.metrics.items.map((item, index) => (
              <div key={index} className="border rounded-lg p-4 text-center">
                <p className="text-sm text-muted-foreground">{item.metric}</p>
                <p className="text-2xl font-bold text-orange-500">{item.target}</p>
                <p className="text-xs text-muted-foreground">{item.timeframe}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Wins */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-orange-500" />
            Quick Wins
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {result.quick_wins.items.map((item, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium">{item.action}</p>
                    <p className="text-sm text-muted-foreground">{item.impact}</p>
                  </div>
                  <span className={cn("px-2 py-1 rounded text-xs font-medium whitespace-nowrap", effortColor(item.effort))}>
                    {item.effort}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
