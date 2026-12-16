// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { receiveResume } from "../src/studio/jobos.ts";

const id = "12345678-1234-4234-8234-123456789abc";
const origin = "https://hub.example";

function setup() {
  vi.useFakeTimers();
  vi.stubEnv("VITE_JOBOS_ORIGINS", origin);
  history.replaceState(null, "", "/review#jobos=" + origin + "&id=" + id);
  const sender = { postMessage: vi.fn() } as unknown as Window;
  window.opener = sender;
  const accept = vi.fn();
  const fail = vi.fn();
  receiveResume(accept, fail);
  function send(from = origin, key = id, source = sender, pdf = "%PDF-test") {
    window.dispatchEvent(new MessageEvent("message", {
      origin: from, source, data: { type: "jobos:pdf", id: key, pdf: Uint8Array.from(pdf, char => char.charCodeAt(0)).buffer },
    }));
  }
  return { accept, fail, send, sender };
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

it("accepts only the matching opener, origin and id once", () => {
  const { accept, send, sender } = setup();
  send("https://untrusted.example");
  send(origin, "wrong");
  send(origin, id, window);
  expect(accept).not.toHaveBeenCalled();
  send();
  send();
  expect(accept).toHaveBeenCalledTimes(1);
  expect(sender.postMessage).toHaveBeenCalledWith({ type: "prosume:received", id }, origin);
  expect(location.hash).toBe("");
  expect(window.opener).toBeNull();
});

it("expires an incomplete handoff", () => {
  const { accept, fail, send } = setup();
  vi.advanceTimersByTime(30000);
  send();
  expect(fail).toHaveBeenCalledOnce();
  expect(accept).not.toHaveBeenCalled();
});

it("rejects invalid PDF data", () => {
  const { accept, fail, send, sender } = setup();
  send(origin, id, sender, "invalid");
  expect(fail).toHaveBeenCalledOnce();
  expect(accept).not.toHaveBeenCalled();
});
