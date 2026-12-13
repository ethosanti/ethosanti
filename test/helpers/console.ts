import { spyOn } from "bun:test";
import { stdout } from "node:process";

export type CapturedOutput = {
  text: () => string;
  restore: () => void;
};

export function captureStdout(): CapturedOutput {
  let output = "";
  const spy = spyOn(stdout, "write").mockImplementation(
    ((chunk: string | Uint8Array, callback?: (error?: Error | null) => void) => {
      output += typeof chunk === "string" ? chunk : new TextDecoder().decode(chunk);
      callback?.();
      return true;
    }) as typeof stdout.write,
  );

  return {
    text: () => output,
    restore: () => spy.mockRestore(),
  };
}
