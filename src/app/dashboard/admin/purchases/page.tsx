import { MyPurchases } from "@/components/purchases/my-purchases";

/** The admin's personal purchases — separate from global order management. */
export default function AdminPurchasesPage() {
  return (
    <MyPurchases
      title="My purchases"
      description="Your personal purchase history as a buyer, with payment and transaction details. Global order management lives under Orders."
    />
  );
}
