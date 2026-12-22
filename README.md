# Tennis WNY legal site

The public policy and support pages for the Tennis WNY app, published with GitHub Pages. This repo holds no app code and no secrets.

| Page | File |
|---|---|
| Home | `index.html` |
| Privacy policy | `privacy.html` |
| Terms of use | `terms.html` |
| Contact and support | `contact.html` |
| Delete your account (required by Google Play) | `delete-account.html` |

## How it works

- `src/pages/*.html` holds the content of each page. The first line of each file sets its title and description.
- `site.config.json` holds the values used across pages: the app name, the owner's name, the support email and the effective date.
- `node build.mjs` writes the finished site to `docs/`. It needs Node 20 or later and has no dependencies.
- GitHub Pages serves `docs/` from the `main` branch.

## Changing something

1. Edit a page in `src/pages/`, or a value in `site.config.json`.
2. Run `node build.mjs`.
3. Commit both the source and `docs/`. CI fails if `docs/` does not match the sources.

To change the support email, edit `supportEmail` in `site.config.json` and rebuild. It is the only place the address is defined.

`effectiveDate` is `null` until the first outside tester joins, and the pages say the policy is a draft that is not yet in effect. On that day, set it to the date (for example `"January 5, 2027"`) and rebuild. If you change a policy later, update `effectiveDate` again.

## Fonts

Barlow and Barlow Condensed are served from this site, so no third party is contacted when a page loads. They are licensed under the SIL Open Font License (`src/assets/fonts/OFL.txt`).
