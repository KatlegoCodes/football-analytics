"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, CalendarDays, Shield, Archive } from "lucide-react";

const Sidebar = () => {
  const pathname = usePathname();

  const navigation = [
    {
      label: "Overview",
      href: "/",
      icon: LayoutDashboard,
      active: pathname === "/",
    },
    {
      label: "Matches",
      href: "/matches",
      icon: CalendarDays,
      active: pathname.startsWith("/matches"),
    },
    {
      label: "Teams",
      href: "/teams",
      icon: Shield,
      active: pathname.startsWith("/teams"),
    },
  ];

  return (
    <aside className="hidden min-h-screen w-64 shrink-0 flex-col border-r border-[#E8E5DE] bg-white px-5 py-7 lg:flex">
      {/* Brand */}
      <Link href="/" className="mb-12 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#202631] text-sm font-bold text-white">
          FA
        </div>

        <div>
          <p className="text-sm font-bold tracking-wide text-[#202631]">FOOTBALL</p>
          <p className="text-xs tracking-[0.18em] text-[#8B8B86]">ANALYTICS</p>
        </div>
      </Link>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col gap-8">
        <div>
          <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.18em] text-[#A09D95]">
            WORKSPACE
          </p>

          <div className="flex flex-col gap-1">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={item.active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                    item.active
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
        </div>

        <div>
          <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.18em] text-[#A09D95]">
            COMPETITIONS
          </p>

          <Link
            href="/bundesliga"
            aria-current={pathname.startsWith("/bundesliga") ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
              pathname.startsWith("/bundesliga")
                ? "bg-[#F7F6F2] font-semibold text-[#A52A3A]"
                : "text-[#555B63] hover:bg-[#F7F6F2] hover:text-[#202631]"
            }`}
          >
            <Archive size={18} strokeWidth={1.8} />
            Bundesliga Archive
          </Link>
        </div>
      </nav>

      {/* Footer */}
      <div className="border-t border-[#E8E5DE] pt-5">
        <p className="text-xs font-medium text-[#202631]">Football Intelligence</p>
        <p className="mt-1 text-xs text-[#A09D95]">Powered by data.</p>
      </div>
    </aside>
  );
};

export default Sidebar;
