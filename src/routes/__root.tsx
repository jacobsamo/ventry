import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
} from "@tanstack/react-router";

import appCss from "../styles.css?url";

import type { QueryClient } from "@tanstack/react-query";
import { siteConfig } from "@/lib/config";
import { BASE_URL, generateTitleFromPathname, head } from "@/lib/head";

interface MyRouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  head: ({ matches }) => {
    const currentMatch = matches[matches.length - 1];
    const pathname = currentMatch?.pathname ?? "/";
    const canonicalUrl = `${BASE_URL}${pathname === "/" ? "" : pathname.replace(/\/$/, "")}`;

    const autoTitle = generateTitleFromPathname(pathname);
    const fallbackTitle = autoTitle
      ? `${autoTitle} - ${siteConfig.title}`
      : siteConfig.title;

    return head({
      title: fallbackTitle,
      description: siteConfig.description,
      image: siteConfig.og.url,
      keywords: siteConfig.keywords,
      url: canonicalUrl,
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { httpEquiv: "Content-Language", content: "en" },
        { name: "robots", content: "index, follow" },
        { property: "og:site_name", content: siteConfig.title },
        { property: "og:locale", content: "en_AU" },
        { property: "og:type", content: "website" },
      ],
      links: [
        { rel: "canonical", href: canonicalUrl },
        { rel: "stylesheet", href: appCss },
        { rel: "icon", href: "/favicon.ico" },
      ],
    });
  },

  component: RootComponent,
});

function RootComponent() {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <Outlet />
        <Scripts />
      </body>
    </html>
  );
}
