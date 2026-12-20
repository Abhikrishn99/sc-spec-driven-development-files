import Link from "next/link";
import { readFormState } from "../../../src/lib/form-state";
import { createAgent } from "./actions";

export const dynamic = "force-dynamic";

export type NewAgentPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function NewAgentPage({ searchParams }: NewAgentPageProps) {
  const { errors, values } = readFormState(await searchParams);

  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:px-6 sm:py-16">
      <p className="text-sm uppercase tracking-widest text-neutral-500">
        Admissions
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-brand-black sm:text-4xl">
        File a new agent
      </h1>
      <p className="mt-3 text-neutral-700">
        A short record so the clinic knows who they are when they come in.
      </p>

      <form action={createAgent} className="mt-10 space-y-6" noValidate>
        <Field
          label="Name"
          name="name"
          defaultValue={values.name}
          error={errors.name}
          autoFocus
          required
        />
        <Field
          label="Model"
          name="model"
          placeholder="gpt-ish, claude-ish, …"
          defaultValue={values.model}
          error={errors.model}
          required
        />
        <TextareaField
          label="Intake notes"
          name="intakeNotes"
          hint="What brought them in? Optional."
          defaultValue={values.intakeNotes}
          error={errors.intakeNotes}
          rows={4}
        />

        <div className="flex items-center gap-4 pt-2">
          <button
            type="submit"
            className="rounded-sm border border-brand-orange bg-brand-orange px-4 py-2 text-sm font-medium text-white hover:bg-[color:var(--brand-orange)]/90"
          >
            Admit agent
          </button>
          <Link
            href="/agents"
            className="text-sm text-neutral-600 hover:text-brand-black"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

type FieldProps = {
  label: string;
  name: string;
  defaultValue?: string;
  error?: string;
  placeholder?: string;
  autoFocus?: boolean;
  required?: boolean;
};

function Field({
  label,
  name,
  defaultValue,
  error,
  placeholder,
  autoFocus,
  required
}: FieldProps) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-brand-black">
        {label}
      </span>
      <input
        name={name}
        defaultValue={defaultValue ?? ""}
        placeholder={placeholder}
        autoFocus={autoFocus}
        required={required}
        className={`mt-1 block w-full rounded-sm border bg-white px-3 py-2 text-sm ${
          error ? "border-brand-orange" : "border-neutral-300"
        } focus:border-brand-orange focus:outline-none`}
      />
      {error ? (
        <span className="mt-1 block text-sm text-brand-orange">{error}</span>
      ) : null}
    </label>
  );
}

type TextareaFieldProps = FieldProps & { rows?: number; hint?: string };

function TextareaField({
  label,
  name,
  defaultValue,
  error,
  rows = 3,
  hint
}: TextareaFieldProps) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-brand-black">
        {label}
      </span>
      {hint ? (
        <span className="block text-sm text-neutral-500">{hint}</span>
      ) : null}
      <textarea
        name={name}
        defaultValue={defaultValue ?? ""}
        rows={rows}
        className={`mt-1 block w-full rounded-sm border bg-white px-3 py-2 text-sm ${
          error ? "border-brand-orange" : "border-neutral-300"
        } focus:border-brand-orange focus:outline-none`}
      />
      {error ? (
        <span className="mt-1 block text-sm text-brand-orange">{error}</span>
      ) : null}
    </label>
  );
}
