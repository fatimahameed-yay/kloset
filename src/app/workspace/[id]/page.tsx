"use client";
import { useParams } from "next/navigation";
import { Studio } from "@/components/pro/Workspace";
export default function Page() { return <Studio id={useParams<{ id: string }>().id} />; }
