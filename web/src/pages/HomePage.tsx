import { MainLayout } from '@/layouts/MainLayout';
import { AboutSection } from '@/sections/AboutSection';
import { DeveloperFaqSection } from '@/sections/DeveloperFaqSection';
import { DownloadCenter } from '@/sections/DownloadCenter';
import { FeaturesShowcase } from '@/sections/FeaturesShowcase';
import { FeedbackSection } from '@/sections/FeedbackSection';
import { HeroSection } from '@/sections/HeroSection';
import { ReviewsSection } from '@/sections/ReviewsSection';
import { ScreenshotGallery } from '@/sections/ScreenshotGallery';
import { WhatsNewRoadmap } from '@/sections/WhatsNewRoadmap';

export function HomePage() {
  return (
    <MainLayout>
      <HeroSection />
      <AboutSection />
      <FeaturesShowcase />
      <ScreenshotGallery />
      <DownloadCenter />
      <WhatsNewRoadmap />
      <ReviewsSection />
      <FeedbackSection />
      <DeveloperFaqSection />
    </MainLayout>
  );
}
