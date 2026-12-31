import type { Metadata } from "next";
import type { ReactNode } from "react";

/** All dashboard areas are private: keep them out of search indexes. */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
