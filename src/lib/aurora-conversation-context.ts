export const AURORA_CONVERSATION_CONTEXTS = [
  "general", "imagine", "video-agent", "video-studio", "perform-anywhere",
  "soul", "canvas", "lipsync", "audio", "ugc", "colors",
] as const;
export type AuroraConversationContext = typeof AURORA_CONVERSATION_CONTEXTS[number];

/** Resolve the active Aurora workspace to the shared conversation context. */
export function activeAuroraContext(pathname: string): AuroraConversationContext {
  const path = pathname.toLowerCase();
  if (/perform-anywhere|genjutsu/.test(path)) return "perform-anywhere";
  if (/video-agent|videoagent/.test(path)) return "video-agent";
  if (/video-studio|video-editor/.test(path)) return "video-studio";
  if (/imagine|image-studio/.test(path)) return "imagine";
  if (/lipsync|lip-sync/.test(path)) return "lipsync";
  if (/aurora-soul|\/soul/.test(path)) return "soul";
  if (/canvas/.test(path)) return "canvas";
  if (/ugc/.test(path)) return "ugc";
  if (/colors/.test(path)) return "colors";
  if (/audio|puremix|mastering/.test(path)) return "audio";
  return "general";
}
