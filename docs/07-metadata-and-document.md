# 07 — Metadata, Document Shell & Lifecycle Events

---

## Cascading Head Metadata (`metadata.ts`)

Create `metadata.ts` (or `.js`) in any directory inside an app root. Metadata cascades from outermost root down to the page's folder—**across all adapters and extensions**—merging shallowly (`{ ...parent, ...child }`):

```ts
// app/metadata.ts
import type { Metadata } from "xanix";

export const metadata: Metadata = {
  lang: "en",
  dir: "ltr",
  baseUrl: "https://example.com",
  title: {
    default: "Acme Store",
  },
  description: "Full-stack store powered by Xanix",
  keywords: ["xanix", "ecommerce"],
  robots: { index: true, follow: true, maxImagePreview: "large" },
  verification: { google: "verification-token" },
  icons: { icon: "/favicon.ico", apple: "/apple-touch-icon.png" },
  openGraph: {
    type: "website",
    title: "Acme Store",
    url: "/",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Acme" }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@acme",
    image: "/og.png",
  },
  jsonLd: {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Acme Store",
  },
};
```

### Full `Metadata` Capabilities
- **Document**: `lang`, `dir` (`"ltr" | "rtl" | "auto"`), `charset` (default `"utf-8"`), `viewport` (default `"width=device-width, initial-scale=1"`), `title` (`string | { default, template? }`), `description`, `keywords`, `baseUrl`, `canonical`
- **Theme & Authorship**: `themeColor` (single string or `{ color, media }[]`), `author`, `authors[]`, `publisher`, `generator`, `applicationName`, `category`
- **Indexing & Verification**: `robots` (string or structured `{ index, follow, noarchive, nosnippet, maxSnippet, maxImagePreview }`), `verification` (`google`, `bing`, `yandex`, or custom keys)
- **Icons & PWA**: `favicon`, `icons` (`icon`, `shortcut`, `apple`, `mask`), `manifest`, `appleWebApp`, `formatDetection`
- **Social & Structured Data**: `openGraph` (including `article` fields `publishedTime`, `modifiedTime`, `authors`, `tags`), `twitter`, `jsonLd` (single object or array, XSS-escaped `<` → `\u003c`)
- **Escape Hatches**: `meta[]`, `links[]`, `scripts[]`

> Relative URLs in `canonical`, `openGraph.url`, `openGraph.images[].url`, and `twitter.image` are automatically resolved against `baseUrl`.

---

## `XanixDocument` HTML Shell & `window.__XANIX_DATA__`

On full document requests, `XanixDocument` wraps rendered body content in:
- `<!DOCTYPE html>` with `lang` and `dir`
- Compiled metadata tags (`metadataToHtml`)
- Per-route `<link rel="stylesheet" data-xanix-style="true" href="...">` tags
- Safe JSON script `window.__XANIX_DATA__`:
  ```ts
  {
    title: string;
    props: Record<string, any>;
    route: string | undefined;
    app: string;
    path: string;
    params: Record<string, string>;
    states: Record<string, any>;
    styles: string[];
  }
  ```
- Client runtime entry `<script type="module" src="/.xanix/static/runtime-[hash].js">` (or `runtime.js` in dev)
- Response header `X-Powered-By: Xanix`

On SPA navigation requests (`x-xanix-fetch: true`), `XanixDocument` returns that same payload directly as `application/json` (even for `404` responses, allowing smooth client-side 404 transitions).

---

## Client Runtime & Window Lifecycle Events

Listen to Xanix navigation lifecycle events anywhere in client code:

```ts
window.addEventListener("xanix:navigation:start", () => {
  // Show progress bar
});

window.addEventListener("xanix:navigation:end", () => {
  // Hide progress bar
});
```

| Event Name | Fired When |
| --- | --- |
| `xanix:document:load` | Before initial client hydration/runtime render begins |
| `xanix:document:loaded` | Immediately after initial client rendering completes |
| `xanix:navigation:start` | When client SPA navigation (`navigate()` or `popstate`) begins |
| `xanix:navigation:end` | After the target route's styles, modules, markup, and title finish updating |
| `xanix:react:page-refresh` | Triggered by `refresh()` / same-route cookie sync inside `xanix/react` |
