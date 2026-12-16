"use client";

export function SwitchField({
  name,
  label,
  defaultChecked,
  submitOnChange = false,
}: {
  name: string;
  label: string;
  defaultChecked?: boolean;
  submitOnChange?: boolean;
}) {
  return (
    <label className="cms-switch">
      <input
        type="checkbox"
        role="switch"
        name={name}
        defaultChecked={defaultChecked}
        onChange={submitOnChange ? (event) => event.currentTarget.form?.requestSubmit() : undefined}
      />
      <span className="cms-switch-track" aria-hidden="true" />
      <span>{label}</span>
    </label>
  );
}
