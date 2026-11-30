# Bitlynn — правила для змін

The owner follows the project through three files and tests by double-clicking `Bitlynn.html`. Keep them true:

1. **`Bitlynn.html` must match the code.** After any change under `src/` (or to Tailwind/Next config), run
   `npm run html` and commit the rebuilt `Bitlynn.html` in the same commit. Check it opens from disk with no
   failed requests (it must not fetch anything).
2. **`CHANGELOG.md`**: add a short entry in Ukrainian at the top, under today's date, for every user-visible
   change or fix: what changed for the child or the owner, and which file.
3. **`docs/STRUCTURE.md`**: update it when files or folders are added, moved or change their role, and the
   "Де що міняти" table when a new place to tweak appears.

Other notes:
- The owner writes in Ukrainian; docs, changelog and UI text are Ukrainian, code comments may be English.
- `src/lib/pixelfx/` is vendored (MIT); don't edit it, it is excluded from ESLint. Add effects as described in its README.
- Before committing, run `npx tsc --noEmit -p .` and `npx next lint` on the whole project (not only one folder).
