import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Container } from "@/components/shared/container";
import { SCHOOL_INFO } from "@/lib/mock-data/school";

export const metadata = { title: "Contact and location | SadanLearn" };

export default function ContactPage() {
  const mapQuery = encodeURIComponent([SCHOOL_INFO.name, SCHOOL_INFO.location].join(", "));
  return (
    <>
      <PageHeader title="Contact the school" breadcrumbs={[{ label: "Contact" }]}
        description="Find the school office or get help with access to SadanLearn." />
      <Container className="grid gap-8 py-12 md:grid-cols-2 lg:py-20">
        <section className="rounded-2xl bg-navy p-7 text-warm-cream sm:p-10">
          <MapPin aria-hidden="true" className="mb-5 text-primary-pink" />
          <h2 className="font-serif text-3xl">School office</h2>
          <address className="mt-4 max-w-md leading-relaxed not-italic">
            <strong>{SCHOOL_INFO.name}</strong><br />{SCHOOL_INFO.location}
          </address>
          <a className="mt-6 inline-flex items-center gap-1 font-semibold text-primary-pink underline underline-offset-4"
            href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}>Find the school on Google Maps <ArrowUpRight size={16} aria-hidden="true" /></a>
        </section>
        <div className="space-y-8 p-2 sm:p-6">
          <section><h2 className="text-2xl font-semibold text-navy">Admissions and visits</h2>
            <p className="mt-2 leading-relaxed">{SCHOOL_INFO.verifiedContactPlaceholder}</p></section>
          <section><h2 className="text-2xl font-semibold text-navy">School account help</h2>
            <p className="my-2 leading-relaxed">If you need an account or help signing in, ask the school office. If you already have your school credentials, open the portal to continue.</p>
            <Link className="school-link" href="/login">Enter SadanLearn</Link></section>
        </div>
      </Container>
    </>
  );
}
