import { MyPurchases } from "@/components/purchases/my-purchases";

/** Purchases made by this seller as a buyer — separate from their sales. */
export default function SellerPurchasesPage() {
  return (
    <MyPurchases
      title="My purchases"
      description="Products you have bought from other sellers, with payment and transaction details. Paid items are downloadable any time."
    />
  );
}
