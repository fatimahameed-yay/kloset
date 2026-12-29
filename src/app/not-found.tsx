import Link from "next/link";
export default function NotFound() { return <div className="py-24 text-center"><h1 className="text-[2rem]">This page is not on the rail</h1><p className="mt-2 text-taupe">The link may be old or mistyped.</p><Link href="/" className="mt-6 inline-block font-semibold underline decoration-blue decoration-2 underline-offset-4">Back to KLOSET</Link></div>; }
