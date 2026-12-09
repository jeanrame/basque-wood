import type { Metadata } from "next";
import Link from "next/link";
import { LeadStatus } from "@/components/admin/lead-status";
import { editorLeads } from "@/lib/cms/content";
import type { LeadStatus as Status } from "@/lib/content/types";

export const metadata: Metadata = { title: "Leads" };

const filters: { href: string; label: string; status?: Status }[] = [
  { href: "/admin/leads", label: "Todos" },
  { href: "/admin/leads?status=new", label: "Nuevo", status: "new" },
  { href: "/admin/leads?status=contacted", label: "Contactado", status: "contacted" },
  { href: "/admin/leads?status=qualified", label: "Calificado", status: "qualified" },
  { href: "/admin/leads?status=closed", label: "Cerrado", status: "closed" },
];

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const active = filters.some((filter) => filter.status === status) ? status : undefined;
  const leads = (await editorLeads()).filter((lead) => !active || lead.status === active);
  const next = active ? `/admin/leads?status=${active}` : "/admin/leads";

  return (
    <>
      <h1>Leads</h1>
      <p className="cms-kicker">Contactos recibidos en el sitio.</p>
      <p>
        <Link className="button" href={`/admin/leads/csv${active ? `?status=${active}` : ""}`}>
          Exportar CSV
        </Link>
      </p>
      <div className="cms-filters">
        {filters.map((filter) => (
          <Link key={filter.href} href={filter.href} aria-current={filter.status === active ? "page" : undefined}>
            {filter.label}
          </Link>
        ))}
      </div>
      {leads.length === 0 ? (
        <p className="cms-empty">No hay leads.</p>
      ) : (
        <div className="cms-leads">
          {leads.map((lead) => (
            <article key={lead.id}>
              <header>
                <strong>{lead.name}</strong>
                <LeadStatus id={lead.id} status={lead.status} next={next} />
              </header>
              <p>{lead.email}</p>
              {lead.projectType ? (
                <p>
                  {lead.projectType}
                  {lead.roleDetail ? `: ${lead.roleDetail}` : ""}
                  {lead.region ? ` · ${lead.region}` : ""}
                </p>
              ) : null}
              <p>{lead.message}</p>
              {lead.createdAt ? <p className="cms-muted">{new Date(lead.createdAt).toLocaleString("es")}</p> : null}
            </article>
          ))}
        </div>
      )}
    </>
  );
}
