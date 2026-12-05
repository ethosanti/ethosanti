import { env, stdout } from "node:process";

const RESET = "\u001b[0m";
const BOLD = "\u001b[1m";
const BOLD_OFF = "\u001b[22m";

const COLORS = {
  cyan: "\u001b[36m",
  yellow: "\u001b[33m",
  green: "\u001b[32m",
  red: "\u001b[31m",
} as const;

type Color = keyof typeof COLORS;

function colorEnabled(): boolean {
  if (env.NO_COLOR) {
    return false;
  }
  if (env.FORCE_COLOR !== undefined) {
    return env.FORCE_COLOR !== "0" && env.FORCE_COLOR !== "false";
  }
  return Boolean(stdout.isTTY) && env.TERM !== "dumb";
}

const enabled = colorEnabled();

function paint(color: Color, text: string): string {
  return enabled ? `${COLORS[color]}${text}${RESET}` : text;
}

export function cyan(text: string): string {
  return paint("cyan", text);
}

export function yellow(text: string): string {
  return paint("yellow", text);
}

export function green(text: string): string {
  return paint("green", text);
}

export function red(text: string): string {
  return paint("red", text);
}

export function bold(text: string): string {
  return enabled ? `${BOLD}${text}${BOLD_OFF}` : text;
}
