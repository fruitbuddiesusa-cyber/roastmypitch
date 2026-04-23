import type { Metadata } from "next";
import "./globals.css";
import SessionProvider from "@/components/SessionProvider";

export const metadata: Metadata = {
  title: "RoastMyPitch.ai — Brutally Honest AI Feedback",
  description:
    "Submit your startup pitch, landing page, or resume. Get roasted by AI with a score out of 100, actionable fixes, and a shareable roast card. Free first roast.",
  keywords: [
    "AI pitch roaster",
    "startup feedback",
    "landing page audit",
    "resume roaster",
    "AI business analyzer",
  ],
  openGraph: {
    title: "RoastMyPitch.ai — Get Your Pitch Roasted by AI 🔥",
    description:
      "I just got my pitch roasted by AI. Got a score out of 100 with brutal honest feedback. Try it free.",
    type: "website",
    url: "https://roastmypitch.ai",
  },
  twitter: {
    card: "summary_large_image",
    title: "RoastMyPitch.ai — Brutally Honest AI Feedback 🔥",
    description: "Submit anything. Get roasted. Get better.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <SessionProvider>
          <div className="gradient-mesh" />
          <div className="relative z-10">{children}</div>
        </SessionProvider>
      </body>
    </html>
  );
}
