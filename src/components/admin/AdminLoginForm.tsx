"use client";

import { useActionState, useEffect } from "react";
import { adminLoginAction } from "@/modules/admin/actions";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/FormFields";

export function AdminLoginForm() {
  const [state, formAction, pending] = useActionState(adminLoginAction, null);

  useEffect(() => {
    if (state?.ok) {
      window.location.assign("/admin");
    }
  }, [state]);

  return (
    <form action={formAction} className="space-y-4">
      {state?.error && (
        <p
          role="alert"
          className="border border-madder/40 bg-cotton-50 p-3 text-[0.875rem] text-madder"
        >
          {state.error}
        </p>
      )}
      <TextField
        id="admin-email"
        name="email"
        label="Email"
        type="email"
        required
        autoComplete="email"
      />
      <TextField
        id="admin-password"
        name="password"
        label="Password"
        type="password"
        required
        autoComplete="current-password"
      />
      <Button
        type="submit"
        variant="primary"
        isLoading={pending || Boolean(state?.ok)}
        className="w-full"
      >
        Sign in
      </Button>
    </form>
  );
}
