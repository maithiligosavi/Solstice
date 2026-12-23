import Breadcrumb from '@/components/Breadcrumb';
import AboutHero from '@/pages/About/components/AboutHero';
import MaterialsSection from '@/pages/About/components/MaterialsSection';
import PillarsSection from '@/pages/About/components/PillarsSection';
import StatsStrip from '@/pages/About/components/StatsStrip';
import StorySection from '@/pages/About/components/StorySection';
import VisionMissionSection from '@/pages/About/components/VisionMissionSection';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export default function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="overflow-hidden bg-mist pt-16 sm:pt-[76px]">
      <div className="border-b border-black/5 bg-cream/95 py-3.5 backdrop-blur-sm">
        <div className="container-x">
          <Breadcrumb route="/about" onNavigate={onNavigate} className="mb-0" />
        </div>
      </div>
      <AboutHero onNavigate={onNavigate} />
      <StatsStrip />
      <StorySection />
      <MaterialsSection />
      <PillarsSection />
      <VisionMissionSection />
    </div>
  );
}
