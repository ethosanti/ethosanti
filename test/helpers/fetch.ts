import { spyOn } from "bun:test";

export type FetchCall = {
  input: string | URL | Request;
  init?: RequestInit;
};

export type FetchMock = {
  calls: FetchCall[];
  urls: () => URL[];
  restore: () => void;
};

export function mockFetch(
  handler: (input: string | URL | Request, init?: RequestInit) => Response | Promise<Response>,
): FetchMock {
  const calls: FetchCall[] = [];
  const spy = spyOn(globalThis, "fetch").mockImplementation(
    (async (input: string | URL | Request, init?: RequestInit) => {
      calls.push({ input, init });
      return handler(input, init);
    }) as unknown as typeof fetch,
  );

  return {
    calls,
    urls: () => calls.map((call) => new URL(String(call.input))),
    restore: () => spy.mockRestore(),
  };
}

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json" },
  });
}
