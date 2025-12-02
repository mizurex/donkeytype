'use client';
import { FlickeringGrid } from "@/components/ui/shadcn-io/flickering-grid/filcker-grid";
import Image from "next/image";

export default function Home() {
  return (
    <div className=" h-screen w-screen bg-red-50">   

        <div className="relative h-full z-10 bg-white ">
    <FlickeringGrid
      className="absolute inset-0"
      squareSize={4}
      gridGap={6}
      flickerChance={0.3}
      color="rgb(176, 169, 169)"
      maxOpacity={0.2}
    />
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
      <h1 className="text-black text-6xl font-light text-center">Get Your Muscle Memory Better With DonkeyType</h1>
    </div>
  </div>
  <div className=" h-60 z-10 bg-white flex items-center justify-center">
 <button className="bg-black text-white px-4 py-2 rounded-md">Start Typing</button>
  </div>
    </div>
  
  );
}
