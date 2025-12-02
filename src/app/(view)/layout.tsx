import type { ReactNode } from "react";
import Link from "next/link";


export default function ViewLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen ">


      <main className="flex-1 flex flex-col">

        <div className="flex-1 overflow-y-auto">{children}</div>
      </main>
    </div>
  );
}


