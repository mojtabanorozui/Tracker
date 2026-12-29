"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import Sidebar from "../components/Sidebar";
import { supabase } from "../lib/supabase";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    let active = true;

    // Check whether the user is logged in
    async function checkSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!active) return;

      if (!session) {
        setAuthorized(false);
        router.replace("/login");
        return;
      }

      setAuthorized(true);
    }

    checkSession();

    // Listen for logout and session changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setAuthorized(false);
        router.replace("/login");
      }
    });

    // Clean up the listener
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router]);

  // Don't display the sidebar while checking authentication
  if (!authorized) {
    return null;
  }

  return (
    <div className="min-h-screen">
      <Sidebar />

      <main className="min-h-screen md:ml-64">
        <div className="mx-auto max-w-[1600px] px-5 py-8 md:px-10 md:py-10">
          {children}
        </div>
      </main>
    </div>
  );
}
