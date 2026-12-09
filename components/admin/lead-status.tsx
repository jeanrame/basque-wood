"use client";

import { useRole } from "@/components/admin/access";
import { setLeadStatusAction } from "@/app/admin/content-actions";

const options = [
  { value: "new", label: "Nuevo" },
  { value: "contacted", label: "Contactado" },
  { value: "qualified", label: "Calificado" },
  { value: "closed", label: "Cerrado" },
];

export function LeadStatus({ id, status, next }: { id: string; status: string; next: string }) {
  const locked = useRole() === "viewer";

  return (
    <form action={setLeadStatusAction}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="next" value={next} />
      <select
        name="status"
        defaultValue={status}
        aria-label={`Estado de ${id}`}
        disabled={locked}
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </form>
  );
}
