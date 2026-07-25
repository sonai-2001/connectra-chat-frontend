"use client";

import { useGetMe } from "@/api/auth/hooks";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import DashboardLayout from "@/module/dashboard/layout/DashboardLayout";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const { data: user, isLoading } = useGetMe();
  const router = useRouter();

  useEffect(() => {
    // Only redirect if session check is done and user is NOT authenticated
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  // All authenticated pages (including /suggestions) get the sidebar layout
  return <DashboardLayout>{children}</DashboardLayout>;
}
