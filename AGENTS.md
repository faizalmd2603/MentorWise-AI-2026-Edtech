# Project architecture rules
- API usage is captured server-side per provider request, including continuations, with service-role-only storage; dashboard reads require the verified designated email and an admin role so UI hiding is never the authorization boundary.

- Browser security headers are applied in the server response wrapper with a server-generated request nonce passed to the router; development CSP is report-only so editor tooling works, while published CSP is enforced.
- Keep OAuth-compatible opener isolation and COEP report-only until all third-party sign-in/media resources support strict isolation, because forcing isolation can break login and mentoring.
- Resolve agent icons through the bounded shared map and load resume/video tools only when opened, because ordinary chats should not download unused tools or the entire icon catalog.

- The visual system uses the official MentorWise AI Midnight Gold palette with Outfit headings and Figtree body text, because all pages should inherit one consistent brand identity.
- Homepage community feedback uses a persistent sliding track with boundary clones and offscreen-paused reading timers, because transitions must preserve spatial continuity without skipping stories.
- Homepage directory listings use stationary verifiable links and a separate decorative motion track, because animation must not make badges difficult to click or duplicate verification links.
- Agent chats are saved per user (chat_threads/chat_messages) and the server rebuilds history from the database, so the client sends only the newest message and memory survives reloads and devices.
- Web search rewrites the question into a short keyword query with conversation context and filters off-topic results, because raw chatty questions return unrelated Google hits.
- Resume text is rendered through shared paragraph/bullet parsing in src/lib/resume-format.ts, because collapsing newlines merged summaries into one paragraph.
- Lovable email callbacks under /lovable/* bypass app-level redirects and authenticate within their handlers, because scheduled delivery and email previews must remain reachable without a browser session.
- Homepage award presentations use a standalone gallery with CDN asset pointers; preserve supplied winner artwork and label personalized trophy edits as illustrations so altered imagery is not presented as documentary evidence.
- Admin-only server actions authorize through the caller's current role row (src/lib/admin-role.server.ts), never an email allow-list, and has_role answers only for the caller's own id and false for a suspended account, because removing a role or suspending a user must revoke access immediately and roles must not be probeable.
- Email sign-in codes are bound to a secret returned to the requesting browser and verification looks rows up by it, because strangers must not be able to spend another person's attempts.
- Deleting an announcement also removes its stored images that no other announcement uses, because long-lived image links must stop working with the post.
- Earlier-chat memory reaches the model as a labelled data message, never inside the system prompt, because it is user-written text.
- Rate-limit keys come only from the hosting edge address, never client-writable forwarding headers; admin invitations are deduplicated and capped per day.
- The award trophy is a CSS 3D box (src/components/TrophyViewer.tsx): engraved texture only on the front and back faces, plain glass sides, and the globe drawn as a flat overlay above the box, because the globe must stay visible from every side without depth-sorting glitches.
- Fonts are self-hosted through @fontsource-variable imports in src/styles.css with the heading and body files preloaded in __root.tsx, and the header uses a small logo asset, because an external font stylesheet and a full-size logo delayed the first paint; first-screen headline text must not start at opacity 0.
- Public sample answers use an atomic server-side daily allowance, short output and no saved chat history, because signed-out trials must not expose private chats or create unlimited provider costs.
- Shared motion uses native scrolling, transform-only parallax, one-time below-fold reveal and static reduced-motion fallbacks, because animation must preserve reading and navigation.
- Public editorial content stays in the articles collection and its sitemap paginates public reads, because growing content must not inflate application bundles or silently disappear from discovery.
- Public dates use the shared fixed-locale India-time formatter, because browser locale and time-zone differences must not change server-rendered text.
- Keep permanent redirects for merged public pages and track onward links through the injected events global, because existing bookmarks and measurable visitor journeys must survive redesigns.
- The home-screen app is manifest-only with no service worker: icons and iPhone launch screens live under public/app, and app-only chrome such as the bottom tabs is switched on purely by the display-mode: standalone media query, because server and browser must render the same markup and previews must never serve stale cached pages.
- The browser connection policy includes the configured Lovable Cloud HTTPS and WSS origins, because email sign-in and Google session completion use the same browser backend connection as saved data.
- The free safety tools check messages, links and passwords in the browser (src/lib/safety.ts); only the optional AI opinion reaches the server, on the signed-out trial allowance, and the leak lookup sends a 5-character hash prefix, because visitors' passwords and links must never leave their device.
