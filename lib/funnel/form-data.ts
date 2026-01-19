export type QuestionType = "textarea" | "select" | "multiselect";

export interface Question {
  id: string;
  label: string;
  type: QuestionType;
  placeholder?: string;
  options?: string[];
  required: boolean;
}

export interface Step {
  id: string;
  title: string;
  description: string;
  questions: Question[];
}

export interface FormData {
  [key: string]: string | string[];
}

export const funnelFormSteps: Step[] = [
  {
    id: "project_context",
    title: "Project Context",
    description: "Basic information about your project",
    questions: [
      {
        id: "project_description",
        label: "How would you describe your project in one sentence?",
        type: "textarea",
        placeholder: "e.g. A SaaS that turns Airtable data into embeddable widgets",
        required: true,
      },
      {
        id: "project_stage",
        label: "What stage is your project in?",
        type: "select",
        options: [
          "Idea",
          "MVP",
          "Launched – no users",
          "Launched – early users",
          "Revenue generating",
        ],
        required: true,
      },
      {
        id: "product_type",
        label: "What type of product is it?",
        type: "select",
        options: [
          "SaaS",
          "Mobile App",
          "Marketplace",
          "Info product / Course",
          "Newsletter",
          "Community",
          "Other",
        ],
        required: true,
      },
    ],
  },
  {
    id: "target_audience",
    title: "Target Audience",
    description: "Who this product is for",
    questions: [
      {
        id: "ideal_user",
        label: "Describe your ideal user",
        type: "textarea",
        placeholder: "e.g. Indie hackers building micro SaaS products",
        required: true,
      },
      {
        id: "user_experience_level",
        label: "User experience level",
        type: "select",
        options: ["Beginner", "Intermediate", "Advanced"],
        required: true,
      },
      {
        id: "user_channels",
        label: "Where does your audience spend time?",
        type: "multiselect",
        options: [
          "Twitter / X",
          "Reddit",
          "Indie Hackers",
          "LinkedIn",
          "TikTok",
          "Instagram",
          "YouTube",
          "Slack / Discord communities",
          "Google / SEO",
        ],
        required: true,
      },
      {
        id: "primary_language",
        label: "Primary audience language",
        type: "select",
        options: ["English", "Spanish", "Both"],
        required: true,
      },
    ],
  },
  {
    id: "problem_value",
    title: "Problem & Value Proposition",
    description: "What problem you solve and why it matters",
    questions: [
      {
        id: "main_problem",
        label: "What main problem does your product solve?",
        type: "textarea",
        required: true,
      },
      {
        id: "key_differentiator",
        label: "What makes your solution better or different?",
        type: "multiselect",
        options: [
          "Faster",
          "Cheaper",
          "Simpler",
          "More flexible",
          "Highly niche-focused",
        ],
        required: true,
      },
      {
        id: "current_alternative",
        label: "What does the user do today without your product?",
        type: "select",
        options: [
          "Manual solution",
          "Competitor tool",
          "Nothing / lives with the problem",
        ],
        required: true,
      },
    ],
  },
  {
    id: "business_model",
    title: "Business Model",
    description: "How the product makes money",
    questions: [
      {
        id: "monetization_model",
        label: "How do you plan to monetize?",
        type: "select",
        options: [
          "Free + Paid",
          "Monthly subscription",
          "One-time payment",
          "Credits-based",
          "Lifetime deal",
          "Not defined yet",
        ],
        required: true,
      },
      {
        id: "pricing_range",
        label: "Approximate pricing",
        type: "select",
        options: [
          "Free",
          "< $10 / month",
          "$10–30 / month",
          "$30–100 / month",
          "Enterprise pricing",
        ],
        required: false,
      },
      {
        id: "success_action",
        label: "What action defines success?",
        type: "select",
        options: [
          "User registration",
          "Feature activation",
          "Create first project",
          "First payment",
        ],
        required: true,
      },
    ],
  },
  {
    id: "channels_constraints",
    title: "Channels & Constraints",
    description: "Resources and limits",
    questions: [
      {
        id: "allowed_channels",
        label: "Which channels are you willing to use?",
        type: "multiselect",
        options: [
          "Organic content",
          "Social media",
          "SEO",
          "Communities",
          "Paid ads",
          "Cold email",
          "Partnerships",
        ],
        required: true,
      },
      {
        id: "time_commitment",
        label: "How much time can you dedicate to marketing?",
        type: "select",
        options: [
          "< 1 hour/day",
          "1–2 hours/day",
          "5 hours/week",
          "Full time",
        ],
        required: true,
      },
      {
        id: "existing_assets",
        label: "Do you already have any assets?",
        type: "multiselect",
        options: [
          "Landing page",
          "Email list",
          "Social media audience",
          "Community",
          "None",
        ],
        required: false,
      },
    ],
  },
  {
    id: "funnel_goal",
    title: "Funnel Goal",
    description: "What you want this funnel to achieve",
    questions: [
      {
        id: "primary_goal",
        label: "Main objective of this funnel",
        type: "select",
        options: [
          "Get first users",
          "Collect feedback",
          "Generate revenue",
          "Grow traffic",
          "Build an email list",
        ],
        required: true,
      },
      {
        id: "time_horizon",
        label: "Time horizon",
        type: "select",
        options: ["7 days", "30 days", "90 days"],
        required: true,
      },
    ],
  },
  {
    id: "output_preferences",
    title: "Output Preferences",
    description: "How detailed the funnel should be",
    questions: [
      {
        id: "detail_level",
        label: "Desired level of detail",
        type: "select",
        options: [
          "High-level strategy",
          "Step-by-step plan",
          "With copy examples",
          "With weekly calendar",
        ],
        required: true,
      },
      {
        id: "include_elements",
        label: "What should the funnel include?",
        type: "multiselect",
        options: [
          "Content ideas",
          "Post / tweet examples",
          "Landing page structure",
          "CTAs per stage",
          "Metrics to track",
        ],
        required: true,
      },
    ],
  },
];
