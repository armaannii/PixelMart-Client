import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";

export const metadata = {
  title: "Terms & Conditions · PixelMart",
  description: "Marketplace terms for buyers and sellers on PixelMart.",
};

const clauses = [
  {
    title: "1. Accounts & Roles",
    body: "New accounts start with the Buyer role. Seller access requires submitting a seller application and receiving Administrator approval. Accounts must remain in good standing to access marketplace features.",
  },
  {
    title: "2. Digital Products & Licensing",
    body: "Purchased digital assets grant a non-exclusive license to use the files in accordance with the listing description. Redistributing or reselling raw marketplace downloads as standalone assets is prohibited.",
  },
  {
    title: "3. Seller Submissions & Moderation",
    body: "All new product listings and material edits require Administrator review before publication. PixelMart retains a 10% platform commission on verified sales, with 90% credited to the seller.",
  },
  {
    title: "4. Payments & Refunds",
    body: "All prices are listed in USD and processed via Stripe. Because digital deliverables are available immediately after verified payment, refunds are reviewed on a case-by-case basis through support.",
  },
];

export default function TermsPage() {
  return (
    <Container className="py-12 sm:py-16">
      <Reveal className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">Legal</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          Terms &amp; Conditions
        </h1>
        <p className="mt-4 text-sm text-muted-foreground">Last updated: January 2027</p>

        <div className="mt-10 space-y-8">
          {clauses.map((clause) => (
            <section key={clause.title} className="rounded-lg border border-border bg-card p-6 shadow-card">
              <h2 className="font-display text-xl font-bold">{clause.title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{clause.body}</p>
            </section>
          ))}
        </div>
      </Reveal>
    </Container>
  );
}
