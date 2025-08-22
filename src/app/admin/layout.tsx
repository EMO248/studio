
"use client";

import { useAuth } from "@/hooks/use-auth";
import { ShieldAlert } from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useAuth();

  if (!user || user.role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center h-full flex-1">
        <div className="text-center p-8 bg-card rounded-lg shadow-lg max-w-md">
            <ShieldAlert className="mx-auto h-16 w-16 text-destructive mb-4" />
            <h1 className="text-3xl font-bold text-destructive-foreground">Access Denied</h1>
            <p className="mt-2 text-muted-foreground">
                You do not have the necessary permissions to view this page. Please contact an administrator if you believe this is an error.
            </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
