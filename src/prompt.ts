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
