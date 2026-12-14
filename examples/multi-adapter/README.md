# Multi-Adapter Example

Demonstrates mixing multiple UI adapters in one Xanix project:
- `app/page.tsx` -> `xanix/react`
- `app/report/page.ejs` -> `xanix/ejs` (with `props.ts` and `layout.ejs`)
- `app/notice/page.hbs` -> `xanix/handlebars` (with `props.ts` and `layout.hbs`)

## Run

```bash
npm run dev
# or
npm run build && npm run start
```

Runs on http://localhost:3008.
