import { describe, expect, test } from "bun:test";
import { activeAuroraContext } from "./aurora-conversation-context";

describe("activeAuroraContext", () => {
  test.each([
    ["/studio/imagine", "imagine"],
    ["/studio/image-studio", "imagine"],
    ["/studio/video-agent", "video-agent"],
    ["/studio/videoagent", "video-agent"],
    ["/studio/video-studio", "video-studio"],
    ["/studio/video-editor", "video-studio"],
    ["/studio/perform-anywhere", "perform-anywhere"],
    ["/studio/genjutsu", "perform-anywhere"],
    ["/studio/aurora-soul", "soul"],
    ["/studio/soul", "soul"],
    ["/studio/canvas", "canvas"],
    ["/studio/lipsync", "lipsync"],
    ["/studio/lip-sync", "lipsync"],
    ["/studio/audio", "audio"],
    ["/studio/puremix", "audio"],
    ["/studio/mastering", "audio"],
    ["/studio/ugc", "ugc"],
    ["/studio/colors", "colors"],
    ["/dashboard", "general"],
  ] as const)("maps %s to %s", (pathname, expected) => {
    expect(activeAuroraContext(pathname)).toBe(expected);
  });

  test("matches route names case-insensitively", () => {
    expect(activeAuroraContext("/Studio/VIDEO-AGENT")).toBe("video-agent");
  });
});
