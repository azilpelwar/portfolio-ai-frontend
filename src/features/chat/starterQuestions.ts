/** Empty-state starter questions (page 8 / #18). Exact strings, fixed order. */
export const STARTER_QUESTIONS = [
  "What's my net worth in CAD?",
  'How has my money grown this month?',
  'Show my allocation by sector',
  'What did I spend last week?',
] as const;

export type StarterQuestion = (typeof STARTER_QUESTIONS)[number];
