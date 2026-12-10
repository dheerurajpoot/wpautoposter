export interface FaqItem {
  q: string;
  a: string;
  category: "wordpress" | "seo" | "ai" | "billing" | "security";
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    category: "wordpress",
    q: "How do I connect my WordPress website?",
    a: "Connecting is simple and takes under 1 minute. In your WordPress admin dashboard, navigate to Users -> Profile, scroll down to 'Application Passwords', type 'Autopilot' as the name, and click 'Add New Application Password'. Copy the generated password, paste it into WPAutoPoster along with your WordPress site URL and username, and click 'Test Connection'.",
  },
  {
    category: "wordpress",
    q: "Do I need to install a custom WordPress plugin?",
    a: "No plugin is required. WPAutoPoster communicates natively using WordPress's official core REST API (introduced in WordPress 4.7+). It automatically handles post creation, category mapping, tag association, and media library uploads without bloating your site with third-party plugins.",
  },
  {
    category: "wordpress",
    q: "Can I connect multiple WordPress sites?",
    a: "Yes. Our Pro Publisher plan supports up to 5 WordPress websites and our Agency Scale plan supports up to 25 isolated client websites with independent queues, schedules, and custom prompts from a single dashboard.",
  },
  {
    category: "seo",
    q: "How does the system achieve a RankMath 85+ score?",
    a: "RankMath evaluates post titles, focus keyword occurrences, meta descriptions, headings, and internal linking. Our pipeline formats every article specifically for RankMath: it ensures the focus keyword appears in the title, first 100 words, subheadings, and meta description, injects kebab-case IDs on all headings, formats structured FAQ blocks, and writes the verified 85+ score directly into the post meta.",
  },
  {
    category: "seo",
    q: "What happens if a keyword is already covered on my site?",
    a: "Our Stage 1 engine (Orion) features an automated Deduplication & Cannibalization Gate. It scans your existing published articles and content index to ensure you never accidentally publish two articles targeting the same primary focus keyword, protecting your site from Google keyword cannibalization penalties.",
  },
  {
    category: "seo",
    q: "Are the meta titles and descriptions customizable?",
    a: "Yes. While the engine generates highly optimized 50-60 character SEO titles and 120-155 character meta descriptions automatically, you can customize guidelines in Prompt Studio or review saved drafts before publishing.",
  },
  {
    category: "ai",
    q: "How does the system prevent AI hallucinations and fake facts?",
    a: "Unlike generic chatbots, our pipeline includes a mandatory Stage 2 Research Agent (Veritas). This agent conducts live factual research, extracts verified pricing and statistics, and attaches credible sources before drafting begins.",
  },
  {
    category: "ai",
    q: "Can I adjust the writing tone or inject my brand's voice?",
    a: "Yes. Prompt Studio includes one-click tone presets (Professional & Authoritative, Conversational & Engaging, Educational & Step-by-Step, Bold & Persuasive) and article length presets (~1,500 words, ~2,000 words, ~2,500+ words), plus custom brand rules and raw stage prompts.",
  },
  {
    category: "ai",
    q: "How are the featured hero images created?",
    a: "Stage 4 (DaVinci) generates specialized image briefs that instruct advanced image generation models (Gemini Imagen / DALL-E) to produce photorealistic 3D editorial visuals or clean vector illustrations, compressed under 100 KB WebP without text artifacts or watermarks.",
  },
  {
    category: "billing",
    q: "What payment methods are supported?",
    a: "We support Credit/Debit Cards, UPI, Netbanking via PayU (INR), as well as USDT cryptocurrency payments (TRC20, BEP20, ERC20) for international subscribers. We also offer a 3-article free trial with no credit card required.",
  },
  {
    category: "billing",
    q: "Can I cancel or upgrade my subscription at any time?",
    a: "Yes, you can upgrade, downgrade, or cancel your subscription at any time from your Billing tab. When you upgrade, your quota increases immediately.",
  },
  {
    category: "security",
    q: "Are my WordPress credentials and AI keys safe?",
    a: "Yes. All WordPress Application Passwords and custom AI API keys are stored encrypted at rest with AES-256 encryption. Our database uses strict tenant isolation, ensuring your credentials and publication queues are completely private.",
  },
];
