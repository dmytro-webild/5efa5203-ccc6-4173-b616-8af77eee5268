import { Outlet } from "react-router-dom";
import NavbarDrift from "@/components/navbars/NavbarDrift";
import FooterDrift from "@/components/sections/footer/FooterDrift";

export default function Layout() {
  return (
    <div className="relative isolate min-h-svh flex flex-col bg-background text-foreground" data-button="default" data-card="filled" data-pattern="grid">
      <header data-webild-section="Header">
        <NavbarDrift
          brand="KAIROS Trading"
          navItems={[
            {
              name: "Overview",
              href: "#home"
            },
            {
              name: "Methodology",
              href: "#stars"
            },
            {
              name: "Curriculum",
              href: "#services"
            },
            {
              name: "Membership",
              href: "#pricing"
            },
            {
              name: "FAQ",
              href: "#faq"
            }
          ]}
          primaryButton={{
            text: "Join KAIROS",
            href: "#pricing"
          }}
        />
      </header>
      <main className="flex-grow" data-button="default" data-card="filled" data-pattern="grid">
        <Outlet />
      </main>
      <footer data-webild-section="Footer" data-section="footer">
        <FooterDrift
          brand="KAIROS Trading Academy"
          note="Master institutional trading, liquidity concepts, and fractal models with elite mentorship and real-time execution frameworks."
          columns={[
            {
              title: "Academy",
              links: [
                {
                  text: "Methodology",
                  href: "#services"
                },
                {
                  text: "Institutional Model",
                  href: "#stars"
                },
                {
                  text: "Pricing Tiers",
                  href: "#pricing"
                },
                {
                  text: "Success Stories",
                  href: "#testimonial"
                }
              ]
            },
            {
              title: "Platform",
              links: [
                {
                  text: "Whop Checkout",
                  href: "https://whop.com/checkout/kairos"
                },
                {
                  text: "Member Access",
                  href: "#pricing"
                },
                {
                  text: "FAQ & Portal",
                  href: "#faq"
                }
              ]
            },
            {
              title: "Support",
              links: [
                {
                  text: "Contact Team",
                  href: "#contact"
                },
                {
                  text: "Privacy Policy",
                  href: "#"
                },
                {
                  text: "Terms of Service",
                  href: "#"
                }
              ]
            }
          ]}
          copyright="© 2026 KAIROS Trading Academy. All rights reserved."
        />
      </footer>
    </div>
  );
}
