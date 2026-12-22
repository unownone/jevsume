import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ico = readFileSync(path.join(process.cwd(), "public/favicon.ico"));

function readIcoEntries(buffer: Buffer): Array<{ width: number; height: number; payload: Buffer }> {
  expect(buffer.subarray(0, 4).equals(Buffer.from([0x00, 0x00, 0x01, 0x00]))).toBe(true);
  const count = buffer.readUInt16LE(4);
  const entries = [];
  for (let index = 0; index < count; index += 1) {
    const offset = 6 + index * 16;
    const width = buffer[offset] === 0 ? 256 : buffer[offset];
    const height = buffer[offset + 1] === 0 ? 256 : buffer[offset + 1];
    const size = buffer.readUInt32LE(offset + 8);
    const start = buffer.readUInt32LE(offset + 12);
    entries.push({
      width,
      height,
      payload: buffer.subarray(start, start + size),
    });
  }
  return entries;
}

describe("favicon.ico", () => {
  it("is a real ICO with the Pro-sume logo at 16, 32, and 48 pixels", () => {
    const textHead = ico.subarray(0, 32).toString("utf8").toLowerCase();
    expect(textHead).not.toContain("<!doctype html");
    expect(textHead).not.toContain("<html");
    const entries = readIcoEntries(ico);
    expect(entries.map((entry) => `${entry.width}x${entry.height}`)).toEqual(["16x16", "32x32", "48x48"]);
    for (const entry of entries) {
      expect(entry.payload.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe(
        true,
      );
    }
  });
});
