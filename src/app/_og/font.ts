import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Clash Display 600 as TTF (share images can't read woff2). Converted from src/fonts, same licence. */
export const clash = () => readFile(join(process.cwd(), "src/app/_og/ClashDisplay-600.ttf"));
