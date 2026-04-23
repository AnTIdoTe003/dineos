"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  UtensilsCrossed,
  SquareDashedKanban,
  ClipboardList,
  ChefHat,
  Receipt,
  CalendarDays,
  LineChart,
  Settings,
} from "lucide-react";

import { cn } from "@/lib/utils";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Menu", href: "/dashboard/menu", icon: UtensilsCrossed },
  { name: "Tables", href: "/dashboard/tables", icon: SquareDashedKanban },
  { name: "Orders", href: "/dashboard/orders", icon: ClipboardList },
  { name: "Kitchen", href: "/dashboard/kitchen", icon: ChefHat },
  { name: "Billing", href: "/dashboard/billing", icon: Receipt },
  { name: "Reservations", href: "/dashboard/reservations", icon: CalendarDays },
  { name: "Analytics", href: "/dashboard/analytics", icon: LineChart },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname().split("/").pop();
  console.log(pathname);



  return (
    <div className="flex h-full w-64 flex-col border-r bg-card/50 backdrop-blur-sm px-4 py-6">
      <div className="flex items-center gap-2 px-2 mb-8">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
          D
        </div>
        <span className="text-xl font-bold tracking-tight">DineOS</span>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.name.toLowerCase();
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-6 px-2">
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-xs font-medium text-muted-foreground">Premium Plan</p>
          <p className="text-sm font-semibold mt-1">Multi-branch Ready</p>
        </div>
      </div>
    </div>
  );
}
