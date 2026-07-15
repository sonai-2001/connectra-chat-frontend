"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginFormData } from "../schemas/authSchemas";
import AuthCard from "../components/AuthCard";
import InputField from "../components/InputField";
import SubmitButton from "../components/SubmitButton";

/**
 * LoginPage: assembles the login form using
 * React Hook Form + Zod, inside the shared AuthCard layout.
 *
 * TODO (Auth Module): Replace the console.log with a real API call
 * to POST /api/auth/login once the backend auth module is ready.
 */
export default function LoginPage() {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setServerError(null);
    try {
      // ── Placeholder — wire up real API call here ──
      console.log("Login payload:", data);
      await new Promise((r) => setTimeout(r, 1000)); // simulate network
    } catch {
      setServerError("Invalid email or password. Please try again.");
    }
  };

  return (
    <AuthCard
      title="Welcome back 👋"
      subtitle="Sign in to your Connectra account"
      footerText="Don't have an account?"
      footerLinkLabel="Register here"
      footerLinkHref="/register"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {/* Server-side error banner */}
        {serverError && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-xl text-center">
            {serverError}
          </div>
        )}

        <InputField
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />

        <InputField
          label="Password"
          type="password"
          placeholder="••••••••"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />

        <div className="pt-2">
          <SubmitButton
            label="Sign In"
            loadingLabel="Signing in..."
            isLoading={isSubmitting}
          />
        </div>
      </form>
    </AuthCard>
  );
}
