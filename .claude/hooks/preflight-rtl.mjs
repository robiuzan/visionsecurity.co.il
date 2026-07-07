#!/usr/bin/env node
/**
 * Claude Code PostToolUse hook — RTL guard for a single edited file.
 * Reads the hook payload (JSON on stdin), inspects the just-written file, and
 * surfaces banned physical-direction Tailwind utilities back to the model.
 *
 * Wired via .claude/settings.json (matcher: Write|Edit).
 * Exit 2 => feedback is shown to Claude; exit 0 => silent pass.
 */
import { readFile } from "node:fs/promises";
import { extname } from "node:path";

const IN_SCOPE_DIR = /(^|[\\/])(app|components|content)[\\/]/;
const SCAN_EXT = new Set([".tsx", ".jsx", ".ts", ".css", ".mdx"]);

const BANNED = [
  [/\b[mp][lr]-/g, "use ms-/me-/ps-/pe- instead of ml-/mr-/pl-/pr-"],
  [/\b(?:left|right)-/g, "use start-/end- instead of left-/right-"],
  [/\btext-(?:left|right)\b/g, "use text-start/text-end"],
  [/\brounded-[lr](?:-|\b)/g, "use rounded-s-/rounded-e-"],
  [/\bborder-[lr](?:-|\b)/g, "use border-s-/border-e-"],
];

function readStdin() {
  return new Promise((resolve) => {
    let data = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => (data += chunk));
    process.stdin.on("end", () => resolve(data));
    // If nothing is piped, don't hang.
    setTimeout(() => resolve(data), 500);
  });
}

function scan(content) {
  const out = [];
  content.split(/\r?\n/).forEach((line, i) => {
    for (const [re, msg] of BANNED) {
      re.lastIndex = 0;
      const m = re.exec(line);
      if (m) out.push(`  line ${i + 1}: "${m[0]}" → ${msg}`);
    }
  });
  return out;
}

async function main() {
  const raw = await readStdin();
  let payload;
  try {
    payload = JSON.parse(raw || "{}");
  } catch {
    process.exit(0);
  }

  const filePath = payload?.tool_input?.file_path;
  if (!filePath || !IN_SCOPE_DIR.test(filePath) || !SCAN_EXT.has(extname(filePath))) {
    process.exit(0);
  }

  let content;
  try {
    content = await readFile(filePath, "utf8");
  } catch {
    process.exit(0);
  }

  const findings = scan(content);
  if (findings.length > 0) {
    console.error(
      `RTL guard: physical-direction utilities found in ${filePath}. ` +
        `This is an RTL site — replace with logical utilities:\n${findings.join("\n")}`,
    );
    process.exit(2);
  }
  process.exit(0);
}

main().catch(() => process.exit(0));
