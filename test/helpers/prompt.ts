import type { Prompt } from "../../src/presentation/input.ts";

export type FakePrompt = Prompt & {
  remaining: () => number;
};

export function createFakePrompt(answers: Array<string | null>): FakePrompt {
  let index = 0;

  return {
    async ask() {
      const answer = index < answers.length ? answers[index] : null;
      index += 1;
      return answer ?? null;
    },
    close() {},
    remaining: () => Math.max(0, answers.length - index),
  };
}
