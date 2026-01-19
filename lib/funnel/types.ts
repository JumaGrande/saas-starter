export interface FunnelResponse {
  executive_summary: {
    goal: string;
    target_audience: string;
    time_horizon: string;
  };
  funnel_overview: {
    items: {
      stage: "TOFU" | "MOFU" | "BOFU";
      objective: string;
      channels: string[];
      content_types: string[];
    }[];
  };
  channel_strategy: {
    items: {
      channel: string;
      actions: string[];
      expected_results: string[];
    }[];
  };
  content_plan: {
    items: {
      content_type: string;
      elements: string[];
      example: string;
    }[];
  };
  action_plan: {
    items: {
      week: number;
      focus: string;
      days: {
        day_range: string;
        actions: string[];
      }[];
    }[];
  };
  metrics: {
    items: {
      metric: string;
      target: string;
      timeframe: string;
    }[];
  };
  quick_wins: {
    items: {
      action: string;
      impact: string;
      effort: "Low" | "Medium" | "High";
    }[];
  };
}
