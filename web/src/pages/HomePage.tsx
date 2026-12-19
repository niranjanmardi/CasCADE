import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { MainLayout } from '@/layouts/MainLayout';
import { DeveloperFaqSection } from '@/sections/DeveloperFaqSection';
import { DownloadCenter } from '@/sections/DownloadCenter';
import { FeaturesShowcase } from '@/sections/FeaturesShowcase';
import { FeedbackSection } from '@/sections/FeedbackSection';
import { HeroSection } from '@/sections/HeroSection';
import { ReviewsSection } from '@/sections/ReviewsSection';
import { ScreenshotGallery } from '@/sections/ScreenshotGallery';
import { WhatsNewRoadmap } from '@/sections/WhatsNewRoadmap';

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
      <FeaturesShowcase />
      <ScreenshotGallery />
      <WhatsNewRoadmap />
      <DownloadCenter />
      <ReviewsSection />
      <DeveloperFaqSection />
      <FeedbackSection />
    </MainLayout>
  );
}
