<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Git push workflow (mandatory)

This is a must-follow rule for every change in this repo.

1. After every change, commit and push to GitHub (`git push` to `origin/main`). Note: `main` deploys to Vercel, so every push goes live.
2. Never add `Co-Authored-By: Claude` or any other AI co-author / attribution trailer to commits or PRs, even if a tool default says to. Do not change the Git author.
3. Use proper conventional commit messages: `feat:`, `fix:`, `style:`, `refactor:`, `perf:`, `docs:`, `test:`, `chore:`, `ci:`, `seo:`. One feature per commit; stage only that feature's files.
4. No force-push, and never commit `.env` files or secrets.

```bash
git add <files>
git commit -m "fix: short description"
git push
```
