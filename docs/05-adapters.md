# 05 — UI & Template Adapters

Xanix includes **10 built-in adapters** and lets you mix multiple UI engines inside the same project. Every route's `page.<ext>` is rendered by the first adapter in `xanix.config.ts` whose `filter(ext)` returns `true`, and wrapped only by `layout.<ext>` files sharing the exact same extension.

---

## Built-in Adapters & Installation

Xanix ships adapter integrations without bundling every UI framework directly, so you only install the packages required by the adapter(s) you use:

| Adapter | Import | Extensions | Install Command |
| --- | --- | --- | --- |
| **React** | `xanix/react` | `tsx`, `jsx` | `npm install react react-dom` · `npm install -D @types/react @types/react-dom` |
| **Preact** | `xanix/preact` | `tsx`, `jsx` (configurable) | `npm install preact preact-render-to-string` |
| **Solid** | `xanix/solid` | `tsx`, `jsx` (configurable) | `npm install solid-js` · `npm install -D @babel/core babel-preset-solid @babel/preset-typescript` |
| **MDX** (React) | `xanix/mdx` | `mdx` (configurable) | `npm install @mdx-js/mdx react react-dom` · `npm install -D @types/react @types/react-dom` |
| **MDX** (Preact) | `xanix/mdx` | `mdx` (configurable) | `npm install @mdx-js/mdx preact preact-render-to-string` |
| **Vue 3** | `xanix/vue` | `vue` | `npm install vue` |
| **Svelte 5** | `xanix/svelte` | `svelte` | `npm install svelte` |
| **EJS** | `xanix/ejs` | `ejs` | `npm install ejs` |
| **Pug** | `xanix/pug` | `pug` | `npm install pug` |
| **Handlebars** | `xanix/handlebars` | `hbs`, `handlebars` | `npm install handlebars` |
| **HTML** | `xanix/html` | `html` | *(no extra packages needed)* |

> If you scaffold a project with `npx xanix create -a <adapter>`, Xanix installs the exact dependencies for that adapter automatically.

---

## Adapter Deep Dive & Examples

### 1. React (`xanix/react`)

- **HMR**: Built-in React Fast Refresh in `xanix dev` (`loadReactRefresh` + `reactRefreshRegister`).
- **Async Components**: Export an `async` component with `await` statements before returning JSX—Xanix transforms it at compile time into `<Suspense>` + React `use()`.
  ```tsx
  // app/users/page.tsx
  export default async function UsersPage() {
    const users = await fetch("https://api.example.com/users").then((r) => r.json());
    return <ul>{users.map((u: any) => <li key={u.id}>{u.name}</li>)}</ul>;
  }
  ```
  > Hooks (`useState`, `useEffect`, etc.) must **not** appear before the last `await`.
- **Same-route refresh**: `refresh()` / cookie updates dispatch `xanix:react:page-refresh` inside `DocumentProvider` so React updates `props` without remounting the root (unless transitioning to/from a 404 page or switching app groups).

---

### 2. Preact (`xanix/preact`)

```ts
import preact from "xanix/preact";
preact({ extensions: ["tsx", "jsx"] });
```

```tsx
// app/layout.tsx
export default function Layout({ children, notFound }: any) {
  return notFound ? <div>Preact 404</div> : <main>{children}</main>;
}

// app/page.tsx
export default function Page({ title }: { title: string }) {
  return <h1>{title}</h1>;
}
```

---

### 3. Solid (`xanix/solid`)

```ts
import solid from "xanix/solid";
solid({ extensions: ["tsx", "jsx"] });
```
Uses `babel-preset-solid` (`hydratable: true`, `generate: "ssr"` on server / `"dom"` on client) and `renderToString` + `hydrate` / `render`:

```tsx
// app/layout.tsx
export default function Layout(props: { children: any; notFound?: boolean }) {
  return props.notFound ? <div>Solid 404</div> : <main>{props.children}</main>;
}
```

---

### 4. MDX (`xanix/mdx`)

```ts
import mdx from "xanix/mdx";
mdx({ extensions: ["mdx"], framework: "react" }); // or framework: "preact"
```

Delegates rendering to either `xanix/react` or `xanix/preact` runtime based on `framework`:

```mdx
{/* app/docs/page.mdx */}
# Getting Started

Welcome to **Xanix** with MDX!
```

---

### 5. Vue 3 (`xanix/vue`)

Compiles `.vue` Single File Components (`<template>`, `<script setup>`, `<style scoped>`). SSR injects scoped `<style>` blocks inline before the rendered HTML.

```vue
<!-- app/layout.vue -->
<template>
  <div v-if="notFound">Vue 404</div>
  <main v-else class="vue-shell"><slot /></main>
</template>
<script setup lang="ts">
defineProps<{ notFound?: boolean }>();
</script>
```

```vue
<!-- app/page.vue -->
<template>
  <h1>{{ title }}</h1>
</template>
<script setup lang="ts">
defineProps<{ title: string }>();
</script>
<style scoped>
h1 { color: #16a34a; }
</style>
```

---

### 6. Svelte 5 (`xanix/svelte`)

Compiles `.svelte` components with Svelte 5 (`$props()`) and renders `result.head + result.body` on SSR:

```svelte
<!-- app/layout.svelte -->
<script lang="ts">
  let { children, notFound }: { children?: any; notFound?: boolean } = $props();
</script>
{#if notFound}
  <div>Svelte 404</div>
{:else}
  <main>{@render children?.()}</main>
{/if}
```

```svelte
<!-- app/page.svelte -->
<script lang="ts">
  let { title }: { title: string } = $props();
</script>
<h1>{title}</h1>
```

