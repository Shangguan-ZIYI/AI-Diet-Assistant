"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { CircleExclamationPoint, Eye, EyeOff } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";

interface AuthFormProps {
  mode: "login" | "register";
}

const PHONE_RE = /^1[3-9]\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const { t } = useI18n();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ identifier?: string; password?: string }>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isRegister = mode === "register";

  // Validate here (not with native `required`/`minLength`) so messages follow
  // the app language rather than the browser's.
  function validate() {
    const errors: typeof fieldErrors = {};
    const id = identifier.trim();
    if (!id) errors.identifier = t.validation.identifierRequired;
    else if (isRegister && !PHONE_RE.test(id) && !EMAIL_RE.test(id)) errors.identifier = t.validation.identifierInvalid;
    if (!password) errors.password = t.validation.passwordRequired;
    else if (isRegister && password.length < 6) errors.password = t.validation.passwordMin;
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!validate()) return;
    setLoading(true);

    const id = identifier.trim();
    try {
      if (isRegister) {
        const res = await fetch("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          // An empty name is omitted so the server picks a default
          body: JSON.stringify({ identifier: id, password, name: name.trim() || undefined }),
        });
        const data = await res.json().catch(() => null);
        if (!data?.success) {
          setError(data?.error?.message ?? t.auth.registerFailed);
          return;
        }
        const signInResult = await signIn("credentials", { identifier: id, password, redirect: false });
        if (signInResult?.error) {
          setError(t.auth.registeredLoginManually);
          router.push("/login");
          return;
        }
        router.push("/profile-setup");
      } else {
        const result = await signIn("credentials", { identifier: id, password, redirect: false });
        if (result?.error) {
          setError(t.auth.invalidCredentials);
          return;
        }
        router.push("/home");
      }
    } catch (err) {
      console.error("Auth error:", err);
      setError(t.api.network);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {isRegister && (
        <Field htmlFor="auth-name" label={t.auth.name} optional>
          <Input
            id="auth-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.auth.namePlaceholder}
            autoComplete="name"
            maxLength={50}
          />
        </Field>
      )}

      <Field htmlFor="auth-identifier" label={t.auth.identifier} error={fieldErrors.identifier}>
        <Input
          id="auth-identifier"
          type="text"
          value={identifier}
          onChange={(e) => {
            setIdentifier(e.target.value);
            if (fieldErrors.identifier) setFieldErrors((f) => ({ ...f, identifier: undefined }));
          }}
          placeholder={t.auth.identifierPlaceholder}
          autoComplete="username"
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
          invalid={!!fieldErrors.identifier}
        />
      </Field>

      <Field htmlFor="auth-password" label={t.auth.password} error={fieldErrors.password}>
        <div className="relative">
          <Input
            id="auth-password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) setFieldErrors((f) => ({ ...f, password: undefined }));
            }}
            placeholder={isRegister ? t.auth.passwordPlaceholderNew : t.auth.passwordPlaceholder}
            autoComplete={isRegister ? "new-password" : "current-password"}
            invalid={!!fieldErrors.password}
            className="pr-12"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? t.auth.hidePassword : t.auth.showPassword}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-1 my-auto flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-warm-500 hover:text-warm-800"
          >
            {showPassword ? <EyeOff className="h-[18px] w-[18px]" aria-hidden /> : <Eye className="h-[18px] w-[18px]" aria-hidden />}
          </button>
        </div>
      </Field>

      {error && (
        <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-700">
          <CircleExclamationPoint className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}

      <Button type="submit" loading={loading} className="mt-2">
        {loading ? t.auth.pleaseWait : isRegister ? t.auth.submitRegister : t.auth.submitLogin}
      </Button>
    </form>
  );
}
