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

const GOAL_SUBCOMMANDS = new Set(["pause", "resume", "clear"]);
const BRIDGE_HANDLED_COMMAND_PATTERN = /^\/(?:goal|experimental|resume)(?:\s|$)/;

export function isCodexBridgeSlashCommandCandidate(input: string): boolean {
  return BRIDGE_HANDLED_COMMAND_PATTERN.test(input.trim());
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
  command: "goal" | "experimental" | "resume",
  message: string,
): CodexBridgeSlashCommand {
  return { type: "invalid", command, message };
}
