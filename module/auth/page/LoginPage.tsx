"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginFormData } from "../schemas/authSchemas";
import AuthCard from "../components/AuthCard";
import InputField from "../components/InputField";
import SubmitButton from "../components/SubmitButton";
import { useLogin } from "@/api/auth/hooks";

export default function LoginPage() {
  const router = useRouter();

  const { mutate: login, isPending, error, isError } = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginFormData) => {
    login(data, {
      onSuccess: (user) => {
        if (typeof user?.friendsCount === "number" && user.friendsCount < 1) {
          router.push("/suggestions");
        } else {
          router.push("/dashboard");
        }
      },
    });
  };

  // Safely extract error message if Axios request fails
  const serverErrorMessage = (error as any)?.response?.data?.message || "Invalid email or password. Please try again.";

  return (
    <AuthCard
      title="Welcome back 👋"
      subtitle="Sign in to your Connectra account"
      footerText="Don't have an account?"
      footerLinkLabel="Register here"
      footerLinkHref="/register"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {/* Server-side error banner handled entirely by TanStack Query */}
        {isError && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-xl text-center">
            {serverErrorMessage}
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
            isLoading={isPending}
          />
        </div>
      </form>
    </AuthCard>
  );
}
