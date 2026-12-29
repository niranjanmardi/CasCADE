import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { MainLayout } from '@/layouts/MainLayout';
import { DownloadCenter } from '@/sections/DownloadCenter';
import { FeaturesShowcase } from '@/sections/FeaturesShowcase';
import { HeroSection } from '@/sections/HeroSection';
import { ScreenshotGallery } from '@/sections/ScreenshotGallery';
import { TryAppSection } from '@/sections/TryAppSection';

export function HomePage() {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const id = hash.slice(1);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [hash]);

  return (
    <MainLayout>
      <HeroSection />
      <TryAppSection />
      <FeaturesShowcase />
      <ScreenshotGallery />
      <DownloadCenter />
    </MainLayout>
  );
}
