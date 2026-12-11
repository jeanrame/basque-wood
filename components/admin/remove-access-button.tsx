"use client";

export function RemoveAccessButton({ email }: { email: string }) {
  return (
    <button
      className="cms-person-remove"
      type="submit"
      onClick={(event) => {
        const confirmed = window.confirm(
          `¿Quitar el acceso de ${email}? Deja de poder entrar al CMS, aunque ya tenga contraseña.`,
        );
        if (!confirmed) event.preventDefault();
      }}
    >
      Quitar acceso
    </button>
  );
}
