"use client";

import { useState } from "react";

export function PasswordField({
  label,
  name,
  autoComplete,
  minLength,
}: {
  label: string;
  name: string;
  autoComplete: string;
  minLength?: number;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="field">
      <span id={`${name}-label`}>{label}</span>
      <div className="password-field">
        <input
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          minLength={minLength}
          aria-labelledby={`${name}-label`}
          required
        />
        <button
          type="button"
          aria-pressed={visible}
          aria-label={visible ? "Ocultar caracteres" : "Ver caracteres"}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? "Ocultar" : "Ver"}
        </button>
      </div>
    </div>
  );
}
