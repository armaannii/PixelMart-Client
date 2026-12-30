import { ProductForm } from "@/components/seller/product-form";
import { Container } from "@/components/layout/container";

export default function AddProductPage() {
  return (
    <Container className="py-8 sm:py-10">
      <div className="mx-auto max-w-3xl">
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Add product
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          New products start as Pending. An admin reviews every submission before it can be bought.
        </p>
        <div className="mt-8 rounded-lg border border-border bg-card p-6 shadow-card sm:p-8">
          <ProductForm />
        </div>
      </div>
    </Container>
  );
}
