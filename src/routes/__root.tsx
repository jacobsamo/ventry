import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { TanStackDevtools } from "@tanstack/react-devtools";

import Header from "../components/Header";

import WorkOSProvider from "../integrations/workos/provider";

import ConvexProvider from "../integrations/convex/provider";

import TanStackQueryDevtools from "../integrations/tanstack-query/devtools";

import StoreDevtools from "../lib/demo-store-devtools";

import appCss from "../styles.css?url";

import type { QueryClient } from "@tanstack/react-query";
import { siteConfig } from "@/lib/config";
import { BASE_URL, generateTitleFromPathname, head } from "@/lib/head";

interface MyRouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  head: ({ matches }) => {
    const twitterHandle = "@elonmusk";

    // Get current pathname from deepest match
    const currentMatch = matches[matches.length - 1];
    const pathname = currentMatch?.pathname ?? "/";

    // Always generate canonical URL
    const canonicalUrl = `${BASE_URL}${pathname === "/" ? "" : pathname.replace(/\/$/, "")}`;

    // Auto-generate title from pathname as fallback
    // TanStack dedupes meta tags - child routes' titles will override this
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
        // Document metadata
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { httpEquiv: "Content-Language", content: "en" },
        { name: "robots", content: "index, follow" },
        { name: "author", content: "Jacob Samorowski" },

        // Open Graph - Static site-wide values
        { property: "og:site_name", content: siteConfig.title },
        { property: "og:locale", content: "en_AU" },
        { property: "og:type", content: "website" },

        // Twitter - Static site-wide values
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:creator", content: twitterHandle },
        { name: "twitter:site", content: twitterHandle },
      ],
      links: [
        // Canonical link (always generated from current pathname)
        { rel: "canonical", href: canonicalUrl },
        // Stylesheet
        { rel: "stylesheet", href: appCss },
        // Font preload for faster loading
        {
          rel: "preload",
          href: "/fonts/MatrixSans-Regular-Print.woff2",
          as: "font",
          type: "font/woff2",
          crossOrigin: "anonymous",
        },
        // Favicon
        { rel: "icon", href: "/profile-picture.jpg" },
        { rel: "apple-touch-icon", href: "/profile-picture.jpg" },
        // Discovery
        { rel: "sitemap", href: "/sitemap.xml" },
        { rel: "manifest", href: "/manifest.webmanifest" },
      ],
    });
  },

  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <WorkOSProvider>
          <ConvexProvider>
            <Header />
            {children}
            <TanStackDevtools
              config={{
                position: "bottom-right",
              }}
              plugins={[
                {
                  name: "Tanstack Router",
                  render: <TanStackRouterDevtoolsPanel />,
                },
                TanStackQueryDevtools,
                StoreDevtools,
              ]}
            />
          </ConvexProvider>
        </WorkOSProvider>
        <Scripts />
      </body>
    </html>
  );
}
