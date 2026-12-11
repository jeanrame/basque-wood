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
          <span className={visible ? "password-mark is-open" : "password-mark"}>
            <svg className="is-log" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8 6.5h9.2A3.3 3.3 0 0 1 20.5 12a3.3 3.3 0 0 1-3.3 5.5H8" />
              <ellipse cx="8" cy="12" rx="3.1" ry="5.5" />
              <path d="M8 9.2c.7.7 1.1 1.7 1.1 2.8S8.7 15.1 8 15.8" />
              <path d="M12.2 7.6v8.8M15.4 7.1v9.8" />
            </svg>
            <svg className="is-planks" viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3.5" y="3.8" width="17" height="4.3" rx="0.4" />
              <path d="M6.5 6h7" />
              <rect x="3.5" y="9.85" width="17" height="4.3" rx="0.4" />
              <path d="M8 12h6.5" />
              <rect x="3.5" y="15.9" width="17" height="4.3" rx="0.4" />
              <path d="M6.5 18h8" />
            </svg>
          </span>
        </button>
      </div>
    </div>
  );
}
