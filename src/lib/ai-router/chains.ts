// Aurora AI Intelligence Router — Per-category model chains
// Text and conversation chains are intentionally free-only: OpenRouter's free router is the sole provider.
// If free capacity is unavailable, return a clear error instead of silently spending on a paid provider.
// Provider names map to the registry in providers.ts.

import type { RequestCategory } from "./categories";

// Free-only routing for all classified LLM text workloads.
// First provider in the list is the preferred choice; the router tries each
// in order until one succeeds, skipping providers that are unhealthy or disabled.
export const CATEGORY_CHAINS: Record<RequestCategory, string[]> = {
  // "openai" is the Replit-billed proxy (no user key) — it sits second in every
  // chain as the always-on backstop, so a dead slug or drained balance on the
  // preferred provider never leaves a feature with no working model.
  // ── Utility / low-cost first ──────────────────────────────────────────────
  GENERAL_CHAT:     ["openrouter-free"],
  CUSTOMER_SUPPORT: ["openrouter-free"],
  FAQ:              ["openrouter-free"],
  PRICING:          ["openrouter-free"],
  PRODUCT_DISCOVERY:["openrouter-free"],

  // ── Premium creative — Claude leads ───────────────────────────────────────
  VIDEO_DIRECTION:  ["openrouter-free"],
  VIDEO_PROMPTS:    ["openrouter-free"],
  IMAGE_PROMPTS:    ["openrouter-free"],
  SCRIPT_WRITING:   ["openrouter-free"],
  MUSIC_MARKETING:  ["openrouter-free"],
  ARTIST_BRANDING:  ["openrouter-free"],
  SOCIAL_CONTENT:   ["openrouter-free"],
  ADVERTISEMENT:    ["openrouter-free"],
  COPYWRITING:      ["openrouter-free"],
  LANDING_PAGE:     ["openrouter-free"],
  BLOG:             ["openrouter-free"],
  EMAIL_WRITING:    ["openrouter-free"],
  PLAYLIST_PITCHING:["openrouter-free"],

  // ── Technical — Claude + coder-specialised models ─────────────────────────
  CODING:    ["openrouter-free"],
  DEBUGGING: ["openrouter-free"],
};