---

### 7. Template Adapters (`xanix/ejs`, `xanix/pug`, `xanix/handlebars`)

Built on Xanix's shared `createTemplateAdapter` pipeline, precompiling templates into JS render functions for both SSR and client navigation with `{ children, notFound, ...props }`:

**EJS (`page.ejs` / `layout.ejs`)**:
```ejs
<% if (notFound) { %>
  <div>EJS 404</div>
<% } else { %>
  <main><%- children %></main>
<% } %>
```

**Pug (`page.pug` / `layout.pug`)**:
```pug
if notFound
  div Pug 404
else
  main.pug-shell!= children
```

**Handlebars (`page.hbs` / `layout.hbs`)**:
```hbs
{{#if notFound}}
  <div>Handlebars 404</div>
{{else}}
  <main>{{{children}}}</main>
{{/if}}
```

---

### 8. HTML (`xanix/html`)

Matches `.html` extensions (`ext === "html"`). Note that `xanix/html` registers the `.html` extension hook (`filter: (ext) => ext === "html"`), while full template interpolation with props/layouts is provided by `ejs`, `pug`, and `handlebars`.

---

## Mixing Multiple Adapters

Include multiple adapters in `xanix.config.ts`:

```ts
import react from "xanix/react";
import mdx from "xanix/mdx";
import ejs from "xanix/ejs";

export default {
  adapters: [react(), mdx(), ejs()],
  apps: [{ dir: "app" }],
};
```

> If you combine adapters that share default extensions (such as `react()` and `solid()`), pass `{ extensions: [...] }` to avoid collisions, or separate them across routes/directories.

---

## Writing a Custom `Adapter`

You can build a custom adapter for any template language or UI library by implementing the `Adapter` interface (`src/bundler/load-config.ts`).

### 1. Adapter Contract

```ts
export type Adapter = {
  name: string;
  filter: (ext: string) => boolean;
  transform: (
    code: string,
    id: string,
    options: { dev: boolean; ssr: boolean },
  ) => Promise<string | null> | string | null;
  plugins: ((ctx: { dev: boolean; ssr: boolean }) => Plugin)[];
  runtime: {
    server: string; // absolute path to server renderer module
    client: string; // absolute path to client renderer module
  };
};
```

> **Note:** Xanix runs `AdapterTransformer` on files whose extension matches `filter(ext)`. For non-JS extensions (like `.md` or `.mustache`), use a Rolldown `plugins` transform returning `{ code, map: null, moduleType: "js" }` (just like `xanix/ejs` or `xanix/vue`) so Rolldown treats the transformed output as JavaScript.

### 2. Full Working Example (`custom-md-adapter`)

#### Step A: Adapter Definition (`adapters/markdown/index.ts`)

```ts
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Adapter } from "xanix";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default function markdownAdapter(): Adapter {
  return {
    name: "markdown",
    filter: (ext) => ext === "md",
    transform: async (code) => code,
    plugins: [
      () => ({
        name: "xanix:markdown",
        transform: {
          filter: { id: /\.md$/ },
          handler(code) {
            // Convert markdown source to a render function `(props) => htmlString`
            const html = compileMarkdownToHtml(code);
            return {
              code: `export default function Template(props = {}) {
                return ${JSON.stringify(html)}.replace(/\\{\\{\\s*(\\w+)\\s*\\}\\}/g, (_, k) => props[k] ?? "");
              }`,
              map: null,
              moduleType: "js",
            };
          },
        },
      }),
    ],
    runtime: {
      server: path.join(__dirname, "runtime/server.js"),
      client: path.join(__dirname, "runtime/client.js"),
    },
  };
}
```

#### Step B: Server Runtime (`adapters/markdown/runtime/server.ts`)

Receives `RenderContext` (`{ page, layouts, props }`) and returns the rendered **body HTML string** (`XanixDocument` wraps it in `<!DOCTYPE html>`):

```ts
import type { RenderContext } from "virtual:xanix-routes";

type TemplateFn = (props: Record<string, any>) => string;

function composeTree(
  page: TemplateFn | undefined,
  layouts: TemplateFn[],
  props: Record<string, any>,
): string {
  const notFound = !page;
  const pageHtml = page ? page(props) : "";

  // Compose layouts from innermost -> outermost
  return layouts.reduceRight(
    (children, Layout) => Layout({ ...props, children, notFound }),
    pageHtml,
  );
}

export const render = async ({ page, layouts, props }: RenderContext) => {
  return composeTree(
    page as TemplateFn | undefined,
    layouts as TemplateFn[],
    props ?? {},
  );
};
```

#### Step C: Client Runtime (`adapters/markdown/runtime/client.ts`)

Mounts/updates `document.body` on initial hydration and SPA navigation, and optionally handles dev HMR via `hrm`:

```ts
import type { RenderContext } from "virtual:xanix-routes";

export const render = async ({ page, layouts, props, mode }: RenderContext) => {
  const notFound = !page;
  const pageHtml = page ? (page as any)(props ?? {}) : "";
  const html = (layouts as any[]).reduceRight(
    (children, Layout) => Layout({ ...(props ?? {}), children, notFound }),
    pageHtml,
  );

  // On initial load or navigation (or refresh), update DOM
  document.body.innerHTML = html;
};

export const hrm = async ({ adapter }: { adapter: string }) => {
  if (adapter !== "markdown") return;
  window.location.reload();
};
```

#### Step D: Register in `xanix.config.ts`

```ts
import markdownAdapter from "./adapters/markdown/index.js";

export default {
  adapters: [markdownAdapter()],
  apps: [{ dir: "app" }],
};
```
