import { Hero } from "@/components/landing/hero";
import { AboutSchool } from "@/components/landing/about-school";
import { LearningPillars } from "@/components/landing/learning-pillars";
import { StudentExperience } from "@/components/landing/student-experience";
import { LearningBeyondClassroom } from "@/components/landing/learning-beyond-classroom";
import { LmsPreview } from "@/components/landing/lms-preview";
import { CtaSection } from "@/components/landing/cta-section";

export default function LandingPage() {
  return (
    <>
      <Hero />
      <AboutSchool />
      <LearningPillars />
      <StudentExperience />
      <LearningBeyondClassroom />
      <LmsPreview />
      <CtaSection />
    </>
  );
}
