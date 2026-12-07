import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { auroraConversation } from "@/lib/aurora-conversation.server";

const Input = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) })).min(1).max(30),
  sceneName: z.string().optional().transform((v) => v?.replace(/[\n\r`{}<>"]/g, " ").slice(0, 80)),
  hasResult: z.boolean().optional(),
  variantCount: z.number().int().min(0).max(100).optional(),
});
export const sceneChat = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) => Input.parse(raw))
  .handler(async ({ data }) => {
    const { reply: text } = await auroraConversation({
      context: "video-studio",
      messages: data.messages,
      instructions: `You are Scene Weaver, a terse VFX and plate-cleanup copilot. Active scene: ${data.sceneName ?? "untitled"}. Clean plate ready: ${data.hasResult ? "yes" : "no"}. Alternate angles: ${data.variantCount ?? 0}. Reply ONLY as valid JSON with keys reply, action, instruction. action must be one of none, refine, angle, upscale, rebuild. Never mention providers.`,
    });
    try {
      const parsed = JSON.parse(text) as { reply?: string; action?: string; instruction?: string };
      return {
        reply: parsed.reply ?? text,
        action: ["none", "refine", "angle", "upscale", "rebuild"].includes(parsed.action ?? "") ? parsed.action : "none",
        instruction: parsed.instruction ?? "",
      };
    } catch {
      return { reply: text || "I’m ready when you are.", action: "none", instruction: "" };
    }
  });