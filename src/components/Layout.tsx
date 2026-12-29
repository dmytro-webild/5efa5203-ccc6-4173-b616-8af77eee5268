import { Outlet } from "react-router-dom";
import NavbarDrift from "@/components/navbars/NavbarDrift";
import FooterDrift from "@/components/sections/footer/FooterDrift";

export default function Layout() {
  return (
    <div className="relative isolate flex min-h-svh flex-col bg-background text-foreground" data-button="default" data-card="filled" data-pattern="grid">
      <header data-webild-section="Header">
        <NavbarDrift
          brand="KAIROS Trading"
          navItems={[
            { name: "Methodology", href: "#methodology" },
            { name: "Pathway", href: "#pathway" },
            { name: "Memberships", href: "#pricing" },
            { name: "1-on-1", href: "#chart-setup" },
            { name: "Library", href: "#library" },
            { name: "Community", href: "#community" },
            { name: "FAQ", href: "#faq" },
          ]}
          primaryButton={{
            text: "Join KAIROS",
            href: "#pricing",
          }}
        />
      </header>
      <main className="flex-grow" data-button="default" data-card="filled" data-pattern="grid">
        <Outlet />
      </main>
      <footer data-webild-section="Footer" data-section="footer">
        <FooterDrift
          brand="KAIROS Trading Academy"
          note="A structured trading education ecosystem focused on market structure, liquidity, ICT methodology, fractal models, and disciplined risk management."
          disclaimer="Risk Disclosure: Trading financial markets involves substantial risk of loss and is not suitable for every investor. All content provided by KAIROS Trading Academy is strictly for educational purposes and is not personalized financial advice. Profits are never guaranteed."
          columns={[
            {
              title: "Education",
              links: [
                { text: "Our Methodology", href: "#methodology" },
                { text: "Learning Pathway", href: "#pathway" },
                { text: "Educational Library", href: "#library" },
                { text: "Risk Disclosure", href: "#trust" },
              ],
            },
            {
              title: "Membership",
              links: [
                { text: "Membership Plans", href: "#pricing" },
                { text: "Tier Comparison", href: "#comparison" },
                { text: "1-on-1 Chart Setup", href: "#chart-setup" },
                { text: "Discord Community", href: "#community" },
                { text: "Whop Checkout", href: "https://whop.com/checkout/kairos" },
              ],
            },
            {
              title: "Support",
              links: [
                { text: "Join Discord", href: "https://discord.gg/rvduA74mp" },
                { text: "FAQ", href: "#faq" },
                { text: "Email Access", href: "#contact" },
                { text: "Terms & Risk", href: "#trust" },
              ],
            },
          ]}
          copyright="© 2026 KAIROS Trading Academy. All rights reserved."
        />
      </footer>
    </div>
  );
}
