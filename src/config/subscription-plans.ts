// Centralized subscription plans configuration
export interface SubscriptionPlanConfig {
  id: string;
  name: string;
  priceINR: number;
  priceUSDT: number;
  monthlyQuota: number;
  maxProjects: number;
  features: string[];
  popular?: boolean;
}

export const PLANS: SubscriptionPlanConfig[] = [
  {
    id: 'starter',
    name: 'Starter Plan',
    priceINR: 999,
    priceUSDT: 10,
    monthlyQuota: 30,
    maxProjects: 1,
    features: [
      '30 AI Articles per month',
      '1 Connected WordPress Website / Project',
      'Full SEO & Rank Math Integration',
      'Automated AI Research & Grounding',
      'Featured Thumbnail Generation',
      'Email Support',
    ],
  },
  {
    id: 'pro',
    name: 'Pro Publisher',
    priceINR: 2499,
    priceUSDT: 25,
    monthlyQuota: 100,
    maxProjects: 5,
    features: [
      '100 AI Articles per month',
      'Up to 5 Projects (Separate WordPress Sites)',
      'Custom Prompts & Keywords per Project',
      'Multi-Model AI (Gemini + OpenAI)',
      'Priority Queue Scheduling',
      'Automated Internal Linking',
      'Priority Support',
    ],
    popular: true,
  },
  {
    id: 'agency',
    name: 'Agency Scale',
    priceINR: 6999,
    priceUSDT: 70,
    monthlyQuota: 300,
    maxProjects: 25,
    features: [
      '300 AI Articles per month',
      'Up to 25 Projects / Client Websites',
      'Independent Settings & Prompts per Site',
      'High-Speed Batch Ingestion',
      'Full Access to Prompt Studio Overrides',
      'Custom AI Fine-tuning assistance',
      'Dedicated 1-on-1 Support',
    ],
  },
];

