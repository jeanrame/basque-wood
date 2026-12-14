"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActionState, useState } from "react";
import { submitLead, type LeadState } from "./actions";
import { visitorRegions, visitorRoles } from "@/lib/contact-options";
import { localeFromPath, withLocale } from "@/lib/i18n";
import { copy } from "@/lib/i18n/copy";

const initialState: LeadState = null;

export function ContactForm() {
  const [state, action, pending] = useActionState(submitLead, initialState);
  const [role, setRole] = useState("");
  const { locale } = localeFromPath(usePathname());
  const text = copy(locale).contact;
  const roles = copy(locale).roles;

  if (state?.ok) {
    return <p className="form-note">{text.thanks}</p>;
  }

  return (
    <form className="form" action={action} lang={locale}>
      <input type="hidden" name="locale" value={locale} />
      <div className="field-row">
        <label className="field">
          <span>{text.firstName}</span>
          <input name="firstName" autoComplete="given-name" placeholder={text.firstPlaceholder} required />
        </label>
        <label className="field">
          <span>{text.lastName}</span>
          <input name="lastName" autoComplete="family-name" placeholder={text.lastPlaceholder} required />
        </label>
      </div>
      <label className="field">
          <span>{text.phone}</span>
          <input name="phone" type="tel" autoComplete="tel" placeholder={text.phonePlaceholder} required />
      </label>
      <label className="field">
          <span>{text.email}</span>
          <input name="email" type="email" autoComplete="email" placeholder={text.emailPlaceholder} required />
      </label>
      <label className="field">
          <span>{text.company}</span>
          <input name="company" autoComplete="organization" placeholder={text.companyPlaceholder} required />
      </label>
      <label className="field">
          <span>{text.role}</span>
          <select name="role" value={role} onChange={(event) => setRole(event.target.value)} required>
          <option value="" disabled>
            {text.rolePlaceholder}
          </option>
          {visitorRoles.map((option) => (
            <option key={option} value={option}>
              {roles[option]}
            </option>
          ))}
        </select>
      </label>
      {role === "Otro" ? (
        <label className="field">
          <span>{text.roleDetail}</span>
          <input name="roleDetail" placeholder={text.roleDetailPlaceholder} required />
        </label>
      ) : null}
      <label className="field">
          <span>{text.region}</span>
          <select name="region" defaultValue="" required>
          <option value="" disabled>
            {text.regionPlaceholder}
          </option>
          {visitorRegions.map((region) => (
            <option key={region}>{region}</option>
          ))}
        </select>
      </label>
      <div className="field-row">
        <label className="field">
          <span>{text.address}</span>
          <input name="address" autoComplete="street-address" placeholder={text.addressPlaceholder} required />
        </label>
        <label className="field">
          <span>{text.postal}</span>
          <input name="postalCode" autoComplete="postal-code" placeholder={text.postalPlaceholder} required />
        </label>
      </div>
      <label className="field">
        <span>{text.message}</span>
        <textarea name="message" placeholder={text.messagePlaceholder} required />
      </label>
      <label className="consent">
        <input name="privacy" type="checkbox" required />
        <span>
          {text.privacy} <Link href={withLocale(locale, "/privacidad")}>{text.privacyLink}</Link> *
        </span>
      </label>
      <button className="button button-dark" type="submit" disabled={pending}>
        {pending ? text.sending : text.send}
      </button>
      <p className="form-note" role="status">
        {state?.ok === false ? state.error : ""}
      </p>
    </form>
  );
}
