import { useState } from "react";
import { Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";
import type { FieldName } from "../useHooks/use-auth-form";

type AuthFieldProps = {
  name: FieldName;
  label: string;
  placeholder: string;
  autoComplete: "name" | "email" | "current-password" | "new-password";
  error?: string;
  readOnly: boolean;
  onChange: (name: FieldName) => void;
};

export function AuthField({
  name, label, placeholder, autoComplete, error, readOnly, onChange,
}: AuthFieldProps) {
  const [visible, setVisible] = useState(false);
  const secret = name === "password" || name === "confirm";
  const Icon = secret ? LockKeyhole : name === "email" ? Mail : UserRound;
  const Toggle = visible ? EyeOff : Eye;
  const type = secret && !visible ? "password" : name === "email" ? "email" : "text";

  return (
    <div>
      <label className="mb-[7px] block text-[15px] font-extrabold" htmlFor={name}>
        {label}
      </label>
      <div className="flex items-center gap-1.5 rounded-control border-[1.5px] border-field bg-white pl-2.5 text-icon focus-within:border-focus focus-within:ring-3 focus-within:ring-[#ed776327] has-[[aria-invalid=true]]:border-brand sm:gap-3 sm:pl-4">
        <Icon size={20} aria-hidden />
        <input
          className="h-12.5 w-0 min-w-0 flex-1 scroll-my-16 text-base text-cocoa outline-none placeholder:font-medium placeholder:text-hint short:h-11"
          id={name}
          name={name}
          type={type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          readOnly={readOnly}
          required
          aria-invalid={!!error}
          aria-describedby={error ? name + "-error" : undefined}
          onChange={() => onChange(name)}
        />
        {secret && (
          <button
            className="grid size-12 cursor-pointer place-items-center hover:text-accent"
            type="button"
            aria-label={(visible ? "Ocultar " : "Mostrar ") + label.toLowerCase()}
            onClick={() => setVisible(value => !value)}
          >
            <Toggle size={20} />
          </button>
        )}
      </div>
      {error && <small className="mt-[5px] block text-accent" id={name + "-error"}>{error}</small>}
    </div>
  );
}
