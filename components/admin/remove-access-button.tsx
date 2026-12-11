"use client";

export function RemoveAccessButton({ email }: { email: string }) {
  return (
    <button
      className="cms-delete-user"
      type="submit"
      onClick={(event) => {
        const confirmed = window.confirm(
          `¿Eliminar a ${email}? Deja de poder entrar al CMS, aunque ya tenga contraseña.`,
        );
        if (!confirmed) event.preventDefault();
      }}
    >
      Eliminar
    </button>
  );
}
