# The Fracturing: Player Guide

A player-facing companion site for the campaign, built as a plain Jekyll site (no external theme dependency; the parchment/sourcebook look in `assets/css/style.css` is hand-built) so it deploys on GitHub Pages with zero local build tooling required.

## ⚠️ Keep this repo separate, always

This folder is deliberately its own git repository, independent from the main campaign vault. **Never** add this as a subfolder of a repo that also contains the DM vault (world lore, BBEG files, one-shots, session prep). Everything in here is meant to be public or player-shareable; everything in the vault is not. If you ever restructure this, keep that boundary intact.

## First-time setup: getting this on GitHub Pages

You'll need a GitHub account and the `git` CLI (already initialized in this folder, see below).

**1. Create a new, empty repository on GitHub.**
Do *not* initialize it with a README, license, or .gitignore; this folder already has those. Two naming options:

- Name it `<your-github-username>.github.io` so the site publishes at the root, e.g. `https://yourname.github.io/`. With this option, leave `baseurl: ""` in `_config.yml` exactly as it is now.
- Name it anything else, e.g. `the-fracturing-guide`, so the site publishes at `https://yourname.github.io/the-fracturing-guide/`. With this option, **edit `_config.yml`** and set:
  ```yaml
  baseurl: "/the-fracturing-guide"
  url: "https://yourname.github.io"
  ```
  (match the repo name exactly, including case). Every internal link on the site uses Jekyll's `relative_url` filter, so this one edit is all that's needed; nothing else has hardcoded paths.

**2. Point this local repo at it and push:**
```bash
cd player-site
git remote add origin https://github.com/<your-username>/<repo-name>.git
git branch -M main
git push -u origin main
```

**3. Enable Pages.** In the new repo on GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main`, folder: `/ (root)`**. Save. GitHub builds the Jekyll site automatically server-side, with no Actions workflow, no Ruby install, and no local build step required. First deploy usually takes a minute or two; check the "Actions" tab on the repo for build status if the site doesn't appear right away.

**4. Share the URL** (`https://yourname.github.io/` or `https://yourname.github.io/repo-name/`) with your players.

## Previewing locally (optional)

Only needed if you want to check changes before pushing. Requires Ruby + Bundler:
```bash
gem install bundler jekyll
bundle init
bundle add jekyll
bundle exec jekyll serve
```
Then visit `http://localhost:4000`. Entirely optional; GitHub will build and publish correctly without ever doing this.

## Updating after each session

People, places, items, mysteries and sessions live in `_data/`, one YAML file each. The pages build themselves from those files, so you don't write any HTML.

1. Add the session at the bottom of `_data/sessions.yml`, copying the shape of the one above it. `recap` is the short retelling. `happened`, `learned`, `gained` and `opened` are the dry facts that open when someone clicks the recap, one plain fact per line. `people`, `places`, `items` and `mysteries` list the ids involved. The site turns those into links on the session and "Seen in" links on every entry.
2. Add or update entries in `people.yml`, `places.yml`, `items.yml` and `mysteries.yml`. The comment at the top of each file says what its fields do. A place with `area: coppervane` shows on the Coppervane page.
3. Link the first mention of anything that has its own entry: `[Tillie](/npcs/#tillie-sparkwrench)`. Places in Coppervane use `/coppervane/#id`.
4. Update `_data/now.yml` (date and where the band is), `jobs.yml` (work, debts, loose ends) and `band.yml` (level, lasting marks). The home page takes its date, last session, open jobs and newest mysteries from the data, so it needs no editing.
5. Keep all of it player-facing: no DM-only information, and nothing one character is keeping from the others.
6. Run the `unslop` skill on whatever prose you wrote. It's mandatory for every page on this site.
7. Run `python3 tools/check.py`. It finds broken links, missing ids and duplicates.
8. Commit and push. GitHub rebuilds the live site within a minute or two.

## Content boundary: what belongs on this site

Safe to add: anything the party has directly experienced or that's genuinely public in-world knowledge (regions, cultures, factions' public faces, session recaps, house rules, character-creation notes).

Never add: BBEG identities or motives, adventure contents not yet run, hidden faction agendas, NPC secrets, or anything from the DM vault's `npcs/bbeg/`, `npcs/villains/`, `encounters/`, or `lore/` files beyond what's already been revealed at the table. When in doubt, check with the DM side of the project before publishing something here.

## Structure

```
_config.yml              site settings, nav menu
_data/                   sessions, people, places, items, mysteries, band, jobs, now
_layouts/default.html    the one page template
_includes/               head, nav, footer, and the pieces that draw _data entries
assets/css/style.css     the parchment theme, all hand-written
assets/js/site.js        the menu, the map viewer, and opening an entry when a link points at it
assets/images/           maps, moons, item pictures
tools/check.py           link and data checker, not published
index.md                 the home page
sessions/ npcs/ items/ mysteries/ places/ coppervane/ band/ jobs/     built from _data
world/ calendar/ fracturing/ peoples/ factions/ gods/     lore pages, plain Markdown
band-life/ table/ characters/                             handbook pages, plain Markdown
```

To add a brand-new top-level page, create `new-folder/index.md` with front matter (`layout: default`, a unique `nav_key`, `permalink: /new-folder/`, `title`), then add a matching entry to the `nav` list in `_config.yml`.
