import {
  CalendarDays,
  FolderTree,
  Mail,
  MessageCircleQuestion,
  MessagesSquare,
  Newspaper,
  Send,
  Package,
  Receipt,
  Settings,
  Star,
  Store,
  TicketPercent,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { Stats } from "@/lib/types";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Which queue count shows as the orange badge. */
  queue?: keyof Stats["queues"];
};

export const NAV: { group: string | null; items: NavItem[] }[] = [
  { group: null, items: [{ href: "/", label: "Today", icon: CalendarDays }] },
  {
    group: "Sales",
    items: [
      { href: "/orders", label: "Orders", icon: Receipt },
      { href: "/coupons", label: "Coupons", icon: TicketPercent },
    ],
  },
  {
    group: "Catalogue",
    items: [
      { href: "/products", label: "Products", icon: Package, queue: "pendingProducts" },
      { href: "/categories", label: "Categories", icon: FolderTree },
    ],
  },
  {
    group: "Marketplace",
    items: [
      { href: "/stores", label: "Stores", icon: Store, queue: "pendingVendors" },
      { href: "/users", label: "Customers & accounts", icon: Users },
    ],
  },
  {
    group: "Community",
    items: [
      { href: "/reviews", label: "Reviews", icon: Star, queue: "pendingReviews" },
      { href: "/comments", label: "Comments", icon: MessagesSquare, queue: "pendingComments" },
      { href: "/inquiries", label: "Inquiries", icon: MessageCircleQuestion, queue: "openInquiries" },
      { href: "/messages", label: "Messages", icon: Mail, queue: "unreadMessages" },
    ],
  },
  {
    group: "Content",
    items: [
      { href: "/posts", label: "Blog posts", icon: Newspaper },
      { href: "/newsletter", label: "Newsletter", icon: Send },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
