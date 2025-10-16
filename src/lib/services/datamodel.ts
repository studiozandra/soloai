/* eslint-disable @typescript-eslint/no-explicit-any */
export interface SimplifiedError {
  code: any;
  status: any;
  message: string;
  errors: { [key: string]: any }[];
}

export interface UserData {
  email: string;
  name?: string;
  createdAt?: string;
  firstName?: string;
  lastName?: string;
  password?: string;
  ip?: string;
  locale?: string;
  image?: string;
  timezone?: string;
  mauticId?: number | null;
  stripeId?: string;
  lupinId?: number;
  lastActive?: string;
  updatedAt?: string;
}

export interface MauticUserData {
  mauticId?: number | null;
  firstname: string;
  lastname: string;
  preferred_locale: string | undefined;
  timezone: string;
  last_active: string;
  email: string;
  ipAddress?: string;
  lastActive?: string;
  owner?: number;
  overwriteWithBlank?: boolean;
}

export interface MauticMail {
  id?: number;
  name: string; 
  subject: string; 
  customHtml: string;
  plainText: string;
  language: string;
  translationParent: number;
  translatedParentId: number;
  revision: number;
  sentCount: 0;
  translationChildren: number[];
  variantChildren: number[];
  variantParent: number | null;
  variantReadCount: number;
  variantSentCount: number;
  variantStartDate: string | null;
  translation_parent_id: number | null
}

export const bannedAIWords = [
  "Dive",
  "Dazzling",
  "Enhance",
  "Discover",
  "Divine",
  "Unveiling",
  "Comprehensive",
  "Inquire",
  "Discern",
  "Vigilance",
  "In conclusion",
  "Embark",
  "Journey",
  "Elevate",
  "Evolution",
  "Shift",
  "Prevailing",
  "Unleash",
  "Let us embark on a journey of",
  "Facilitate",
  "Unveil",
  "Elucidate",
  "Leverage",
  "Utilize",
  "Strategize",
  "Innovate",
  "Synthesize",
  "Expedite",
  "Cultivate",
  "Delineate",
  "Articulate",
  "Navigate",
  "Proliferate",
  "Augment",
  "Diversify",
  "Conceptualize",
  "Manifest",
  "Ponder",
  "Scrutinize",
  "Elicit",
  "Enumerate",
  "Empower",
  "Disseminate",
  "Culminate",
  "Harness",
  "Perceive",
  "Actualize",
  "Harmonize",
  "Accentuate",
  "Illuminate",
  "Reiterate",
  "Mitigate",
  "Galvanize",
  "Transcend",
  "Advocate",
  "Exemplify",
  "Validate",
  "Consolidate",
  "Mediate",
  "Conjecture",
  "Ascertain",
  "Contextualize",
  "Amplify",
  "Elaborate",
  "Synergize",
  "Correlate",
  "Quantify",
  "Extrapolate",
  "Substantiate",
  "Deconstruct",
  "Engage",
  "Envision",
  "Speculate",
  "Expound",
  "Interpret",
  "Juxtapose",
  "Encompass",
  "Revitalize",
  "Assimilate",
  "Collaborate",
  "Deliberate",
  "Aggregate",
  "Fortify",
  "Acclimate",
  "Differentiate",
  "Reconcile",
  "Decipher",
  "Theorize",
  "Alleviate",
  "Align",
  "Dissect",
  "Formulate",
  "Evaluate",
  "Converge",
  "Introspect",
  "Scaffold",
  "Emulate",
  "Reconfigure",
  "Incubate",
  "Permeate",
  "Benchmark",
  "Calibrate",
  "Recapitulate",
  "Orchestrate",
  "Retrofit",
  "Transmute",
  "meticulous",
  "meticulously",
  "navigating",
  "complexities",
  "realm",
  "understanding",
  "dive",
  "shall",
  "tailored",
  "towards",
  "underpins",
  "everchanging",
  "ever-evolving",
  "the world of",
  "not only",
  "alright",
  "embark",
  "Journey",
  "In today's digital age",
  "hey",
  "game changer",
  "designed to enhance",
  "it is advisable",
  "daunting",
  "when it comes to",
  "in the realm of",
  "amongst",
  "unlock the secrets",
  "unveil the secrets",
  "and robust",
  "diving",
  "elevate",
  "unleash",
  "power",
  "cutting-edge",
  "rapidly",
  "expanding",
  "mastering",
  "excels",
  "harness",
  "imagine",
  "It's important to note",
  "Delve into",
  "Tapestry",
  "Bustling",
  "In summary",
  "Remember that…",
  "Take a dive into",
  "Navigating",
  "Landscape",
  "Testament",
  "In the world of",
  "Realm",
  "Embark",
  "Analogies to being a conductor or to music",
  "Vibrant",
  "Metropolis",
  "Firstly",
  "Moreover",
  "Crucial",
  "To consider",
  "Essential",
  "There are a few considerations",
  "Ensure",
  "It's essential to",
  "Furthermore",
  "Vital",
  "Keen",
  "Fancy",
  "As a professional",
  "However",
  "Therefore",
  "Additionally",
  "Specifically",
  "Generally",
  "Consequently",
  "Importantly",
  "Indeed",
  "Thus",
  "Alternatively",
  "Notably",
  "As well as",
  "Despite",
  "Essentially",
  "While",
  "Unless",
  "Also",
  "Even though",
  "Because",
  "In contrast",
  "Although",
  "In order to",
  "Due to",
  "Even if",
  "Given that",
  "Arguably",
  "You may want to",
  "On the other hand",
  "As previously mentioned",
  "It's worth noting that",
  "To summarize",
  "Ultimately",
  "To put it simply",
  "Promptly",
  "Dive into",
  "In today's digital era",
  "Reverberate",
  "Enhance",
  "Emphasize",
  "Revolutionize",
  "Foster",
  "Remnant",
  "Subsequently",
  "Nestled",
  "Game changer",
  "Labyrinth",
  "Gossamer",
  "Enigma",
  "Whispering",
  "Sights unseen",
  "Sounds unheard",
  "Indelible",
  "My friend",
  "In conclusion"
];

export const aiModelPricing = [
      { model: "gpt-5", prompt: 1.25, completion: 10 },
      { model: "gpt-5-mini", prompt: 0.25, completion: 2 },
      { model: "gpt-5-nano", prompt: 0.05, completion: 0.4 },
      { model: "gpt-4o", prompt: 2.5, completion: 10 },
      { model: "gpt-4o-mini", prompt: 0.15, completion: 0.6 },
      { model: "gpt-4-turbo", prompt: 10, completion: 30 },
      { model: "gpt-4", prompt: 30, completion: 60 },
      { model: "gpt-4.1", prompt: 2, completion: 8 },
      { model: "gpt-4.1-mini", prompt: 0.4, completion: 1.6 },
      { model: "gpt-3.5-turbo", prompt: 1, completion: 2 },
      { model: "claude-2.1", prompt: 8, completion: 24 },
      { model: "claude-3-opus-20240229", prompt: 15, completion: 75 },
      { model: "claude-3-sonnet-20240229", prompt: 3, completion: 15 },
      { model: "claude-3-5-sonnet-20241022", prompt: 3, completion: 15 },
      { model: "claude-3-haiku", prompt: 0.25, completion: 1.25 },
      { model: "gemini-pro", prompt: 3.5, completion: 75 },
];
