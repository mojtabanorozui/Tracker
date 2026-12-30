"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Onboarding from "../components/Onboarding";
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

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setAuthorized(false);
        router.replace("/login");
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router]);

  if (!authorized) return null;

  return (
    <div className="min-h-screen w-full">
      <Sidebar />

      <div className="min-h-screen w-full min-w-0 md:pl-64">
        <main className="mx-auto min-h-screen w-full min-w-0 max-w-[1600px] px-4 py-5 sm:px-6 md:px-8 md:py-7">
          {children}
        </main>
      </div>

      <Onboarding />
    </div>
  );
}
