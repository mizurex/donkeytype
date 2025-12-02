"use client";

import { Sidebar } from "@/components/sidebar";


export default function ComponentsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>

      <div className="">
        <main >
          {children}
        </main>
      </div>
    </>
  );
}