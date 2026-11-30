import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { buildFractaluWelcomeEmail, FRACTALU_WELCOME_SUBJECT } from "../src/content/fractalu-welcome-email.ts";

const outDir = path.resolve(process.argv[2] ?? path.join(process.cwd(), "tmp"));
const email = buildFractaluWelcomeEmail();
await mkdir(outDir, { recursive: true });

const htmlPath = path.join(outDir, "fractalu-welcome-email.html");
const textPath = path.join(outDir, "fractalu-welcome-email.txt");
await writeFile(htmlPath, email.html);
await writeFile(textPath, `Subject: ${FRACTALU_WELCOME_SUBJECT}\n\n${email.text}\n`);

console.log(htmlPath);
console.log(textPath);
