import fs from "fs";
import path from "path";

for (const candidate of [
  path.resolve(process.cwd(), ".env"),
  path.resolve(process.cwd(), "..", "..", ".env"),
]) {
  if (fs.existsSync(candidate) && typeof process.loadEnvFile === "function") {
    try {
      process.loadEnvFile(candidate);
    } catch {
      // Ignore already-set or unreadable env files
    }
    break;
  }
}
