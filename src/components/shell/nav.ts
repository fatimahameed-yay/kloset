import { Baby, Bot, CalendarDays, ClipboardList, Compass, Flower2, Gem, HandHeart, Home, LayoutGrid, LineChart, MessagesSquare, PenTool, PersonStanding, Scissors, Settings, ShieldCheck, ShoppingBag, Sparkles, Star, Tag, UserRound, Users, type LucideIcon } from "lucide-react";
import type { Role } from "@/lib/types";
export interface NavItem { href: string; label: string; icon: LucideIcon }
export interface NavGroup { label?: string; items: NavItem[] }
const n = (href: string, label: string, icon: LucideIcon): NavItem => ({ href, label, icon });
const account: NavGroup = { label: "Account", items: [n("/profile", "Profile and settings", Settings)] };
export const NAV: Record<Role, NavGroup[]> = {
  customer: [
    { items: [n("/", "Home", Home), n("/closet", "My Closet", LayoutGrid), n("/studio", "Styling Studio", Sparkles), n("/try-on", "2D Try-On", PersonStanding), n("/family", "Family Closet", Baby), n("/calendar", "Outfit Calendar", CalendarDays), n("/insights", "Wardrobe Intelligence", LineChart)] },
    { label: "Services", items: [n("/stylists", "Find a Stylist", Gem), n("/tailors", "Tailors & Alterations", Scissors), n("/design", "Design Studio", PenTool), n("/workspace", "Professional Studio", MessagesSquare)] },
    { label: "Discover", items: [n("/wedding", "The Wedding Edit", Flower2), n("/shop", "Brands & Shopping", ShoppingBag), n("/community", "Community", Users), n("/trends", "Trends & Discovery", Compass), n("/donate", "Donate Bin", HandHeart)] },
    account,
  ],
  stylist: [{ items: [n("/", "Overview", Home), n("/pro/bookings", "Bookings", CalendarDays), n("/pro/clients", "Clients", Users), n("/workspace", "Professional Studio", MessagesSquare)] }, { label: "Your listing", items: [n("/pro/services", "Services", ClipboardList), n("/pro/availability", "Availability", CalendarDays), n("/pro/reviews", "Reviews", Star), n("/stylists/mahnoor", "Public profile", UserRound)] }, { label: "Discover", items: [n("/community", "Community", Users), n("/trends", "Trends & Discovery", Compass)] }, account],
  tailor: [{ items: [n("/", "Overview", Home), n("/pro/requests", "Orders", ClipboardList), n("/pro/clients", "Clients", Users), n("/workspace", "Professional Studio", MessagesSquare), n("/design", "Design projects", PenTool)] }, { label: "Your listing", items: [n("/pro/services", "Services", Scissors), n("/pro/availability", "Availability", CalendarDays), n("/pro/reviews", "Reviews", Star), n("/tailors/rafiq", "Public profile", UserRound)] }, account],
  designer: [{ items: [n("/", "Overview", Home), n("/design", "Design projects", PenTool), n("/workspace", "Professional Studio", MessagesSquare)] }, { label: "The Wedding Edit", items: [n("/pro/atelier", "Atelier desk", ClipboardList), n("/wedding/designers", "Designer directory", Flower2)] }, { label: "Discover", items: [n("/trends", "Trends & Discovery", Compass), n("/tailors", "Tailors", Scissors), n("/community", "Community", Users)] }, account],
  brand: [{ items: [n("/", "Overview", Home), n("/pro/products", "Products", Tag), n("/shop/brand/saahil", "Storefront", ShoppingBag)] }, { label: "Discover", items: [n("/trends", "Trends & Discovery", Compass), n("/community", "Community", Users)] }, account],
  admin: [{ items: [n("/", "Overview", Home), n("/pro/verification", "Verification", ShieldCheck), n("/pro/moderation", "Moderation", Bot), n("/pro/donations", "Donations", HandHeart)] }, { label: "Platform", items: [n("/stylists", "Stylists", Gem), n("/tailors", "Tailors", Scissors), n("/community", "Community", Users), n("/shop", "Catalogue", ShoppingBag)] }, account],
};
export const ROLES: { id: Role; label: string; blurb: string }[] = [
  { id: "customer", label: "Customer", blurb: "Closet, styling, bookings and shopping" }, { id: "stylist", label: "Stylist", blurb: "Clients, bookings and service listings" }, { id: "tailor", label: "Tailor", blurb: "Alteration requests, quotes and order status" },
  { id: "designer", label: "Designer", blurb: "Design projects, revisions and approvals" }, { id: "brand", label: "Brand representative", blurb: "Sample catalogue and wishlist signals" }, { id: "admin", label: "Admin", blurb: "Verification, moderation and donations" },
];
