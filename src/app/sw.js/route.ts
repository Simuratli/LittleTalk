import { categories } from "@/data/categories";
import { buildServiceWorker } from "@/features/pwa/service-worker-source";

const PAGES = [
  "/",
  "/categories",
  ...categories.map((category) => `/categories/${category.id}`),
  "/phrase",
  "/search",
  "/favorites",
  "/daily",
  "/settings",
  "/offline",
];

/** Service worker script, prerendered at build time with the current build id. */
export function GET() {
  const script = buildServiceWorker({
    version: process.env.NEXT_PUBLIC_BUILD_ID ?? "dev",
    pages: PAGES,
  });
  return new Response(script, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-cache, no-store, must-revalidate",
      "Service-Worker-Allowed": "/",
    },
  });
}
