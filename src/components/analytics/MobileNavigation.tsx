"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, LayoutDashboard, CalendarDays, Shield, Archive } from "lucide-react";

const navigation = [
  {
    label: "Overview",
    href: "/",
    icon: LayoutDashboard,
    active: (pathname: string) => pathname === "/",
  },
  {
    label: "Matches",
    href: "/matches",
    icon: CalendarDays,
    active: (pathname: string) => pathname.startsWith("/matches"),
  },
  {
    label: "Teams",
    href: "/teams",
    icon: Shield,
    active: (pathname: string) => pathname.startsWith("/teams"),
  },
  {
    label: "Bundesliga Archive",
    href: "/bundesliga",
    icon: Archive,
    active: (pathname: string) => pathname.startsWith("/bundesliga"),
  },
];

const MobileNavigation = () => {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="relative z-50 border-b border-[#E8E5DE] bg-white lg:hidden">
      <div className="flex items-center justify-between px-5 py-4">
        <Link href="/" onClick={() => setIsOpen(false)} className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#202631] text-sm font-bold text-white">
            FA
          </div>

          <div>
            <p className="text-sm font-bold tracking-wide text-[#202631]">FOOTBALL</p>
            <p className="text-[10px] tracking-[0.18em] text-[#8B8B86]">ANALYTICS</p>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setIsOpen((current) => !current)}
          aria-label={isOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={isOpen}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-[#202631] transition hover:bg-[#F7F6F2]"
        >
          {isOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>

      {isOpen && (
        <nav className="border-t border-[#E8E5DE] px-5 py-4">
          <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.18em] text-[#A09D95]">
            NAVIGATION
          </p>

          <div className="flex flex-col gap-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = item.active(pathname);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                    isActive
                      ? "bg-[#F7F6F2] font-semibold text-[#A52A3A]"
                      : "text-[#555B63] hover:bg-[#F7F6F2] hover:text-[#202631]"
                  }`}
                >
                  <Icon size={18} strokeWidth={1.8} />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
};

export default MobileNavigation;
