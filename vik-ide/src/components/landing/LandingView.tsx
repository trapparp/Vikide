// Wrapper that groups all landing section components into a single default-exported chunk
import {
  StatsBar,
  CodePreviewSection,
  CTASection,
  LanguagesSection,
  TestimonialsSection,
  PricingSection,
  CommunityStats,
} from './LandingSections';

export { StatsBar, CodePreviewSection, CTASection, LanguagesSection, TestimonialsSection, PricingSection, CommunityStats };

export default function LandingView({ onTryFree, onLoadLesson }: { onTryFree?: () => void; onLoadLesson?: (name: string, code: string) => void }) {
  return (
    <>
      <StatsBar />
      <CodePreviewSection />
      <CTASection onGetStarted={onTryFree} />
      <LanguagesSection onLoadLesson={onLoadLesson} />
      <TestimonialsSection />
      <PricingSection onTryFree={onTryFree} />
      <CommunityStats />
    </>
  );
}
