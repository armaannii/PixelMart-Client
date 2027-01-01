import { AiAssistant } from "@/components/ai/ai-assistant";
import { AiSmartSearch } from "@/components/ai/ai-smart-search";
import { PersonalizedRecommendations } from "@/components/ai/personalized-recommendations";
import { RecommendationSearch } from "@/components/ai/recommendation-search";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";

export const metadata = {
  title: "AI Recommendations · PixelMart",
  description:
    "Describe what you need and let Gemini surface matching approved products from the PixelMart catalogue.",
};

export default function RecommendationsPage() {
  return (
    <Container className="py-10 sm:py-14">
      <Reveal className="max-w-3xl">
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">
          Find products with AI
        </h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">
          Describe what you are building in plain words. Gemini ranks real, approved products from
          our catalogue and explains each match — every product, price, and rating shown comes
          straight from the database.
        </p>
      </Reveal>

      <Reveal delay={0.1} className="mt-10 max-w-5xl">
        <RecommendationSearch />
      </Reveal>

      <section aria-labelledby="ai-assistant-heading" className="mt-16 max-w-5xl">
        <Reveal>
          <h2
            id="ai-assistant-heading"
            className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl"
          >
            Ask the shopping assistant
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Product questions answered from the live catalogue, with links to matching products.
          </p>
        </Reveal>
        <Reveal delay={0.05} className="mt-6">
          <AiAssistant />
        </Reveal>
      </section>

      <section aria-labelledby="ai-smart-search-heading" className="mt-16 max-w-5xl">
        <Reveal>
          <h2
            id="ai-smart-search-heading"
            className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl"
          >
            Smart search in plain words
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Mention a budget, category, or style — AI turns it into catalogue filters and searches
            real published products.
          </p>
        </Reveal>
        <Reveal delay={0.05} className="mt-6">
          <AiSmartSearch />
        </Reveal>
      </section>

      <section aria-labelledby="ai-personalized-heading" className="mt-16">
        <Reveal>
          <h2
            id="ai-personalized-heading"
            className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl"
          >
            Picked for you
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
            Matched server-side from your own wishlist and purchase interests. Your history stays
            on PixelMart&apos;s servers — only public product metadata is ever sent to the AI.
          </p>
        </Reveal>
        <Reveal delay={0.05} className="mt-6">
          <PersonalizedRecommendations />
        </Reveal>
      </section>
    </Container>
  );
}
