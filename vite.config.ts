import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { createServer } from "node:net";

function findFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = createServer();
    srv.unref();
    srv.on("error", reject);
    srv.listen(0, () => {
      const addr = srv.address();
      srv.close(() => resolve(typeof addr === "object" && addr ? addr.port : 0));
    });
  });
}

async function resolvePort(env: Record<string, string>): Promise<number> {
  const raw = process.env.PORT ?? process.env.VITE_PORT ?? env.PORT ?? env.VITE_PORT;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : findFreePort();
}

export default defineConfig(async ({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const port = await resolvePort(env);
  return {
    plugins: [react()],
    server: { port, strictPort: true },
    preview: { port, strictPort: true },
  };
});
