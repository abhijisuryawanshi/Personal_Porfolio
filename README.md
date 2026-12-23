# Abhijit Suryawanshi: Portfolio

A single-page portfolio in plain HTML, CSS and JavaScript, with no dependencies to install.

**Already set up and just want to publish a change?** Go to [Publish a change](#publish-a-change).

## Before you publish

1. **Links and email:** edit `js/config.js`. Until a value is replaced, its button shows "link hasn't been added yet" on your computer and is hidden on the published site. The contact form is also hidden there until you add an email or form service.
2. **Resume:** replace `assets/resume.pdf`. The included file is a basic one-page version made from the site content, with no contact details.
3. **Company content:** confirm with your employer that the project names, technologies and metrics may be public.

## Run locally

Open `index.html` in a browser, or serve the folder:

```
python -m http.server 5500
```

Then visit http://localhost:5500.

## Update your information

| What | Where |
| --- | --- |
| Logo | `index.html` (search for `logo__mark`: loader, header, footer) and `assets/icons/favicon.svg` |
| Name, initials, location, availability badge, job title, company | `js/config.js` |
| Email, GitHub, LinkedIn, LeetCode, CodeChef, Codeforces | `js/config.js` (set a link to `''` to hide it) |
| Rotating hero roles, resume and photo paths, contact form service | `js/config.js` |
| Page title, search description, sharing preview | The `<head>` of `index.html` |
| Headline, experience, skills, achievements | `index.html` (each section is marked with a comment) |
| Projects | `PROJECTS` in `js/projects.js` |
| Short scene on each project card | `SCENES` in `js/previews.js` |
| Interactive tech stack tiles | `TECHNOLOGIES` in `js/stack.js` |
| Architecture steps and demo script | `js/architecture.js` |
| Colors, fonts, spacing | Tokens at the top of `css/style.css` |

**Skills:** copy a `<li class="chip">` line and set `--c` to the color of that technology. Icons live in the sprite at the top of `index.html`; use any of them with `#i-name`.

## Share one project

Open a project and choose "Copy link to this project", or add `#project=ID` to the site address, using an `id` from `js/projects.js`.

## Add a project

Copy an object in the `PROJECTS` array in `js/projects.js`:

```js
{
  icon: 'cube',                  // any icon from the sprite, without "i-"
  id: 'my-project',              // unique, used by the details button
  title: 'My Project',
  kind: 'personal',              // 'personal' or 'professional'
  categories: ['ai'],            // any of 'ai', 'backend', 'frontend'
  description: 'One or two sentences.',
  technologies: ['Python', 'FastAPI'],
  features: ['First three appear on the card', 'All appear in the details'],
  impact: [{ value: '40%', label: 'faster builds' }],  // [] if there is no measured result
  githubUrl: '',                 // the button appears only for a real URL
  diagram: {
    // Centre points on a 400 x 170 canvas
    nodes: [{ x: 70, y: 85, label: 'Client' }, { x: 200, y: 85, label: 'API', accent: true }, { x: 330, y: 85, label: 'Database' }],
    edges: [[0, 1], [1, 2]]      // node positions in the list above
  }
}
```

The first category sets the card's color (`ai`, `backend` or `frontend`). The first four projects show on the page and the rest sit behind "Show all", so keep the strongest at the top.

Add `featured: true` to give a project a wide card. Cards fill rows of two, so keep an even number of normal cards between wide ones.

## Add or replace the profile photo

Save your photo as `assets/images/profile.jpg`. It appears in the hero, with no code changes.

- Any size or shape works: it is cropped to a square, never stretched. A square photo of about 800 x 800 px, under 300 KB, is ideal.
- If your face is off centre, adjust `--photo-focus` at the top of `css/style.css` (horizontal, then vertical; `50% 0%` keeps the top).
- With no photo, your initials show instead. The browser console will note the missing file until you add it.

## Replace the resume

Save your PDF as `assets/resume.pdf`. All download buttons already point to it.

## Contact form

By default the form checks the fields and opens the visitor's email app with the message filled in. The site never claims a message was sent this way.

To send directly from the page, create a form at a service that accepts JSON (such as Formspree) and put its URL in `formEndpoint` in `js/config.js`. Success and failure messages then follow the service's real response.

## Deploy

The site is published with **GitHub Pages**, which is free for public repositories. **GitHub Actions** does the work: each time you push to `main`, it checks the site and publishes it.

```
You push to main  ->  Check the site  ->  Build  ->  Live on GitHub Pages
                          |
                          +-- a problem is found: nothing is published,
                              and the current site stays online
```

### First-time setup

You do this once. Run the commands in PowerShell, inside this folder (the one containing `index.html`). Replace `YOUR_USERNAME` with your personal GitHub username.

**1. Use your personal GitHub account**

This is a personal site, so keep it out of a work account. Company-managed accounts often cannot create public repositories at all.

```powershell
gh auth login --hostname github.com --web
```

```powershell
gh auth status
```

The second command should show your personal account as active. If it does not, run `gh auth switch`.

**2. Create the local repository with your personal email**

Commit emails are public. Git on this computer may be set to a work email, so set a different one for this folder only. GitHub gives you a private address under Settings > Emails, like `12345+YOUR_USERNAME@users.noreply.github.com`.

```powershell
git init -b main
```

```powershell
git config user.email "YOUR_NOREPLY_ADDRESS"
```

**3. Check the site, then commit**

```powershell
node scripts/check.mjs
```

```powershell
git add .
```

```powershell
git commit -m "Add portfolio site"
```

**4. Create the GitHub repository and upload**

Everything you push becomes public, including the resume and older versions of files. Finish [Before you publish](#before-you-publish) first.

```powershell
gh repo create portfolio --public --source . --remote origin --push
```

Name the repository `YOUR_USERNAME.github.io` instead of `portfolio` if you want the shorter address in the table below.

If the push is refused because of the workflow file, run `gh auth refresh -s workflow`, then `git push -u origin main`.

**5. Turn on GitHub Pages**

In the repository on GitHub, open **Settings > Pages**. Under **Build and deployment**, set **Source** to **GitHub Actions**.

**6. Run the first deployment**

The run started in step 4 probably failed at "Publish to GitHub Pages", because Pages was still off. That is expected. Open **Actions > Check and deploy > Run workflow** and run it on `main`.

When it turns green, your site is live:

| Repository name | Address |
| --- | --- |
| `portfolio` | `https://YOUR_USERNAME.github.io/portfolio/` |
| `YOUR_USERNAME.github.io` | `https://YOUR_USERNAME.github.io/` |

### Publish a change

Edit the files, look at the result locally, then:

```powershell
node scripts/check.mjs
```

```powershell
git add .
```

```powershell
git commit -m "Describe your change"
```

```powershell
git push
```

The new version is usually live within a few minutes. Follow it on the **Actions** tab.

For a bigger change, work on a branch and open a pull request. The checks run on it, but nothing is published until you merge into `main`:

```powershell
git switch -c my-change
```

### What the pipeline does

The pipeline is defined in `.github/workflows/deploy.yml`.

| Step | What happens | Script |
| --- | --- | --- |
| Check | Stops the deployment if JavaScript has a syntax error, a file, icon or in-page link is missing, or the search data is invalid. Reminds you about unfinished links. | `scripts/check.mjs` |
| Build | Copies only the site files into `_site/`, updates every `?v=` number so visitors get the new files, and adds the full address that link previews need. | `scripts/build.mjs` |
| Publish | Puts `_site/` on GitHub Pages. | GitHub's own actions |

There are no passwords or keys to set up. You never need to change the `?v=` numbers or the sharing addresses by hand.

### Undo a bad change

This creates a new commit that reverses the latest one, then publishes it:

```powershell
git revert HEAD --no-edit
```

```powershell
git push
```

To undo an older change, use its ID from `git log --oneline` in place of `HEAD`.

### Use your own domain (optional)

1. In **Settings > Pages > Custom domain**, enter your domain and save.
2. At your domain provider, add the DNS records:

   | Domain | Record | Value |
   | --- | --- | --- |
   | `www.example.com` | CNAME | `YOUR_USERNAME.github.io` |
   | `example.com` | A (four records) | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` |

3. When GitHub shows the DNS check as successful, tick **Enforce HTTPS**. DNS changes can take up to a day.
4. Run the workflow again, so link previews use the new address.

### If something goes wrong

| Problem | Fix |
| --- | --- |
| "Check the site" is red | Open the run and read the error. `node scripts/check.mjs` shows the same message locally. |
| "Publish to GitHub Pages" fails at `configure-pages` | Set **Settings > Pages > Source** to **GitHub Actions**, then run the workflow again. |
| The address shows 404 | Check that the latest run is green and the address matches the table above. |
| Your email or a profile link is missing | It is still a placeholder in `js/config.js`. |
| You still see the old version | Wait a few minutes, then press Ctrl+F5. |
| LinkedIn shows an old preview | Enter your address in LinkedIn's [Post Inspector](https://www.linkedin.com/post-inspector/) to refresh it. |

### Other hosts

Netlify and Vercel can publish the same repository. Use `node scripts/build.mjs` as the build command and `_site` as the output folder, and set an environment variable `SITE_URL` to your site's address. Then disable the GitHub workflow under **Actions > Check and deploy > Disable workflow**, so the site is not published twice.

## Structure

```
portfolio/
├── index.html
├── css/
│   ├── style.css          tokens, base, components (mobile first)
│   ├── animations.css     keyframes, transitions, reduced motion
│   └── responsive.css     larger screens and print
├── js/
│   ├── config.js          your details, links and file paths
│   ├── theme.js           theme toggle, runs before first paint
│   ├── main.js            navigation, filters, form
│   ├── projects.js        project data, cards, details dialog
│   ├── previews.js        short scenes on the project cards
│   ├── stack.js           interactive tech stack honeycomb
│   ├── architecture.js    diagram and demo simulation
│   └── animations.js      reveals, typing, canvases
├── scripts/
│   ├── check.mjs          finds mistakes before publishing
│   └── build.mjs          prepares _site/ for publishing
├── .github/workflows/
│   └── deploy.yml         the CI/CD pipeline
└── assets/
    ├── icons/favicon.svg
    ├── images/            profile.jpg (yours to add), og-image.png
    └── resume.pdf
```

## Credits

The CodeChef and Codeforces logo shapes come from [Simple Icons](https://simpleicons.org) (CC0). The LeetCode, CodeChef and Codeforces names and logos belong to their owners and are used only to link to coding profiles.
