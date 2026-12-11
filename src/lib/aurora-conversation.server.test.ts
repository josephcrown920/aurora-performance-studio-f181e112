import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { auroraConversation, AuroraConversationContextSchema } from "./aurora-conversation.server";

const originalKey = process.env.OPENROUTER_API_KEY;
const originalFetch = globalThis.fetch;
const requests: Array<{ url: string; body: Record<string, unknown>; authorization: string | null }> = [];

function success() {
  return Response.json({
    id: "aurora-test",
    object: "chat.completion",
    created: 1,
    model: "test-free-model",
    choices: [{
      index: 0,
      message: { role: "assistant", content: "Hello from Aurora test." },
      finish_reason: "stop",
    }],
    usage: { prompt_tokens: 2, completion_tokens: 4, total_tokens: 6, cost: 0 },
  });
}

beforeEach(() => {
  process.env.OPENROUTER_API_KEY = "unit-test-value-123";
  requests.length = 0;
  globalThis.fetch = (async (input, init) => {
    requests.push({
      url: String(input),
      body: JSON.parse(String(init?.body ?? "{}")),
      authorization: new Headers(init?.headers).get("authorization"),
    });
    return success();
  }) as typeof fetch;
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalKey === undefined) delete process.env.OPENROUTER_API_KEY;
  else process.env.OPENROUTER_API_KEY = originalKey;
});

describe("Aurora shared free conversation service", () => {
  it("routes every declared studio context through the free OpenRouter model", async () => {
    const contexts = AuroraConversationContextSchema.options;
    for (const context of contexts) {
      const result = await auroraConversation({
        context,
        messages: [{ role: "user", content: "Hey Aurora, help me plan this." }],
      });
      expect(result).toMatchObject({
        reply: "Hello from Aurora test.",
        provider: "OpenRouter",
        model: "openrouter/free",
      });
    }
    expect(requests).toHaveLength(contexts.length);
    for (const request of requests) {
      expect(request.url).toBe("https://openrouter.ai/api/v1/chat/completions");
      expect(request.authorization).toBe("Bearer unit-test-value-123");
      expect(request.body.model).toBe("openrouter/free");
      expect(request.body.provider).toEqual({
        allow_fallbacks: false,
        max_price: { prompt: 0, completion: 0, request: 0 },
      });
    }
  });

  it("trims whitespace from the OpenRouter key before sending authorization", async () => {
    process.env.OPENROUTER_API_KEY = "  unit-test-value-123 \n";
    await auroraConversation({
      messages: [{ role: "user", content: "hello" }],
    });
    expect(requests).toHaveLength(1);
    expect(requests[0].authorization).toBe("Bearer unit-test-value-123");
  });

  it("supports workspace policy overrides for UI-dispatched actions", async () => {
    await auroraConversation({
      context: "video-studio",
      systemPolicy: "Scene Weaver returns JSON actions for the UI to validate and dispatch.",
      instructions: "Action must be refine or none.",
      messages: [{ role: "user", content: "Clean up this plate." }],
    });
    const system = String(requests[0].body.messages instanceof Array
      ? requests[0].body.messages[0]?.content
      : requests[0].body.system);
    expect(system).toContain("Scene Weaver returns JSON actions");
    expect(system).toContain("Action must be refine or none.");
  });

  it("returns conversational text without dispatching a generation tool", async () => {
    const result = await auroraConversation({
      context: "imagine",
      messages: [{ role: "user", content: "H no eye hey" }],
    });
    expect(result.reply).toBe("Hello from Aurora test.");
    expect(requests).toHaveLength(1);
    expect(requests[0].body.tools).toBeUndefined();
  });

  it("fails closed when the OpenRouter key is missing", async () => {
    delete process.env.OPENROUTER_API_KEY;
    await expect(auroraConversation({
      messages: [{ role: "user", content: "hello" }],
    })).rejects.toThrow("OPENROUTER_API_KEY");
    expect(requests).toHaveLength(0);
  });
});
