"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useSession, signIn, signOut } from "next-auth/react";
import { BookOpen, CalendarCheck, CirclePlus } from "lucide-react";
import Logo from "@/components/Logo";

const menu = [
  { href: "/hari-ini", label: "Hari Ini", Icon: CalendarCheck },
  { href: "/tambah", label: "Tambah", Icon: CirclePlus },
  { href: "/tadarus", label: "Tadarus", Icon: BookOpen },
];

export default function Nav() {
  const pathname = usePathname();
  const { data: session, status } = useSession();

  if (pathname === "/") return null;

  return (
    <nav className="fixed inset-x-0 bottom-0 flex border-t border-[#23332F] bg-[#13201D] p-2 md:inset-y-0 md:right-auto md:w-56 md:flex-col md:gap-1 md:border-t-0 md:border-r md:p-4">
      <div className="hidden items-center gap-3 px-2 pb-5 md:flex">
        <Logo />
        <span>
          <span className="block text-lg font-bold leading-tight text-[#34D399]">Sakinah</span>
          <span className="block text-xs text-[#9BB0A9]">Perencana Ramadan</span>
        </span>
      </div>
      {status === "loading" ? (
        <span className="text-xs text-[#9BB0A9]">Loading...</span>
      ) : session?.user ? (
        <>
          <span className="text-xs text-[#9BB0A9]">
            {session.user.name || session.user.email}
          </span>
          <button
            onClick={() => signOut()}
            className="ml-2 text-xs text-[#E8C77B] underline"
          >
            Logout
          </button>
        </>
      ) : (
        <button
          onClick={() => signIn("google")}
          className="ml-2 rounded-full bg-[#34D399]/10 px-3 py-1.5 text-xs text-[#34D399] hover:bg-[#34D399]/20"
        >
          Login Google
        </button>
      )}
      {menu.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex flex-1 flex-col items-center gap-1 rounded-lg px-4 py-2 text-xs md:flex-none md:flex-row md:gap-3 md:py-3 md:text-sm ${
              active
                ? "bg-[#34D399]/15 text-[#34D399]"
                : "text-[#9BB0A9] hover:text-[#EDF2EF]"
            }`}
          >
            <item.Icon className="size-5" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}