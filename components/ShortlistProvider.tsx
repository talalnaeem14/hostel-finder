"use client";

import { createContext, useContext, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toggleFavouriteAction } from "@/app/actions/favourites";

interface ShortlistContextValue {
  ids: string[];
  count: number;
  isShortlisted: (id: string) => boolean;
  toggle: (id: string) => void;
}

const ShortlistContext = createContext<ShortlistContextValue | null>(null);

export function ShortlistProvider({
  children,
  initialIds,
  loggedIn,
}: {
  children: React.ReactNode;
  initialIds: string[];
  loggedIn: boolean;
}) {
  const [ids, setIds] = useState<string[]>(initialIds);
  const router = useRouter();
  const pathname = usePathname();

  const goToLogin = () => router.push(`/login?callbackUrl=${encodeURIComponent(pathname)}`);

  const toggle = async (id: string) => {
    if (!loggedIn) {
      goToLogin(); // logged-out users cannot save anything
      return;
    }

    const wasSaved = ids.includes(id);
    // update the heart straight away, then confirm with the server
    setIds((prev) => (wasSaved ? prev.filter((x) => x !== id) : [...prev, id]));

    const res = await toggleFavouriteAction(id);
    if (!res.ok) {
      // roll back
      setIds((prev) =>
        wasSaved ? (prev.includes(id) ? prev : [...prev, id]) : prev.filter((x) => x !== id),
      );
      if (res.error === "login") goToLogin();
    }
  };

  const value: ShortlistContextValue = {
    ids,
    count: ids.length,
    isShortlisted: (id) => ids.includes(id),
    toggle,
  };

  return <ShortlistContext.Provider value={value}>{children}</ShortlistContext.Provider>;
}

export function useShortlist() {
  const ctx = useContext(ShortlistContext);
  if (!ctx) throw new Error("useShortlist must be used inside ShortlistProvider");
  return ctx;
}