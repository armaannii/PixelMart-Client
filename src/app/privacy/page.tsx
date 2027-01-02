import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";

export const metadata = {
  title: "Privacy Policy · PixelMart",
  description: "How PixelMart collects, uses, and protects your account, order, and download data.",
};

const sections = [
  {
    title: "1. Information We Collect",
    body: "When you register or sign in with Google, we store your name, email address, and optional profile image. When you purchase or sell digital products, we retain order totals, item snapshots, and download audit events.",
  },
  {
    title: "2. Payments & Security",
    body: "Card details are handled directly by Stripe Checkout. PixelMart never stores raw card numbers and verifies payment completion exclusively through signed Stripe webhook events.",
  },
  {
    title: "3. Private Digital Files",
    body: "Uploaded product deliverables are kept in private object storage and served only to verified purchasers through short-lived pre-signed download links.",
  },
  {
    title: "4. AI Discovery",
    body: "AI search and recommendations process only public product metadata and non-sensitive category/tag signals. Passwords, tokens, emails, and payment details are never shared with AI models.",
  },
];

export default function PrivacyPage() {
  return (
    <Container className="py-12 sm:py-16">
      <Reveal className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">Legal</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          Privacy Policy
        </h1>
        <p className="mt-4 text-sm text-muted-foreground">Last updated: January 2027</p>

        <div className="mt-10 space-y-8">
          {sections.map((section) => (
            <section key={section.title} className="rounded-lg border border-border bg-card p-6 shadow-card">
              <h2 className="font-display text-xl font-bold">{section.title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{section.body}</p>
            </section>
          ))}
        </div>
      </Reveal>
    </Container>
  );
}
