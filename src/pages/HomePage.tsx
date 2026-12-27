import HeroDrift from "@/components/sections/hero/HeroDrift";
import StatementStarPassage from "@/components/sections/statement/StatementStarPassage";
import ServicesTiltCards from "@/components/sections/features/ServicesTiltCards";
import PricingGlassTiers from "@/components/sections/pricing/PricingGlassTiers";
import TestimonialPaperCarousel from "@/components/sections/testimonial/TestimonialPaperCarousel";
import FaqPaperAccordion from "@/components/sections/faq/FaqPaperAccordion";
import ContactInlineField from "@/components/sections/contact/ContactInlineField";
import ParticleDriftStage from "@/components/kit/ParticleDriftStage";
import LoaderParticleCount from "@/components/loaders/LoaderParticleCount";

export default function HomePage() {
  return (
    <>
      <ParticleDriftStage
        variant="wave"
      />

      <LoaderParticleCount
        brand="KAIROS"
        label="Initializing Trading Systems"
        introDelay={1.4}
      />

      <div id="home" data-webild-section="HeroDrift" data-webild-section-id="HeroDrift-1" data-section="home">
        <HeroDrift
          title="Master Market Liquidity"
          description="Master institutional liquidity, fractal models, and precision execution. Join the elite. Membership powered by Whop."
          tags={[
            "Liquidity Concepts",
            "Fractal Models",
            "ICT Methodology"
          ]}
          primaryButton={{
            text: "GET ACCESS",
            href: "https://whop.com/checkout/kairos"
          }}
          introDelay={1.4}
        />
      </div>

      <div id="stars" data-webild-section="StatementStarPassage" data-webild-section-id="StatementStarPassage-1" data-section="stars">
        <StatementStarPassage
          label="Institutional edge"
          title="Master institutional liquidity concepts and precision fractal models."
        />
      </div>

      <div id="services" data-webild-section="ServicesTiltCards" data-webild-section-id="ServicesTiltCards-1" data-section="services">
        <ServicesTiltCards
          tag="Methodology"
          title="The KAIROS Advantage"
          items={[
            {
              title: "Fractal Trading Model",
              description: "Identify market turns through self-similar price patterns.",
              imageSrc: "https://img.b2bpic.net/free-photo/empty-workspace-desktop-running-day-trading-stock-market-trends_482257-126997.jpg",
              imageAlt: "Empty workspace desktop running day trading stock market trends",
              href: "#pricing"
            },
            {
              title: "Liquidity Concepts",
              description: "Understand where market participants stop and liquidity pools reside.",
              imageSrc: "https://img.b2bpic.net/free-photo/empty-interior-forex-market-exchange-company-office-with-financial-data-growth-charts-multiple-displays-workspace-equipped-with-workstation-having-finance-statistics-real-time-graph_482257-44513.jpg",
              imageAlt: "Empty interior of forex market exchange company office with financial data and growth charts on multiple displays. Workspace equipped with workstation having finance statistics and real time graph.",
              href: "#pricing"
            },
            {
              title: "EMA Strategies",
              description: "Utilize 9, 21, and 200 EMA configurations for precision entry timing.",
              imageSrc: "https://img.b2bpic.net/free-photo/businessman-watching-phone-screen-business-evolution-close-up_482257-32836.jpg",
              imageAlt: "Businessman watching on the phone screen business evolution. Close-up",
              href: "#pricing"
            }
          ]}
          linkText="Explore Modules"
        />
      </div>

      <div id="pricing" data-webild-section="PricingGlassTiers" data-webild-section-id="PricingGlassTiers-1" data-section="pricing">
        <PricingGlassTiers
          tag="Memberships"
          title="Select Your Tier"
          description="All memberships are managed through Whop and include access to the KAIROS Academy and private Discord community."
          items={[
            {
              title: "Standard",
              price: "$199",
              period: "/month",
              description: "The perfect starting point.",
              features: [
                "Beginner Course",
                "Market Structure Lessons",
                "Weekly Announcements",
                "Community Discord Access"
              ],
              button: {
                text: "JOIN KAIROS",
                href: "https://whop.com/checkout/kairos"
              }
            },
            {
              title: "Elite",
              price: "$799",
              period: "/quarter",
              description: "For serious professional pursuit.",
              features: [
                "Advanced ICT Methodology",
                "Fractal Trading Model",
                "Private Discord Support"
              ],
              button: {
                text: "JOIN KAIROS",
                href: "https://whop.com/checkout/kairos"
              }
            },
            {
              title: "Premium",
              price: "$999",
              period: "/quarter",
              description: "Full institutional curriculum and priority Discord access.",
              badge: "Full Access",
              highlighted: true,
              features: [
                "Everything in Standard & Elite",
                "Trading Session Timing Breakdowns",
                "Recorded Video Lessons & Downloads",
                "Priority Premium Discord Access"
              ],
              button: {
                text: "JOIN KAIROS",
                href: "https://whop.com/checkout/kairos"
              }
            }
          ]}
          discord={{
            label: "Private Discord",
            description: "Unlock the KAIROS trading Discord channels directly through your Whop membership.",
            buttonText: "DISCORD ACCESS",
            href: "https://whop.com/checkout/kairos"
          }}
        />
      </div>

      <div id="testimonial" data-webild-section="TestimonialPaperCarousel" data-webild-section-id="TestimonialPaperCarousel-1" data-section="testimonial">
        <TestimonialPaperCarousel
          tag="Student Feedback"
          title="Success Stories"
          items={[
            {
              quote: "The fractal model changed everything for me.",
              name: "Alex M.",
              role: "Full-time Trader",
              imageSrc: "https://img.b2bpic.net/free-photo/portrait-brutal-bearded-macho-male-dressed-suit-dark-grey-background_613910-1524.jpg",
              imageAlt: "Portrait of brutal bearded macho male dressed in a suit over dark grey background."
            },
            {
              quote: "Clear, concise, and incredibly actionable.",
              name: "Sarah P.",
              role: "Beginner Trader",
              imageSrc: "https://img.b2bpic.net/free-photo/portrait-businesswoman-with-laptop-sitting-front-window_23-2147880579.jpg",
              imageAlt: "Portrait of businesswoman with laptop sitting in front of window"
            },
            {
              quote: "Best EMA strategy I've ever encountered.",
              name: "David W.",
              role: "Swing Trader",
              imageSrc: "https://img.b2bpic.net/free-photo/handsome-young-man-sitting-desk-working-with-laptop_1163-2364.jpg",
              imageAlt: "Handsome young man sitting at the desk working with laptop"
            },
            {
              quote: "Elite education, well worth the membership cost.",
              name: "Mike R.",
              role: "Forex Pro",
              imageSrc: "https://img.b2bpic.net/free-photo/smiling-successful-middle-aged-business-leader_1262-5690.jpg",
              imageAlt: "Smiling Successful Middle-aged Business Leader"
            }
          ]}
        />
      </div>

      <div id="faq" data-webild-section="FaqPaperAccordion" data-webild-section-id="FaqPaperAccordion-1" data-section="faq">
        <FaqPaperAccordion
          title="Common Questions"
          items={[
            {
              title: "How do I get access?",
              description: "Purchase your membership through Whop, create your account, and instantly log in to your KAIROS student dashboard."
            },
            {
              title: "Are there different tiers?",
              description: "Yes—choose from Standard, Elite, and Premium memberships via Whop, each unlocking academy lessons and Discord access."
            },
            {
              title: "Can I cancel anytime?",
              description: "Yes, memberships are managed via your Whop account portal."
            },
            {
              title: "What trading concepts are taught?",
              description: "You will master ICT methodology, liquidity concepts, the Fractal Trading Model, market structure, and EMA strategies."
            },
            {
              title: "Is content suitable for beginners?",
              description: "Yes, our curriculum spans beginner, intermediate, and advanced trading courses with recorded video lessons and downloads."
            }
          ]}
        />
      </div>

      <div id="contact" data-webild-section="ContactInlineField" data-webild-section-id="ContactInlineField-1" data-section="contact">
        <ContactInlineField
          title="Join KAIROS Now"
          namePlaceholder="Your name"
          emailPlaceholder="Your email"
          buttonText="JOIN KAIROS"
          successText="Access link sent! Check your email to join KAIROS."
          errorText="Please enter a valid email address to proceed."
          sendingText="Sending..."
          sendErrorText="Failed to send. Please try again."
        />
      </div>
    </>
  );
}
