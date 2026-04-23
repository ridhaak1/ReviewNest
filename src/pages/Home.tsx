import { AppLayout } from "../components/layout/AppLayout";
import HeroSection from "../components/home/HeroSection";
import PlatformBarSection from "../components/home/PlatformBarSection";
import HowItWorksSection from "../components/home/HowItWorksSection";
import FeaturesSection from "../components/home/FeaturesSection";
import TestimonialsSection from "../components/home/TestimonialsSection";
import PricingSection from "../components/home/PricingSection";

export default function Home() {
  return (
    <AppLayout>
      <HeroSection />
      <PlatformBarSection />
      <HowItWorksSection />
      <FeaturesSection />
      <TestimonialsSection />
      <PricingSection />
    </AppLayout>
  );
}
