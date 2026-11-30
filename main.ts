// Entry for make.fun's "The Funniest Thing Your Washing Machine Would Say"
// bounty (u-rainaaprilia-the-funniest-thing-your-washing-f35fe2c3).
// Writes exactly one line — the washing machine speaking in the first
// person about its spin cycle — to /output/entry.txt, with no trailing
// newline, so the file's length is exactly the line's length
// (131 characters, within the 1-280 limit).
// Fully deterministic: a fixed string, no randomness, no time, no network.

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";

const OUTPUT_DIR = "/output";
const OUTPUT_PATH = `${OUTPUT_DIR}/entry.txt`;

// Gate from the bounty: /output/entry.txt must be UTF-8 text of
// 1 to 280 characters, not only whitespace, a single line.
const GATE_MIN = 1;
const GATE_MAX = 280;

const ENTRY =
  "I spin at 1,400 RPM because it is the only time anyone in this house lets me scream. You call it the spin cycle. I call it therapy.";

// Fail loudly instead of producing a bad entry. Besides the gate,
// enforce the judge's first criterion structurally: the line must
// be first-person, and the joke must come out of the drum, the spin,
// the rinse or the lint trap — not from any other room in the house.
function validateEntry(text: string): void {
  if (
    text.length < GATE_MIN ||
    text.length > GATE_MAX ||
    text.trim() === ""
  ) {
    throw new Error(
      `Entry must be ${GATE_MIN}-${GATE_MAX} non-whitespace characters, got ${text.length}`,
    );
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("Entry must be a single line");
  }
  if (!text.startsWith("I ")) {
    throw new Error("Entry must be a first-person line from the machine");
  }
  const machineWords = ["spin", "drum", "rinse", "lint"];
  if (!machineWords.some((word) => text.toLowerCase().includes(word))) {
    throw new Error(
      "Entry must root its joke in the drum, spin, rinse or lint trap",
    );
  }
  if (text !== text.trim()) {
    throw new Error("Entry must not start or end with whitespace");
  }
}

validateEntry(ENTRY);

mkdirSync(OUTPUT_DIR, { recursive: true });

// Write atomically via a temp file so a partial write can never
// leave a corrupt entry behind, then verify what landed on disk:
// exact text match and byte length, so no encoding surprise can
// slip a different entry past the gate.
const tmpPath = `${OUTPUT_PATH}.tmp`;
writeFileSync(tmpPath, ENTRY, { encoding: "utf8" });
renameSync(tmpPath, OUTPUT_PATH);

const written = readFileSync(OUTPUT_PATH, "utf8");
if (written !== ENTRY) {
  throw new Error("Verification failed: /output/entry.txt does not match");
}
if (Buffer.byteLength(written, "utf8") !== Buffer.byteLength(ENTRY, "utf8")) {
  throw new Error("Verification failed: byte length mismatch");
}

console.log(
  `Wrote ${written.length}-character entry (${Buffer.byteLength(written, "utf8")} bytes) to ${OUTPUT_PATH}`,
);
