import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { SCHOOL_INFO } from "@/lib/mock-data/school";

export const metadata = { title: "About the school | SadanLearn" };

export default function AboutPage() {
  return (
    <>
      <PageHeader title={SCHOOL_INFO.name} breadcrumbs={[{ label: "About School" }]}
        description="A school community in Hemmigepura, Bengaluru, and the service-learning project built for its students." />
      <Container className="grid items-center gap-10 py-12 md:grid-cols-2 lg:gap-20 lg:py-20">
        <figure>
          <Image src="/images/school/building.png" alt="Pink and cream exterior of Sanjoe Sadan Convent School"
            width={720} height={540} sizes="(min-width: 768px) 48vw, 100vw"
            className="aspect-[4/3] w-full rounded-2xl object-cover" />
          <figcaption className="mt-3 text-sm text-muted-text">The school building in Hemmigepura, Bengaluru.</figcaption>
        </figure>
        <div className="space-y-5 text-base leading-relaxed">
          <h2 className="font-serif text-4xl text-navy">From the classroom to home</h2>
          <p>SadanLearn gives a student a place to pick up where a lesson ended. A notebook question, a chapter to revisit or an approaching homework deadline can each be a starting point.</p>
          <p>The public site introduces the learning tools. Students and teachers can enter their school portal for class materials and assignments.</p>
          <div className="flex flex-wrap gap-x-6 gap-y-3"><Link className="school-link" href="/learning">Explore the learning pillars</Link>
            <Link className="school-link" href="/contact">Find the school office</Link></div>
        </div>
      </Container>
    </>
  );
}
