import type { ReactNode } from 'react';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col">
      {/* Dynamic luminous light fields refracting behind pure glass surfaces */}
      <div
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <div className="animate-orb-a absolute -left-24 -top-24 h-[460px] w-[460px] rounded-full bg-gradient-to-br from-[#FF8F40]/50 via-[#FF5E3A]/28 to-transparent blur-3xl" />
        <div
          className="animate-orb-b absolute -right-28 top-[10%] h-[420px] w-[420px] rounded-full bg-gradient-to-bl from-[#FF3B30]/36 via-[#FF7A45]/24 to-transparent blur-3xl"
          style={{ animationDelay: '-3s' }}
        />
        <div
          className="animate-orb-a absolute left-[35%] top-[38%] h-[360px] w-[420px] rounded-full bg-gradient-to-tr from-[#FFB673]/38 via-[#FF6B00]/18 to-transparent blur-3xl"
          style={{ animationDelay: '-7s' }}
        />
        <div
          className="animate-orb-b absolute -bottom-24 left-[14%] h-[440px] w-[500px] rounded-full bg-gradient-to-tr from-[#FF9F5A]/40 via-[#FF453A]/20 to-transparent blur-3xl"
          style={{ animationDelay: '-5s' }}
        />
      </div>

      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
