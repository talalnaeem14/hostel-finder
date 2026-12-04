import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AuthNav from "@/components/auth/AuthNav";
import { ShortlistProvider } from "@/components/ShortlistProvider";
import { getSessionUser } from "@/lib/session";
import { getFavouriteHostelIds } from "@/lib/favourites";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "HostelHub | Student Hostel Finder",
    template: "%s | HostelHub",
  },
  description: "Find, compare and shortlist student hostels near your campus.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  // if the database is down, the site should still render
  const favouriteIds = user ? await getFavouriteHostelIds(user.id).catch(() => []) : [];

  return (
    <html lang="en">
      <body
        className={`${geist.className} flex min-h-screen flex-col bg-slate-50 text-slate-900`}
      >
        <ShortlistProvider
          key={user?.id ?? "guest"}
          initialIds={favouriteIds}
          loggedIn={!!user}
        >
          <Navbar authSlot={<AuthNav />} />
          <main className="flex-1">{children}</main>
          <Footer />
        </ShortlistProvider>
      </body>
    </html>
  );
}