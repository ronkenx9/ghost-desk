import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import type { IncomingMessage, ServerResponse } from "http";

/**
 * Dev-only middleware that serves /api/possess locally during `npm run dev`
 * using the exact Vercel serverless handler in api/possess.ts.
 * Keys from .env.local are loaded on the server process only and never sent to the client.
 */
function localPossessApiPlugin(mode: string): Plugin {
  return {
    name: "ghost-desk-local-possess-api",
    configureServer(server) {
      const env = loadEnv(mode, process.cwd(), "");
      for (const key of ["ANTHROPIC_API_KEY", "OPENAI_API_KEY", "BRAVE_API_KEY"]) {
        if (env[key] && !process.env[key]) {
          process.env[key] = env[key];
        }
      }

      server.middlewares.use("/api/possess", async (req: IncomingMessage, res: ServerResponse) => {
        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) {
            chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
          }
          const rawBody = Buffer.concat(chunks).toString("utf8");
          let parsedBody: unknown = undefined;
          if (rawBody) {
            try {
              parsedBody = JSON.parse(rawBody);
            } catch {
              parsedBody = rawBody;
            }
          }

          const vercelReq = Object.assign(req, { body: parsedBody });
          const vercelRes = Object.assign(res, {
            status(code: number) {
              res.statusCode = code;
              return vercelRes;
            },
            json(payload: unknown) {
              if (!res.getHeader("Content-Type")) {
                res.setHeader("Content-Type", "application/json; charset=utf-8");
              }
              res.end(JSON.stringify(payload));
              return vercelRes;
            },
          });

          const mod = await server.ssrLoadModule("/api/possess.ts");
          await mod.default(vercelReq, vercelRes);
        } catch (err) {
          console.error("[vite-local-api] error:", err);
          if (!res.writableEnded) {
            res.statusCode = 500;
            res.setHeader("Content-Type", "application/json; charset=utf-8");
            res.end(
              JSON.stringify({
                ok: false,
                code: "provider",
                message: "the séance failed. the line is noisy. try again in a moment.",
              })
            );
          }
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), localPossessApiPlugin(mode)],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@shared": path.resolve(__dirname, "./shared"),
    },
  },
  server: {
    port: 5173,
  },
}));
