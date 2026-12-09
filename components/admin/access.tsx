"use client";

import { createContext, useContext } from "react";
import type { EditorRole } from "@/lib/cms/roles";

const AccessContext = createContext<EditorRole>("admin");

export function AccessProvider({ role, children }: { role: EditorRole; children: React.ReactNode }) {
  return <AccessContext.Provider value={role}>{children}</AccessContext.Provider>;
}

export function useRole() {
  return useContext(AccessContext);
}
