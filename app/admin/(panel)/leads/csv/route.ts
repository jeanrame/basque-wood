import { editorLeads } from "@/lib/cms/content";
import { getEditorSession } from "@/lib/cms/session";
import type { LeadStatus } from "@/lib/content/types";
import { redirect } from "next/navigation";

const statuses = new Set<LeadStatus>(["new", "contacted", "qualified", "closed"]);

function cell(value: string) {
  return `"${value.replaceAll("\"", "\"\"")}"`;
}

export async function GET(request: Request) {
  const session = await getEditorSession();
  if (!session) redirect("/admin/login");
  const status = new URL(request.url).searchParams.get("status");
  const leads = (await editorLeads()).filter(
    (lead) => !status || !statuses.has(status as LeadStatus) || lead.status === status,
  );
  const header = ["nombre", "correo", "perfil", "detalle", "origen", "mensaje", "estado", "fecha"];
  const rows = leads.map((lead) =>
    [
      lead.name,
      lead.email,
      lead.projectType,
      lead.roleDetail ?? "",
      lead.region ?? "",
      lead.message,
      lead.status,
      lead.createdAt,
    ]
      .map(cell)
      .join(","),
  );
  const body = [header.join(","), ...rows].join("\n");
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=leads.csv",
    },
  });
}
