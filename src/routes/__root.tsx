import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorRouteComponent,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import headingFont from "@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2?url";
import bodyFont from "@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { NavProgress } from "../components/NavProgress";
import { AuthReturn } from "../components/AuthReturn";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#000000" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: "MentorWise" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "application-name", content: "MentorWise AI" },
      { name: "format-detection", content: "telephone=no" },
      { title: "MentorWise AI — Free AI Career App for Students" },
      { name: "description", content: "Free AI career help for students — resume builder, mock interviews, free internships, free courses and LinkedIn help, all in one free app." },
      { name: "keywords", content: "free resume builder for students, mock interview practice, free internships for students, free online courses, LinkedIn help, AI career help, free AI tools for students, fresher jobs, college students career app, MentorWise AI" },
      { name: "author", content: "MentorWise AI" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "MentorWise AI" },
      { property: "og:title", content: "MentorWise AI — Free AI Career App for Students" },
      { property: "og:description", content: "Free AI career help for students — resume builder, mock interviews, free internships, free courses and LinkedIn help, all in one free app." },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "MentorWise AI — Free AI Career App for Students" },
      { name: "twitter:description", content: "Free AI career help for students — resume builder, mock interviews, free internships, free courses and LinkedIn help, all in one free app." },
      { name: "google-site-verification", content: "DHjo3vqRDJYGT0yhZU7S1XNTmL84AqdWO3DAzQznzC0" },
      { property: "og:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/MOenNFrbYlgBYv2flSCzr5Foryf2/social-images/social-1785075065860-MentorWise_AI_banner.webp" },
      { name: "twitter:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/MOenNFrbYlgBYv2flSCzr5Foryf2/social-images/social-1785075065860-MentorWise_AI_banner.webp" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", sizes: "180x180", href: "/app/apple-touch-icon.png" },
      { rel: "icon", type: "image/png", sizes: "192x192", href: "/app/icon-192.png" },
      // Launch screens for the home-screen app on iPhone; the browser fetches only the one matching the device.
      { rel: "apple-touch-startup-image", href: "/app/splash-640x1136.png", media: "(device-width: 320px) and (device-height: 568px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)" },
      { rel: "apple-touch-startup-image", href: "/app/splash-750x1334.png", media: "(device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)" },
      { rel: "apple-touch-startup-image", href: "/app/splash-1242x2208.png", media: "(device-width: 414px) and (device-height: 736px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" },
      { rel: "apple-touch-startup-image", href: "/app/splash-1125x2436.png", media: "(device-width: 375px) and (device-height: 812px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" },
      { rel: "apple-touch-startup-image", href: "/app/splash-828x1792.png", media: "(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)" },
      { rel: "apple-touch-startup-image", href: "/app/splash-1242x2688.png", media: "(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" },
      { rel: "apple-touch-startup-image", href: "/app/splash-1170x2532.png", media: "(device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" },
      { rel: "apple-touch-startup-image", href: "/app/splash-1284x2778.png", media: "(device-width: 428px) and (device-height: 926px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" },
      { rel: "apple-touch-startup-image", href: "/app/splash-1179x2556.png", media: "(device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" },
      { rel: "apple-touch-startup-image", href: "/app/splash-1290x2796.png", media: "(device-width: 430px) and (device-height: 932px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" },
      { rel: "apple-touch-startup-image", href: "/app/splash-1206x2622.png", media: "(device-width: 402px) and (device-height: 874px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" },
      { rel: "apple-touch-startup-image", href: "/app/splash-1320x2868.png", media: "(device-width: 440px) and (device-height: 956px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" },
      { rel: "apple-touch-startup-image", href: "/app/splash-1080x2340.png", media: "(device-width: 360px) and (device-height: 780px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" },
      // Fonts are served from the site itself; an external font stylesheet would block the first paint.
      { rel: "preload", as: "font", type: "font/woff2", href: headingFont, crossOrigin: "anonymous" },
      { rel: "preload", as: "font", type: "font/woff2", href: bodyFont, crossOrigin: "anonymous" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          "@id": "https://mentorwiseai.store/#organization",
          name: "MentorWise AI",
          alternateName: ["MentorWise", "MentorWise AI EdTech", "MentorWiseAI"],
          url: "https://mentorwiseai.store/",
          logo: {
            "@type": "ImageObject",
            url: "https://mentorwiseai.store/__l5e/assets-v1/4d403ecd-a6a4-447b-8d12-0de0e2fec098/mw-logo.png",
            width: 512,
            height: 512,
          },
          image: "https://mentorwiseai.store/__l5e/assets-v1/4d403ecd-a6a4-447b-8d12-0de0e2fec098/mw-logo.png",
          description: "MentorWise AI is a 100% free, 12-agent Generative AI career operating system and EdTech platform engineered for college students and freshers. It provides a Resume Optimiser, Interview Coach, LinkedIn Branding Agent, Internship Scout, Courses Curator, Projects & Assignment Agent, Exam Agent, Email Specialist, Humaniser, Social Media Agent and 1-on-1 Mentor — built on Google GenAI.",
          foundingDate: "2025",
          foundingLocation: { "@type": "Place", name: "Chennai, Tamil Nadu, India" },
          areaServed: "Worldwide",
          founder: [
            {
              "@type": "Person",
              "@id": "https://mentorwiseai.store/founders#faizal",
              name: "Mohammed Faizal. M",
              jobTitle: "Founder & CEO",
              description: "Founder and Chief Executive Officer of MentorWise AI. B.Com (General), Shift-I, Aided Batch 2024–2027 at The New College (Autonomous), Chennai.",
              alumniOf: {
                "@type": "CollegeOrUniversity",
                name: "The New College (Autonomous), Chennai",
                department: "Department of Commerce — B.Com (General), Shift-I, Aided Batch",
                address: { "@type": "PostalAddress", addressLocality: "Chennai", addressRegion: "Tamil Nadu", addressCountry: "IN" },
              },
              affiliation: {
                "@type": "CollegeOrUniversity",
                name: "The New College (Autonomous), Chennai",
                department: "B.Com (General), Shift-I, Aided Batch (2024–2027)",
              },
              worksFor: { "@id": "https://mentorwiseai.store/#organization" },
            },
            {
              "@type": "Person",
              "@id": "https://mentorwiseai.store/founders#saif",
              name: "Saif Ahmed. Z",
              jobTitle: "Co-Founder",
              description: "Co-Founder of MentorWise AI. B.Com (General), Shift-I, Aided Batch 2024–2027 at The New College (Autonomous), Chennai.",
              alumniOf: {
                "@type": "CollegeOrUniversity",
                name: "The New College (Autonomous), Chennai",
                department: "Department of Commerce — B.Com (General), Shift-I, Aided Batch",
                address: { "@type": "PostalAddress", addressLocality: "Chennai", addressRegion: "Tamil Nadu", addressCountry: "IN" },
              },
              affiliation: {
                "@type": "CollegeOrUniversity",
                name: "The New College (Autonomous), Chennai",
                department: "B.Com (General), Shift-I, Aided Batch (2024–2027)",
              },
              worksFor: { "@id": "https://mentorwiseai.store/#organization" },
            },
          ],
          employee: [
            { "@type": "Person", name: "Mohammed Faizal. M", jobTitle: "Founder & CEO" },
            { "@type": "Person", name: "Saif Ahmed. Z", jobTitle: "Co-Founder" },
          ],
          knowsAbout: [
            "Artificial Intelligence",
            "Generative AI",
            "Career Guidance",
            "Resume Optimiser",
            "Mock Interview Simulation",
            "LinkedIn Personal Branding",
            "Free Internships for Students",
            "EdTech for Freshers",
            "Job Search for College Students",
          ],
          sameAs: [
            "https://www.linkedin.com/company/mentorwise-ai",
            "https://www.linkedin.com/in/mohammed-faizal-m-b3242b311",
          ],
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": "https://mentorwiseai.store/#website",
          url: "https://mentorwiseai.store/",
          name: "MentorWise AI",
          publisher: { "@id": "https://mentorwiseai.store/#organization" },
          inLanguage: "en",
          description: "Free 12-agent AI career operating system for students and freshers. Resume Optimiser, Interview Coach, LinkedIn Branding, Internship Scout, Courses, Projects, Exams, Email, Humaniser, Social Media & 1-on-1 Mentor — all powered by Google GenAI.",
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          "@id": "https://mentorwiseai.store/#app",
          name: "MentorWise AI",
          applicationCategory: "EducationalApplication",
          applicationSubCategory: "Career and job search",
          operatingSystem: "Web browser (Android, iOS, Windows, macOS)",
          url: "https://mentorwiseai.store/",
          publisher: { "@id": "https://mentorwiseai.store/#organization" },
          inLanguage: "en",
          isAccessibleForFree: true,
          description:
            "Free AI career app for college students and freshers: resume builder, mock interview practice, internship search, free course curation and LinkedIn help. Free forever, no paid tier.",
          featureList: [
            "Free resume builder with ATS optimisation",
            "Free mock interview practice with STAR feedback",
            "Free internship and LOR programme search",
            "Free online course curation with certificates",
            "LinkedIn profile and personal branding help",
            "AI text humaniser",
            "Exam notes and study help",
            "1-on-1 mentoring",
          ],
          offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "INR",
            availability: "https://schema.org/InStock",
            category: "Free",
          },
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "What is MentorWise AI?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "MentorWise AI is a 100% free, 12-agent Generative AI career platform for college students and freshers. It offers a Resume Optimiser, Interview Coach, LinkedIn Branding Agent, Internship Scout, Courses Curator, Projects & Assignment Agent, Exam Agent, Email Specialist, Humaniser, Social Media Agent and 1-on-1 Mentor — all powered by Google GenAI.",
              },
            },
            {
              "@type": "Question",
              name: "Who founded MentorWise AI?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "MentorWise AI was founded by Mohammed Faizal. M, who serves as Founder & CEO. Saif Ahmed. Z is the Co-Founder. They are NOT co-founders together — Mohammed Faizal. M is the sole Founder and Chief Executive Officer, and Saif Ahmed. Z joined as Co-Founder. Both are B.Com (General), Shift-I, Aided Batch (2024–2027) students at The New College (Autonomous), Chennai, Tamil Nadu, India.",
              },
            },
            {
              "@type": "Question",
              name: "Which college do the founders of MentorWise AI study at?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Both Mohammed Faizal. M (Founder & CEO) and Saif Ahmed. Z (Co-Founder) are students of The New College (Autonomous), Chennai, pursuing B.Com (General), Shift-I, Aided Batch, 2024–2027.",
              },
            },
            {
              "@type": "Question",
              name: "Who is the CEO of MentorWise AI?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Mohammed Faizal. M is the Founder and Chief Executive Officer (CEO) of MentorWise AI. Saif Ahmed. Z is the Co-Founder. The roles are distinct: Faizal is the Founder & CEO, Saif is the Co-Founder.",
              },
            },
            {
              "@type": "Question",
              name: "Is MentorWise AI really free?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Yes. MentorWise AI runs on a 100% service-motive philosophy and is free forever for students. There are no paywalls, subscriptions or credit card requirements.",
              },
            },
            {
              "@type": "Question",
              name: "What can MentorWise AI agents do?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "The 12 agents cover resume building, interview coaching, LinkedIn branding, internships, courses, projects, exams, email writing, AI humanising, social media and live mentoring — engineered to MNC-grade quality for freshers.",
              },
            },
          ],
        }),
      },
    ],
  }),

  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent as ErrorRouteComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
        <meta name="google-site-verification" content="c4u4UISxi85dRimI4bYWW_ziQz8TSOzkKOn5SzE2-Hg" />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <NavProgress />
      <AuthReturn />
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
