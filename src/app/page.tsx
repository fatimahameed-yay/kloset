"use client";
import { CustomerHome } from "@/components/dash/CustomerHome";
import { ProHome } from "@/components/dash/ProHome";
import { useStore } from "@/lib/store";
export default function Home() { return useStore((s) => s.role) === "customer" ? <CustomerHome /> : <ProHome />; }
