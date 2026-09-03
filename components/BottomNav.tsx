"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Users, Building2, Search, Shield, User } from "lucide-react";
import { navFor } from "./nav";

const ICONS: Record<string, React.ComponentType<{ size?: number }>> = {
  home: Home,
  users: Users,
  building: Building2,
  search: Search,
  shield: Shield,
  user: User,
};

export default function BottomNav({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  const items = navFor(isAdmin);

  return (
    <>
      {/* Desktop inline nav, lives in the header row area */}
      <nav className="hidden md:flex sticky top-14 z-20 bg-card border-b border-border">
        <div className="max-w-5xl mx-auto w-full px-4 flex gap-1">
          {items.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-4 h-11 flex items-center text-sm font-semibold border-b-2 transition-colors ${
                  active ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-navy"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Phone bottom tab bar */}
      <nav className="bottom-nav md:hidden fixed bottom-0 left-0 right-0 z-30 bg-card border-t border-border">
        <div className={`grid`} style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0,1fr))` }}>
          {items.map((item) => {
            const Icon = ICONS[item.icon];
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-0.5 h-14 text-[10px] font-semibold ${
                  active ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <Icon size={20} />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
