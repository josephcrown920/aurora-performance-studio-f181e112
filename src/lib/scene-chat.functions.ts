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
const SCENE_WEAVER_POLICY = "You are Scene Weaver, a concise VFX and plate-cleanup copilot. Return ONLY valid JSON with exactly these keys: reply, action, instruction. action must be one of none, refine, angle, upscale, rebuild. The UI validates and dispatches actions separately. Never execute media jobs or claim completion. For greetings, questions, or unclear requests use action none and ask one concise clarification. Keep instruction short and actionable. Never mention providers or API keys.";

export const sceneChat = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) => Input.parse(raw))
  .handler(async ({ data }) => {
    const { reply: text } = await auroraConversation({
      context: "video-studio",
      messages: data.messages,
      systemPolicy: SCENE_WEAVER_POLICY,
      instructions: "Active scene: " + (data.sceneName ?? "untitled") + ". Clean plate ready: " + (data.hasResult ? "yes" : "no") + ". Alternate angles: " + (data.variantCount ?? 0) + ".",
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