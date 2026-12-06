import Link from "next/link";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { ResourceSamples } from "@/components/landing/resource-samples";

export const metadata = { title: "Learning resources | SadanLearn" };

export default function ResourcesPage() {
  return (
    <>
      <PageHeader title="Learning resources" breadcrumbs={[{ label: "Resources" }]}
        description="Try these sample activities with a notebook and a few quiet minutes." />
      <Container className="py-12 lg:py-16">
        <ResourceSamples />
        <section className="mt-12 border-t border-school-border pt-8">
          <h2 className="text-2xl font-semibold text-navy">Looking for your class notes?</h2>
          <p className="my-3 leading-relaxed">Sign in with your school account to reach your class materials.</p>
          <Link href="/login" className="school-link">Enter SadanLearn</Link>
        </section>
      </Container>
    </>
  );
}
