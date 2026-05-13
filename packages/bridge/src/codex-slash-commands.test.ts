import { describe, expect, it } from "vitest";
import {
  codexBridgeSlashCommandNames,
  isCodexBridgeSlashCommandCandidate,
  parseCodexBridgeSlashCommand,
} from "./codex-slash-commands.js";

describe("parseCodexBridgeSlashCommand", () => {
  it("exposes the Bridge-supported command registry", () => {
    expect(codexBridgeSlashCommandNames()).toEqual(["resume", "experimental"]);
    expect(codexBridgeSlashCommandNames({ goal: true })).toEqual([
      "resume",
      "goal",
      "experimental",
    ]);
    expect(isCodexBridgeSlashCommandCandidate("/resume")).toBe(true);
    expect(isCodexBridgeSlashCommandCandidate("/goal Ship it")).toBe(false);
    expect(
      isCodexBridgeSlashCommandCandidate("/goal Ship it", { goal: true }),
    ).toBe(true);
    expect(isCodexBridgeSlashCommandCandidate("/experimental")).toBe(true);
    expect(isCodexBridgeSlashCommandCandidate("/review")).toBe(false);
  });

  it("returns null for non-slash and unknown slash commands", () => {
    expect(parseCodexBridgeSlashCommand("hello")).toBeNull();
    expect(parseCodexBridgeSlashCommand("/unknown")).toBeNull();
    expect(parseCodexBridgeSlashCommand(" /unknown test ")).toBeNull();
  });

  it("parses goal commands", () => {
    expect(parseCodexBridgeSlashCommand("/goal")).toEqual({
      type: "goal",
      action: "show",
    });
    expect(parseCodexBridgeSlashCommand("  /goal   ")).toEqual({
      type: "goal",
      action: "show",
    });
    expect(parseCodexBridgeSlashCommand("/goal Finish the migration")).toEqual({
      type: "goal",
      action: "set",
      objective: "Finish the migration",
    });
    expect(parseCodexBridgeSlashCommand("/goal pause")).toEqual({
      type: "goal",
      action: "pause",
    });
    expect(parseCodexBridgeSlashCommand("/goal resume")).toEqual({
      type: "goal",
      action: "resume",
    });
    expect(parseCodexBridgeSlashCommand("/goal clear")).toEqual({
      type: "goal",
      action: "clear",
    });
  });

  it("parses experimental commands", () => {
    expect(parseCodexBridgeSlashCommand("/experimental")).toEqual({
      type: "experimental",
      action: "list",
    });
    expect(parseCodexBridgeSlashCommand("/experimental apps on")).toEqual({
      type: "experimental",
      action: "set",
      feature: "apps",
      enabled: true,
    });
    expect(parseCodexBridgeSlashCommand("/experimental plugins off")).toEqual({
      type: "experimental",
      action: "set",
      feature: "plugins",
      enabled: false,
    });
  });

  it("returns invalid command results for malformed supported commands", () => {
    expect(parseCodexBridgeSlashCommand("/experimental apps")).toEqual({
      type: "invalid",
      command: "experimental",
      message: "Usage: /experimental or /experimental <feature> on|off",
    });
    expect(parseCodexBridgeSlashCommand("/experimental apps yes")).toEqual({
      type: "invalid",
      command: "experimental",
      message: "Usage: /experimental <feature> on|off",
    });
    expect(parseCodexBridgeSlashCommand("/resume abc")).toEqual({
      type: "invalid",
      command: "resume",
      message: "Usage: /resume",
    });
  });

  it("parses resume as a Bridge help command", () => {
    expect(parseCodexBridgeSlashCommand("/resume")).toEqual({
      type: "resume",
      action: "help",
    });
  });
});
