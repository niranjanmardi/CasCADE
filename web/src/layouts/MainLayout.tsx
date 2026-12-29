import type { ReactNode } from 'react';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col">
      {/* Ambient refractive light blobs behind Liquid Glass surfaces */}
      <div
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <div className="animate-liquid-float absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full bg-gradient-to-br from-[#FF9F5A]/38 via-[#FF6B00]/22 to-transparent blur-3xl" />
        <div
          className="animate-liquid-float absolute -right-28 top-[16%] h-[380px] w-[380px] rounded-full bg-gradient-to-bl from-[#FF453A]/28 via-[#FF8A50]/20 to-transparent blur-3xl"
          style={{ animationDelay: '-4s' }}
        />
        <div
          className="animate-liquid-float absolute bottom-[-10%] left-[22%] h-[400px] w-[460px] rounded-full bg-gradient-to-tr from-[#FFB26B]/30 via-[#FF6B00]/16 to-transparent blur-3xl"
          style={{ animationDelay: '-7s' }}
        />
      </div>

      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
