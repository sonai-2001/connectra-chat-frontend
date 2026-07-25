"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, type RegisterFormData } from "../schemas/authSchemas";
import AuthCard from "../components/AuthCard";
import InputField from "../components/InputField";
import SubmitButton from "../components/SubmitButton";
import { useRegister } from "@/api/auth/hooks";

export default function RegisterPage() {
  const router = useRouter();
  
  const { mutate: registerUser, isPending, error, isError } = useRegister();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = (data: RegisterFormData) => {
    const { confirmPassword, ...payload } = data;
    
    registerUser(payload, {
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
  const serverErrorMessage = (error as any)?.response?.data?.message || "Something went wrong. Please try again.";

  return (
    <AuthCard
      title="Create your account"
      subtitle="Join Connectra and start connecting"
      footerText="Already have an account?"
      footerLinkLabel="Sign in here"
      footerLinkHref="/login"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {/* Server-side error banner handled entirely by TanStack Query */}
        {isError && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-xl text-center">
            {serverErrorMessage}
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
            isLoading={isPending}
          />
        </div>
      </form>
    </AuthCard>
  );
}
