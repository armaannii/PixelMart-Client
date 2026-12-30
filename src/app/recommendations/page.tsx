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
    </Container>
  );
}
