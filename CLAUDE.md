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
