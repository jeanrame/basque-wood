import type { Metadata } from "next";
import { AdminNav } from "@/components/admin/nav";
import { requireEditor } from "@/lib/cms/session";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await requireEditor();

  return (
    <div className="cms">
      <AdminNav email={session.email} />
      <div className="cms-main">{children}</div>
    </div>
  );
}
