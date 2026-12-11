import type { Metadata } from "next";
import { Suspense } from "react";
import { AccessProvider } from "@/components/admin/access";
import { CmsToast } from "@/components/admin/cms-toast";
import { AdminNav } from "@/components/admin/nav";
import { requireEditor } from "@/lib/cms/session";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await requireEditor();

  return (
    <div className="cms">
      <AdminNav email={session.email} role={session.role} />
      <div className="cms-main">
        <Suspense fallback={null}>
          <CmsToast />
        </Suspense>
        <AccessProvider role={session.role}>
          {session.role === "viewer" ? (
            <p className="cms-muted">Tu rol es de lectura. Puedes revisar el contenido, no guardarlo.</p>
          ) : null}
          {children}
        </AccessProvider>
      </div>
    </div>
  );
}
