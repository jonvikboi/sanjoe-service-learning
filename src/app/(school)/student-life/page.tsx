import Link from "next/link";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";

export const metadata = { title: "Student life | SadanLearn" };

const moments = [
  { time: "After a lesson", title: "Keep one good question", text: "Write down the idea that made you curious. Compare notes with a classmate or take your question to your teacher." },
  { time: "Before homework", title: "Read the task together", text: "Check what the assignment asks for, the materials you need and when it is due. Break the first step into something you can finish today." },
  { time: "At the end of the day", title: "Look back for a minute", text: "Write one thing you can explain now and one thing to practise tomorrow. Use these two lines to start your next study session." },
];

export default function StudentLifePage() {
  return (
    <>
      <PageHeader title="A day of learning" breadcrumbs={[{ label: "Student Life" }]}
        description="Small routines to try in class, with friends and at home." />
      <Container className="grid items-start gap-10 py-12 lg:grid-cols-[3fr_2fr] lg:gap-20 lg:py-20">
        <ol className="space-y-8 border-l-2 border-primary-pink pl-6 sm:pl-9">
          {moments.map(({ time, title, text }) => (
            <li key={time}>
              <p className="text-sm font-semibold text-terracotta-dark">{time}</p>
              <h2 className="mt-1 text-2xl font-semibold text-navy">{title}</h2>
              <p className="mt-2 max-w-xl leading-relaxed">{text}</p>
            </li>
          ))}
        </ol>
        <aside className="space-y-4 rounded-2xl bg-navy p-7 text-warm-cream sm:p-10">
          <h2 className="font-serif text-3xl">A word worth sharing</h2>
          <p className="leading-relaxed">Pick a word you heard today in Kannada, Hindi or English. Ask someone how they would use it in another language. Try both versions in a sentence.</p>
          <Link href="/resources" className="font-semibold text-primary-pink underline underline-offset-4">Find a practice activity</Link>
        </aside>
      </Container>
    </>
  );
}
