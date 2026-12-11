import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { auroraConversation } from "@/lib/aurora-conversation.server";

const Input = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) })).min(1).max(30),
  sceneName: z.string().optional().transform((v) => v?.replace(/[\n\r\x60{}<>"]/g, " ").slice(0, 80)),
  hasResult: z.boolean().optional(),
  variantCount: z.number().int().min(0).max(100).optional(),
});

const SCENE_WEAVER_POLICY = `You are Scene Weaver, a concise VFX and plate-cleanup copilot inside Aurora.
Return ONLY valid JSON with exactly these keys: reply, action, instruction.
The action must be one of: none, refine, angle, upscale, rebuild.
You may recommend an action when the user's request clearly asks for it; the Aurora UI validates
and dispatches that action separately. You do not execute media jobs yourself and must never
claim an edit or generation has completed. For greetings, questions, or unclear requests use
action "none" and ask one concise clarification in reply. Keep instruction short and actionable.
Never mention providers, API keys, or internal routing.`;

export const sceneChat = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) => Input.parse(raw))
  .handler(async ({ data }) => {
    const { reply: text } = await auroraConversation({
      context: "video-studio",
      messages: data.messages,
      systemPolicy: SCENE_WEAVER_POLICY,
      instructions: `Active scene: ${data.sceneName ?? "untitled"}. Clean plate ready: ${data.hasResult ? "yes" : "no"}. Alternate angles: ${data.variantCount ?? 0}.`,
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
