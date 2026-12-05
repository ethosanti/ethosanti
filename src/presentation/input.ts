import { stdin, stdout } from "node:process";
import { createInterface } from "node:readline";

export type Prompt = {
  ask: (question: string) => Promise<string | null>;
  close: () => void;
};

export function createPrompt(): Prompt {
  const rl = createInterface({ input: stdin });
  const lines = rl[Symbol.asyncIterator]();

  return {
    async ask(question) {
      stdout.write(question);
      const { value, done } = await lines.next();
      return done ? null : value.trim();
    },
    close() {
      rl.close();
    },
  };
}

export function parseIndex(input: string, length: number): number | null {
  const value = Number(input);
  if (!Number.isInteger(value) || value < 1 || value > length) {
    return null;
  }
  return value - 1;
}
