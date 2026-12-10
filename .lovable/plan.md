# MentorWise AI: traffic audit and redesign plan

## What the numbers actually say

Checked today against your live visit data and Google Search Console.

- 27 Oct to 10 Dec: 372 visits in 45 days, about 8 a day. The best days were 20 to 21 visits (1 to 3 Nov). The site has not been near 500 a day at any point in the last 90 days (839 visits in total).
- The drop is real but smaller than 49%: 230 visits in the first 23 days against 142 in the last 22, about 38% down. Part of the dashboard's bigger figure comes from a change in how visits are counted on 26 Oct, so numbers before and after that day cannot be compared.
- Where visits come from (27 Oct to 10 Dec): 267 with no source recorded, 79 from search, 15 from social, 10 from other sites, 1 from an AI assistant.
- Google (10 Nov to 7 Dec): 550 appearances and 16 clicks. 14 of the 16 clicks were people already searching "mentorwise". Pages aimed at new people ("free resume builder", "free internships") earn almost nothing.
- Once people arrive: 67% leave after one page. In the last 7 days, 35 of 47 visits saw a single page; the homepage held attention for a median of 9.5 seconds and the AI mentors page for 4 seconds. Only 4 of 38 homepage visits pressed "Start free".

Conclusion: the main gap is that new people cannot find the site, and those who arrive cannot try anything before being asked to sign in. A new look helps the second problem, not the first, so the plan does both.

## What each page lacks

Every public page already has its own title, description, one main heading, a share image and a place in the sitemap. The gaps are below.

| Page | What is missing |
| --- | --- |
| Home | Twelve sections before a visitor can try anything; "Start free" leads to a list, not a tool; awards, certificates and badges sit above the product |
| AI mentors list | Median 4 seconds; nothing can be tried without signing in; cards do not show an example result |
| 12 mentor pages | About 180 words each; titles such as "Resume Agent" that nobody searches for; chat is locked until sign-in |
| Resume, Interview, Internships, MentorLink | About 125 words each, and they compete with the "Free" pages for the same searches, so Google ranks neither |
| Free tools (4 pages + index) | 430 to 510 words; no worked example, no screenshots, few links onward; index page is 123 words |
| Compare (3 pages + index) | 420 to 480 words; shown 90 times in Google at position 21 with 1 click; need real side-by-side detail |
| Blog | 5 posts, on topics for a different audience (US GED exam, "study meaning"); none on resumes, interviews or internships in India; slow to open (1.5 to 2.6 seconds) |
| Job search sites | Best content page (627 words) but only 2 links onward |
| Core team, Contact, Events, Feed | No links to any other page, so visits end there; Events (41 words) and Feed (63 words) look empty when nothing is scheduled |
| About | 182 words; no story, numbers or proof |
| FAQ | Fine; needs links into the tools it mentions |
| Hall of Fame | Fine; needs a next step at the end |
| Sign in, Account | Listed for Google although they have nothing to rank; sign-in page gives no reason to sign up |
| Whole site | Scroll animation exists on only 2 pages; one page error recorded on load; homepage first screen takes about 4.5 seconds for most visitors (speed fixes from today are not published yet) |

## Step 1: Let visitors try before signing in

- Add a try-it box to the top of the homepage: type a question or paste a resume line and get one real answer, then an invitation to sign in to continue. The free answer is limited per visitor to control cost.
- Give every mentor page the same free first answer, plus an example question and result.
- Change "Start free" to open the try-it box directly.
- Move awards, certificate and directory badges below the product sections.

## Step 2: Fix the pages Google should send people to

