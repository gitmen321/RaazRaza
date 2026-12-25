# Muhammad Raz · Portfolio V2

Select Game mode below the header to play across the homepage. Press Down to descend along either margin or Up or Space to climb. Use Left and Right to cross between sections and collect the chips. The camera follows the robot. Scroll manually to explore another section. Phones have touch controls. The game pauses when focus leaves it. Choose Resume game to return, or Escape or Exit game to finish.

Use Node 22.18+ and npm. From this folder run `npm install` (or `npm ci` with the lockfile), then `npm run dev`. In PowerShell with script execution disabled use npm.cmd.

Run `npm run typecheck`, `npm run lint`, `npm run build` and `npm test`. Playwright starts a local preview on port 4173 and uses installed Google Chrome. Screenshots go to review/. Run `npm run preview` separately for manual review. The accessibility check uses axe. The browser tests also render review/social-preview.png for manual inspection before replacing the public preview. Run `node --experimental-strip-types scripts/links.mjs` for public HTTP checks.

Edit projects and jobs in src/data.ts. Portrait.tsx samples an original tonal tracing of the supplied inline photo and caches glyphs. The animation pauses offscreen and honors reduced motion. The supplied PDF is served directly from public/resume. Restart Vite or rebuild after changing its presence.

For a new Vercel deployment, create a separate project and choose this folder as root, Vite as framework, npm run build as build command and dist as output. Leave the existing project and domain separate. Set SITE_URL to the new HTTPS origin when known and rebuild for canonical links, absolute social images and sitemap.xml. Static route HTML carries project metadata. vercel.json handles client routes and the in-app 404. No backend, analytics or credentials are required.
