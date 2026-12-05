
import Link from "next/link";
import { ArrowUpRight, Menu } from "lucide-react";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "About", href: "#about" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-[#e9e9df] bg-[#fafaf6]/90 backdrop-blur-xl">
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#174c38] text-lg font-bold text-white">
            S
          </div>
          <span className="text-2xl font-semibold tracking-tight text-[#183c2e]">
            saakshi<span className="text-[#8b9c78]">.</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-9 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-[#68736a] transition hover:text-[#174c38]"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Actions */}
        <div className="hidden items-center gap-5 sm:flex">
          <Link
            href="/login"
            className="text-sm font-semibold text-[#294b3c] hover:text-[#174c38]"
          >
            Log in
          </Link>

          <Link
            href="/signup"
            className="flex items-center gap-2 rounded-full bg-[#174c38] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#103b2b]"
          >
            Get started
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {/* Mobile menu placeholder */}
        <button
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-[#174c38] sm:hidden"
        >
          <Menu size={24} />
        </button>
      </nav>
    </header>
  );
}