- Merge Resume, Interview, Internships and MentorLink into their matching "Free" pages, with the old addresses forwarding to the new ones.
- Rewrite mentor page titles around what students search (for example "Free ATS Resume Checker for Freshers").
- Expand the Free and Compare pages with a worked example, screenshots, a comparison table and links to the tool and two related pages.
- Add a "what to do next" block to Core team, Contact, Events, Feed, Hall of Fame, FAQ and Job search sites.
- Give Events and Feed useful content when empty (past sessions, a way to be notified).
- Remove Sign in and Account from Google's list.
- Blog: write 8 new posts for Indian students and freshers (resume for freshers with no experience, HR interview questions, internship with no experience, LinkedIn headline examples, and similar), each linking to its tool. Existing off-topic posts stay but are no longer featured.
- Find and fix the page error recorded on load.

## Step 3: The new look: parallax, scroll reveal, 3D

Kept: the Midnight Gold colours, Outfit and Figtree fonts, all existing content, the rotating trophy.

- Homepage as one guided scroll: each section pins briefly while its content moves in, with a progress rail on the side showing where you are.
- Layers of depth: background glow, mid-layer shapes and foreground cards move at different speeds as you scroll.
- 3D cards: mentor cards and feature tiles tilt toward the pointer and rise from the page as they enter.
- A 3D centrepiece on the first screen: the twelve mentors as floating tiles arranged in depth that rotate as you scroll, built so the headline still appears immediately.
- Scroll reveal on every page: headings, cards and images ease in once as they come into view, with one shared rhythm site-wide.
- Page-to-page transitions so moving between pages feels continuous.
- Phones get lighter versions of every effect; visitors who have asked their device for reduced motion get a still layout.
- Order: homepage first, then mentors list and mentor pages, then Free, Compare and Blog, then the remaining pages.

## Step 4: Measure

- Record try-it use, sign-in starts and "next step" clicks so each change can be judged.
- Review after 14 days of published data: visits per day, share leaving after one page, time on the homepage, Google clicks on non-brand searches.

## What this will and will not do

- Steps 1 and 3 should keep more of the people who arrive. Step 2 is what can raise visits, and Google usually takes 4 to 8 weeks to respond.
- No plan can promise 500 visits a day from site changes alone. Reaching that needs steady posting and outreach on LinkedIn, Instagram and student groups, which the growth plan saved in October already covers; nothing from it has been posted yet.
- Nothing reaches visitors until it is published.

## Technical details

- Motion: one shared scroll-progress hook and a `Reveal`/`Parallax`/`Tilt` component set built on CSS transforms and scroll-driven animation, with an IntersectionObserver fallback; no opacity-0 start on first-screen headline text (existing rule). Effects use transform and opacity only.
- 3D centrepiece: CSS 3D (same approach as `TrophyViewer`), not a WebGL library, so the first paint and bundle size are not affected; mounted after hydration and paused offscreen.
- Pinned sections use `position: sticky` with scroll progress, not scroll hijacking, so native scrolling, keyboard and screen readers keep working. `prefers-reduced-motion` disables pinning, parallax and tilt.
- Page transitions via the View Transitions API with a no-op fallback.
- Try-it box: a public server function with a per-visitor allowance keyed on the hosting edge address (existing rate-limit rule), a short output cap, usage recorded through the existing API usage capture, and no chat history stored for signed-out visitors.
- Merged pages: permanent redirects from `/resume`, `/interview`, `/internships`, `/mentorlink`; sitemap and internal links updated; `noindex` on `/auth` and `/account` and removal from the sitemap.
- New blog posts: first step is to confirm where posts are stored today; they are added there, and kept out of code files if the collection will keep growing.
- Events registered in `.lovable/events.json`: `project.try_it_used`, `project.signin_started`, `project.next_step_clicked`.
- Checks: browser run of the homepage at desktop and phone sizes with and without reduced motion; redirect and sitemap checks; a test for the try-it allowance.

## Optional ideas

- A real WebGL 3D scene for the homepage centrepiece, loaded only on capable devices after the page is usable.
- Audience paths on the homepage (student, fresher, working professional) that reorder the sections.
- Short result cards visitors can share after using a mentor, with consent.
