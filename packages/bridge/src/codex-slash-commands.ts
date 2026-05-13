import type { ServerMessage } from "./parser.js";

export type CodexBridgeSlashCommand =
  | { type: "goal"; action: "show" }
  | { type: "goal"; action: "set"; objective: string }
  | { type: "goal"; action: "pause" }
  | { type: "goal"; action: "resume" }
  | { type: "goal"; action: "clear" }
  | { type: "experimental"; action: "list" }
  | { type: "experimental"; action: "set"; feature: string; enabled: boolean }
  | { type: "resume"; action: "help" }
  | {
      type: "invalid";
      command: "goal" | "experimental" | "resume";
      message: string;
    };

export const CODEX_BRIDGE_SLASH_COMMAND_NAMES = [
  "resume",
  "goal",
  "experimental",
] as const;

export type CodexBridgeSlashCommandName =
  (typeof CODEX_BRIDGE_SLASH_COMMAND_NAMES)[number];

const GOAL_SUBCOMMANDS = new Set(["pause", "resume", "clear"]);

export function isCodexBridgeSlashCommandCandidate(
  input: string,
  options?: { goal?: boolean },
): boolean {
  const command = parseCodexBridgeSlashCommand(input);
  if (!command) return false;
  return command.type !== "goal" || options?.goal === true;
}

export function codexBridgeSlashCommandNames(options?: {
  goal?: boolean;
}): CodexBridgeSlashCommandName[] {
  return options?.goal === true
    ? [...CODEX_BRIDGE_SLASH_COMMAND_NAMES]
    : ["resume", "experimental"];
}

export function isCodexBridgeAssistantReply(
  message: ServerMessage,
): message is Extract<ServerMessage, { type: "assistant" }> & {
  isCodexBridgeCommand: true;
} {
  return message.type === "assistant" && message.isCodexBridgeCommand === true;
}

export function isBridgeHandledCodexUserInput(
  message: ServerMessage,
): boolean {
  return (
      message.type === "user_input" &&
    message.isMeta !== true &&
    (message.isCodexBridgeCommand === true ||
      (!message.userMessageUuid &&
        isCodexBridgeSlashCommandCandidate(message.text, { goal: true })))
  );
}

export function parseCodexBridgeSlashCommand(
  input: string,
): CodexBridgeSlashCommand | null {
  const trimmed = input.trim();
  if (!trimmed.startsWith("/")) return null;

  const match = /^\/([A-Za-z][\w-]*)(?:\s+([\s\S]*))?$/.exec(trimmed);
  if (!match) return null;

  const command = match[1];
  const args = match[2]?.trim() ?? "";

  switch (command) {
    case "goal":
      return parseGoalCommand(args);
    case "experimental":
      return parseExperimentalCommand(args);
    case "resume":
      return parseResumeCommand(args);
    default:
      return null;
  }
}

function parseGoalCommand(args: string): CodexBridgeSlashCommand {
  if (!args) return { type: "goal", action: "show" };

  if (GOAL_SUBCOMMANDS.has(args)) {
    return { type: "goal", action: args as "pause" | "resume" | "clear" };
  }

  return { type: "goal", action: "set", objective: args };
}

function parseExperimentalCommand(args: string): CodexBridgeSlashCommand {
  if (!args) return { type: "experimental", action: "list" };

  const parts = args.split(/\s+/);
  if (parts.length !== 2) {
    return invalid(
      "experimental",
      "Usage: /experimental or /experimental <feature> on|off",
    );
  }

  const [feature, state] = parts;
  if (state !== "on" && state !== "off") {
    return invalid(
      "experimental",
      "Usage: /experimental <feature> on|off",
    );
  }

  return {
    type: "experimental",
    action: "set",
    feature,
    enabled: state === "on",
  };
}

function parseResumeCommand(args: string): CodexBridgeSlashCommand {
  if (!args) return { type: "resume", action: "help" };
  return invalid("resume", "Usage: /resume");
}

function invalid(
  command: CodexBridgeSlashCommandName,
  message: string,
): CodexBridgeSlashCommand {
  return { type: "invalid", command, message };
}
