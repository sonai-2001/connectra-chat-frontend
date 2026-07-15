"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, type RegisterFormData } from "../schemas/authSchemas";
import AuthCard from "../components/AuthCard";
import InputField from "../components/InputField";
import SubmitButton from "../components/SubmitButton";

/**
 * RegisterPage: assembles the register form using
 * React Hook Form + Zod (with password confirmation check),
 * inside the shared AuthCard layout.
 *
 * TODO (Auth Module): Replace the console.log with a real API call
 * to POST /api/auth/register once the backend auth module is ready.
 */
export default function RegisterPage() {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    setServerError(null);
    try {
      // ── Placeholder — wire up real API call here ──
      const { confirmPassword, ...payload } = data;
      console.log("Register payload:", payload);
      await new Promise((r) => setTimeout(r, 1000)); // simulate network
    } catch {
      setServerError("Something went wrong. Please try again.");
    }
  };

  return (
    <AuthCard
      title="Create your account"
      subtitle="Join Connectra and start connecting"
      footerText="Already have an account?"
      footerLinkLabel="Sign in here"
      footerLinkHref="/login"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {/* Server-side error banner */}
        {serverError && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-xl text-center">
            {serverError}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <InputField
            label="Full Name"
            type="text"
            placeholder="John Doe"
            autoComplete="name"
            error={errors.name?.message}
            {...register("name")}
          />
          <InputField
            label="Username"
            type="text"
            placeholder="johndoe_"
            autoComplete="username"
            error={errors.username?.message}
            {...register("username")}
          />
        </div>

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
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password")}
        />

        <InputField
          label="Confirm Password"
          type="password"
          placeholder="••••••••"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        <div className="pt-2">
          <SubmitButton
            label="Create Account"
            loadingLabel="Creating account..."
            isLoading={isSubmitting}
          />
        </div>
      </form>
    </AuthCard>
  );
}
