import Link from "next/link";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { LEARNING_PILLARS } from "@/lib/mock-data/school";

export const metadata = { title: "Learning pillars | SadanLearn" };

const activities: Record<string, { title: string; prompt: string }> = {
  learn: { title: "Return to a lesson", prompt: "Close your notes after reading a page. Write down its main idea, then check which detail you missed." },
  plan: { title: "Make room for revision", prompt: "Choose one topic for today. Set aside ten minutes to revisit it, and leave time to check one practice answer." },
  explore: { title: "Follow a question", prompt: "Choose something you noticed on your way to school. Write a question about it and think of one way to investigate." },
  grow: { title: "Explain it in your own words", prompt: "Teach a new word or a maths method to someone at home. Ask which part of your explanation helped them understand." },
};

export default function LearningPage() {
  return (
    <>
      <PageHeader title="Four ways to learn" breadcrumbs={[{ label: "Learning Pillars" }]}
        description="Learn, plan, explore and grow. Try one small activity from each pillar during your week." />
      <Container size="md" className="py-8 sm:py-14">
        {LEARNING_PILLARS.map(({ id, title }) => (
          <section id={id} key={id} className="grid gap-3 border-b border-school-border py-8 sm:grid-cols-[1fr_2fr]">
            <h2 className="font-serif text-4xl text-terracotta-dark">{title}</h2>
            <div><h3 className="text-xl font-semibold text-navy">{activities[id].title}</h3>
              <p className="mt-2 max-w-xl leading-relaxed">{activities[id].prompt}</p></div>
          </section>
        ))}
        <Link href="/resources" className="school-link mt-8 inline-block">Try a sample learning resource</Link>
      </Container>
    </>
  );
}
