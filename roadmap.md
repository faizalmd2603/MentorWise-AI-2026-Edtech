# Roadmap

Approved traffic audit and redesign plan.

- [x] Step 1: homepage try-it box, Start free focus, badges after the product; real sample answers checked on homepage and email mentor
- [x] Step 2a: permanent redirects from Resume, Interview and Internships to fuller Free pages; MentorLink to the LinkedIn mentor
- [x] Step 2b: search-led mentor titles, noindex sign-in/account, sitemap excludes old addresses and includes new articles
- [x] Step 2c: next-step links on Core team, Contact, Events, Feed, Hall of Fame, FAQ and Job search sites; useful signed-out/empty states
- [x] Step 2d: expanded Free and Compare hubs; worked examples and related links on all seven detailed guides
- [x] Step 2e: eight new student/fresher blog posts in the existing article collection; older posts retained below relevant guides
- [x] Step 2f: inspected recorded homepage React 418; no page crash reproduced on fresh desktop, tablet or phone checks; fixed locale-dependent dates and empty first-screen typewriter text
- [x] Step 3a: homepage native-scroll parallax, mentor orbit, tilting tiles, pinned three-step section and progress rail; desktop/tablet/mobile and reduced motion checked
- [x] Step 3b: shared one-time below-fold reveal and page transitions on SiteLayout pages
- [x] Step 4: three custom events registered and schema-validated; try-it and next-step flows checked
- [ ] Publish and review 14 days of visitor data (requires publishing and new visits; no traffic gain claimed)

Scope notes: the centrepiece is on the next homepage section rather than crowded into the first screen; worked examples replace new screenshots on guide pages. No real past events invented. The one recorded historical React 418 has no confirmed root cause; fresh checks were clean. Independent review covered the final navigation and public article/sitemap follow-up only, with zero findings.

## Final sign-in and motion iteration
- [x] Correct the production connection policy for Lovable Cloud; email and Google methods confirmed enabled.
- [x] Share Google sign-in on both account and auth screens and preserve an account destination across Google redirects.
- [x] Shorter page changes, immediate scroll restoration, shared parallax layers and progress, varied one-time reveals and pauseable mentor bands.
- [x] Desktop/mobile page motion, pause controls, reduced-motion fallback and page navigation checked; email reaches the real service under enforced CSP. All 29 tests passed, independent review clean, sitemap verified with 45 public URLs and accepted by Google.
- [ ] Real Google account selection and a confirmed email signup/sign-in require the owner's account; no credentials available for those checks.

## Cyber safety tools and hardening pass
- [x] Free "Stay safe online" page with job offer, link and password checkers and a password generator; linked from Free tools, footer and sitemap; checked on desktop and phone sizes
- [x] Security review: access rules for resumes, chats and profiles confirmed owner-only; leaked-password check switched on for sign-up; unused font origins removed from the browser policy; two vulnerable packages updated; quick and deep scans report no findings
- [ ] One package warning (domutils, used only to build our own emails) has no compatible fixed version yet
- [x] Custom per-account limits added to signed-in AI tools with the owner's approval (see security features below)

## Security features (authenticator step, roles, request protection, security log)
- [x] Database: Team role, role rules on announcements, reports, events and images; two-step rule on saved chats, resumes, profiles and staff powers; private security log, alert and limit counters; role changes recorded automatically
- [x] Server: permission checks per role on every admin action, admin actions logged, suspicious-request screening, sign-in/sign-up/email-code limits, per-account caps on chat, resume help, images and video mentor, spike email alerts, bot-check verification (keys now configured)
- [ ] Screens not built (credits ran out): authenticator set-up and code prompt, admin security dashboard, Team option and two-step reset in Users, role-based admin page guards (still use the old email list)
- [ ] Not enforced until the screens exist: staff are not yet forced to set up an authenticator before admin actions work — currently admin actions REQUIRE a two-step session, so admin tools are unusable after publishing until the set-up screen ships
- [x] Turnstile keys saved securely; shared widget and attempt gates wired on both email sign-in/sign-up screens, email-code requests and contact form; token expiry and invalid-token rejection browser-tested; no DNS changes
- [ ] Real Turnstile challenge success needs a supported hostname and human browser; automated localhost challenge was rejected. Rotate the secret exposed in chat and replace it through Project Settings → Secrets.
- [x] All 44 existing and bot-check tests passed; build clean. Broader security screens remain unfinished; do not publish before authenticator setup is available.
- [ ] Tests for roles, limits and request screening; browser checks; independent review
