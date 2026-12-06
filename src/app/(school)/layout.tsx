import { Footer } from "@/components/landing/footer";
import { PublicNavbar } from "@/components/navigation/public-navbar";
import { RoleSwitcherBanner } from "@/components/shared/role-switcher-banner";

export default function SchoolLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="school-site flex min-h-screen flex-col bg-warm-cream">
      <a href="#school-content" className="school-skip">Skip to content</a>
      {process.env.NODE_ENV === "development" && <RoleSwitcherBanner />}
      <PublicNavbar />
      <main id="school-content" tabIndex={-1} className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
