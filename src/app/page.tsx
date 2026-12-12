
import Navbar from "@/app/components/saakshi/landing/navbar";
import Hero from "@/app/components/saakshi/landing/hero";
import LandingSections from "@/app/components/saakshi/landing/sections";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#fafaf6]">
      <Navbar />
      <Hero />
      <LandingSections />
    </main>
  );
}
