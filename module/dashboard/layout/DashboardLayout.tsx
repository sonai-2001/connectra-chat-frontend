"use client";

import Sidebar from "../components/Sidebar";
import { useSocket } from "@/hooks/useSocket";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

/**
 * Shell layout for all authenticated main pages.
 * - Renders the fixed Sidebar on the left.
 * - Mounts global socket connection via useSocket.
 * - Slots active page in main content area.
 */
export default function DashboardLayout({ children }: DashboardLayoutProps) {
  useSocket(); // Maintains live WebSockets throughout the logged-in session
 
  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar />
      <main className="flex-1 ml-64 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
