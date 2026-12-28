import HeroDrift from "@/components/sections/hero/HeroDrift";
import StatementStarPassage from "@/components/sections/statement/StatementStarPassage";
import ServicesTiltCards from "@/components/sections/features/ServicesTiltCards";
import LearningPathway from "@/components/sections/pathway/LearningPathway";
import PricingGlassTiers from "@/components/sections/pricing/PricingGlassTiers";
import ComparisonTable from "@/components/sections/pricing/ComparisonTable";
import ChartSetupSession from "@/components/sections/coaching/ChartSetupSession";
import EducationalLibrary from "@/components/sections/library/EducationalLibrary";
import CommunitySection from "@/components/sections/community/CommunitySection";
import TestimonialPaperCarousel from "@/components/sections/testimonial/TestimonialPaperCarousel";
import FaqPaperAccordion from "@/components/sections/faq/FaqPaperAccordion";
import ContactInlineField from "@/components/sections/contact/ContactInlineField";
import RiskDisclosure from "@/components/sections/trust/RiskDisclosure";
import ParticleDriftStage from "@/components/kit/ParticleDriftStage";
import { KAIROS_DRIFT_SET } from "@/components/kit/kairosDriftSet";
import FloatingFinanceWords from "@/components/kit/FloatingFinanceWords";
import { CandlestickLightShow } from "@/components/kit/CandlestickLightShow";
import LoaderParticleCount from "@/components/loaders/LoaderParticleCount";

const WHOP_CHECKOUT_URL = "https://whop.com/checkout/kairos";

export default function HomePage() {
  return (
    <>
      <ParticleDriftStage set={KAIROS_DRIFT_SET} motion="drift" />
      <FloatingFinanceWords />
      <CandlestickLightShow />

      <LoaderParticleCount
        brand="KAIROS"
        label="Initializing Trading Systems"
        introDelay={1.4}
      />

      <div id="home" data-webild-section="HeroDrift" data-webild-section-id="HeroDrift-1" data-section="home">
        <HeroDrift
          eyebrow="Institutional Trading Education"
          title="Master the Markets. Understand the Movement."
          description="A structured trading education ecosystem focused on market structure, liquidity, ICT methodology, and advanced trading concepts."
          tags={[
            "Market Structure",
            "Liquidity Concepts",
            "ICT Methodology",
            "Fractal Models",
          ]}
          primaryButton={{
            text: "Explore Memberships",
            href: "#pricing",
          }}
          secondaryButton={{
            text: "Discover Our Methodology",
            href: "#methodology",
          }}
          introDelay={1.4}
        />
      </div>

      <div id="stars" data-webild-section="StatementStarPassage" data-webild-section-id="StatementStarPassage-1" data-section="stars">
        <StatementStarPassage
          label="Institutional Framework"
          title="Read structure, liquidity, and session delivery with clarity and discipline."
        />
      </div>

      <div id="methodology" data-webild-section="ServicesTiltCards" data-webild-section-id="ServicesTiltCards-1" data-section="methodology">
        <ServicesTiltCards
          tag="Our Methodology"
          title="Seven Core Educational Pillars"
          description="Every concept is taught as part of a unified analytical framework so you build repeatable understanding instead of chasing isolated signals."
          items={[
            {
              title: "Trading Psychology",
              icon: "brain",
              description: "Develop emotional regulation, execution discipline, patience around setups, and bias awareness to follow your plan consistently through winning and losing streaks.",
              valueLabel: "Value: Aligns mindset with process so impulse decisions stop undermining your edge.",
              imageSrc: "https://img.b2bpic.net/free-photo/excited-day-trader-gaining-money-after-selling-stocks_482257-125018.jpg?_wi=2",
              imageAlt: "focused financial trader reviewing charts in dark studio",
              href: "#pricing",
            },
            {
              title: "Market Structure",
              icon: "layers",
              description: "Analyze external and internal swing points, breaks of structure, and shifts in character to establish objective directional bias across timeframes.",
              valueLabel: "Value: Removes guesswork by anchoring every chart review to clear structural context.",
              imageSrc: "https://img.b2bpic.net/free-photo/excited-day-trader-gaining-money-after-selling-stocks_482257-125018.jpg?_wi=1",
              imageAlt: "Excited day trader gaining money after selling stocks",
              href: "#pricing",
            },
            {
              title: "Institutional Trading Concepts (ICT)",
              icon: "landmark",
              description: "Study institutional order flow mechanics including order blocks, fair value gaps, displacement candles, and premium versus discount pricing arrays.",
              valueLabel: "Value: Helps you interpret how large capital positions drive momentum and repricing.",
              imageSrc: "https://img.b2bpic.net/free-photo/empty-interior-forex-market-exchange-company-office-with-financial-data-growth-charts-multiple-displays-workspace-equipped-with-workstation-having-finance-statistics-real-time-graph_482257-44513.jpg",
              imageAlt: "Institutional trading desk with multiple displays showing real-time financial charts",
              href: "#pricing",
            },
            {
              title: "Liquidity and Price Action",
              icon: "activity",
              description: "Map buy-side and sell-side liquidity pools, equal highs and lows, inducement sweeps, and raw candle delivery around key structural thresholds.",
              valueLabel: "Value: Clarifies where orders cluster so you avoid predictable liquidity traps.",
              imageSrc: "https://img.b2bpic.net/free-photo/empty-workspace-desktop-running-day-trading-stock-market-trends_482257-126997.jpg",
              imageAlt: "Desktop trading workstation displaying market liquidity and price action charts",
              href: "#pricing",
            },
            {
              title: "Fractal Trading Models",
              icon: "fractal",
              description: "Recognize self-similar price patterns repeating from weekly and daily charts down to intraday execution windows using top-down alignment.",
              valueLabel: "Value: Builds a consistent, repeatable checklist that scales across instruments.",
              imageSrc: "https://img.b2bpic.net/free-vector/digital-technology-with-low-poly-mesh-diagram_1017-29581.jpg",
              imageAlt: "Digital technology with low poly mesh diagram",
              href: "#pricing",
            },
            {
              title: "Trading Session Analysis",
              icon: "clock",
              description: "Break down Asian range consolidation, London manipulation, and New York expansion profiles including key session open timing and macro windows.",
              valueLabel: "Value: Focuses your attention on high-clarity time windows instead of over-charting.",
              imageSrc: "https://img.b2bpic.net/free-photo/businessman-watching-phone-screen-business-evolution-close-up_482257-32836.jpg",
              imageAlt: "Trader reviewing live market session timing and analytics on mobile",
              href: "#pricing",
            },
            {
              title: "Risk Management",
              icon: "shield",
              description: "Master position sizing formulas, daily drawdown limits, R-multiple evaluation, invalidation discipline, and structured journaling practices.",
              valueLabel: "Value: Protects capital through variance so analytical skill can compound responsibly.",
              imageSrc: "https://img.b2bpic.net/free-photo/ai-powered-device-concept_23-2151924166.jpg",
              imageAlt: "Ai powered device concept",
              href: "#pricing",
            },
          ]}
          linkText="Unlock This Pillar"
        />
      </div>

      <div id="pathway" data-webild-section="LearningPathway" data-webild-section-id="LearningPathway-1" data-section="pathway">
        <LearningPathway
          tag="Learning Pathway"
          title="Five Progression Stages"
          description="Advance deliberately from market fundamentals through institutional frameworks and ongoing analytical development."
        />
      </div>

      <div id="pricing" data-webild-section="PricingGlassTiers" data-webild-section-id="PricingGlassTiers-1" data-section="pricing">
        <PricingGlassTiers
          tag="Membership Plans"
          title="Select Your Tier"
          description="Transparent monthly and quarterly billing managed through Whop. Every plan includes academy access and role-synced Discord channels."
          items={[
            {
              title: "Standard",
              price: "$80",
              period: "/month",
              billingCycle: "monthly",
              billingNote: "Total charge: $80 billed monthly",
              monthlyEquivalent: "Flexible month-to-month access",
              description: "Structured foundation for building market literacy and disciplined execution habits.",
              features: [
                "Beginner Trading Curriculum",
                "Market Structure Fundamentals",
                "Liquidity Concepts",
                "Price Action Education",
                "Risk Management Fundamentals",
                "Weekly Educational Announcements",
                "Community Discord Access",
                "Beginner Learning Roadmap",
              ],
              button: {
                text: "Start Standard — $80/mo",
                href: WHOP_CHECKOUT_URL,
              },
            },
            {
              title: "Elite",
              price: "$400",
              period: "/quarter",
              billingCycle: "quarterly",
              billingNote: "Total charge: $400 billed every 3 months",
              monthlyEquivalent: "Approximately $133/month equivalent",
              description: "Advanced institutional methodology and private support for committed students.",
              features: [
                "Everything in Standard",
                "Advanced ICT Methodology",
                "Fractal Trading Model",
                "Advanced Liquidity Concepts",
                "Trading Setup Breakdown Education",
                "Private Discord Support",
                "Advanced Educational Resources",
                "Structured Skill Development",
              ],
              button: {
                text: "Start Elite — $400/qtr",
                href: WHOP_CHECKOUT_URL,
              },
            },
            {
              title: "Premium",
              price: "$1,000",
              period: "/quarter",
              billingCycle: "quarterly",
              billingNote: "Total charge: $1,000 billed every 3 months",
              monthlyEquivalent: "Approximately $333/month equivalent",
              description: "The flagship institutional ecosystem with the complete video library, session breakdowns, and priority Discord access.",
              badge: "Flagship Access",
              highlighted: true,
              features: [
                "Everything in Standard and Elite",
                "Advanced Trading Education Library",
                "Trading Session Timing Breakdowns",
                "Recorded Video Lessons",
                "Downloadable Educational Resources",
                "Priority Premium Discord Access",
                "Advanced Strategy Breakdown Education",
                "Comprehensive Trading Development Roadmap",
              ],
              button: {
                text: "Join Premium — $1,000/qtr",
                href: WHOP_CHECKOUT_URL,
              },
            },
          ]}
          discord={{
            label: "Private Discord",
            description: "Unlock your tier-specific KAIROS Discord channels directly through your Whop membership portal — no manual API keys required.",
            buttonText: "Join KAIROS Community",
            href: WHOP_CHECKOUT_URL,
          }}
        />
      </div>

      <div id="comparison" data-webild-section="ComparisonTable" data-webild-section-id="ComparisonTable-1" data-section="comparison">
        <ComparisonTable checkoutHref={WHOP_CHECKOUT_URL} />
      </div>

      <div id="chart-setup" data-webild-section="ChartSetupSession" data-webild-section-id="ChartSetupSession-1" data-section="chart-setup">
        <ChartSetupSession />
      </div>

      <div id="library" data-webild-section="EducationalLibrary" data-webild-section-id="EducationalLibrary-1" data-section="library">
        <EducationalLibrary />
      </div>

      <div id="community" data-webild-section="CommunitySection" data-webild-section-id="CommunitySection-1" data-section="community">
        <CommunitySection joinHref={WHOP_CHECKOUT_URL} />
      </div>

      <div id="testimonial" data-webild-section="TestimonialPaperCarousel" data-webild-section-id="TestimonialPaperCarousel-1" data-section="testimonial">
        <TestimonialPaperCarousel
          tag="Member Feedback"
          title="Student Perspectives"
          items={[
            {
              quote: "The fractal model changed everything for me.",
              name: "Alex M.",
              role: "Full-time Trader",
              imageSrc: "https://img.b2bpic.net/free-photo/portrait-brutal-bearded-macho-male-dressed-suit-dark-grey-background_613910-1524.jpg",
              imageAlt: "Portrait of Alex M., trading education student",
            },
            {
              quote: "Clear, concise, and incredibly actionable.",
              name: "Sarah P.",
              role: "Beginner Trader",
              imageSrc: "https://img.b2bpic.net/free-photo/portrait-businesswoman-with-laptop-sitting-front-window_23-2147880579.jpg",
              imageAlt: "Portrait of Sarah P., trading education student",
            },
            {
              quote: "Best EMA strategy I've ever encountered.",
              name: "David W.",
              role: "Swing Trader",
              imageSrc: "https://img.b2bpic.net/free-photo/handsome-young-man-sitting-desk-working-with-laptop_1163-2364.jpg",
              imageAlt: "Portrait of David W., trading education student",
            },
            {
              quote: "Elite education, well worth the membership cost.",
              name: "Mike R.",
              role: "Forex Pro",
              imageSrc: "https://img.b2bpic.net/free-photo/smiling-successful-middle-aged-business-leader_1262-5690.jpg",
              imageAlt: "Portrait of Mike R., trading education student",
            },
          ]}
        />
      </div>

      <div id="faq" data-webild-section="FaqPaperAccordion" data-webild-section-id="FaqPaperAccordion-1" data-section="faq">
        <FaqPaperAccordion
          title="Frequently Asked Questions"
          items={[
            {
              title: "What is the difference between Standard, Elite, and Premium?",
              description: "Standard ($80/month) establishes core fundamentals including market structure, liquidity basics, price action, risk management, and community Discord access. Elite ($400/quarter) includes everything in Standard plus Advanced ICT Methodology, the Fractal Trading Model, setup breakdowns, and private Discord support. Premium ($1,000/quarter) is the flagship tier adding the full education library, session timing breakdowns, recorded video lessons, downloadable resources, advanced strategy breakdowns, and priority Discord access.",
            },
            {
              title: "How do monthly and quarterly billing charges work?",
              description: "Standard is billed monthly at $80 per charge. Elite is billed quarterly at a total charge of $400 every three months (approximately $133/month equivalent). Premium is billed quarterly at a total charge of $1,000 every three months (approximately $333/month equivalent). All billing renewals are clearly displayed at checkout inside Whop.",
            },
            {
              title: "Can I cancel my membership anytime?",
              description: "Yes. You can manage or cancel your subscription directly through your Whop account portal before your next billing date. Your access continues through the end of the current paid period.",
            },
            {
              title: "Can I upgrade my membership tier later?",
              description: "Yes. You can upgrade from Standard to Elite or Premium directly through your Whop portal at any time so your curriculum library and Discord roles update automatically with your new tier.",
            },
            {
              title: "How do individual email-based account access and onboarding work?",
              description: "When you enroll through Whop or register your email in the access form below, your membership is tied to your individual email address. You sign in using that account to view your tier's academy resources, announcements, and onboarding instructions.",
            },
            {
              title: "How do I get access to the Discord community?",
              description: "After completing checkout on Whop, connect your Discord account right inside your Whop dashboard. No API keys are needed — your Standard, Elite, or Premium Discord role is automatically granted based on your active membership tier.",
            },
            {
              title: "Are trading profits guaranteed?",
              description: "No. Trading financial markets involves substantial risk of loss, and profits are never guaranteed. KAIROS provides structured educational material, analytical frameworks, and community study resources — not personalized financial advice or guaranteed outcomes.",
            },
            {
              title: "Is this suitable for beginners as well as experienced traders?",
              description: "Yes. The five-stage learning pathway begins at Foundation with terminology, chart mechanics, and risk management before progressing through Market Understanding, Advanced Methodology, Strategy Development, and Continued Education.",
            },
          ]}
        />
      </div>

      <div id="contact" data-webild-section="ContactInlineField" data-webild-section-id="ContactInlineField-1" data-section="contact">
        <ContactInlineField
          tag="Individual Member Access"
          title="Prepare Your Email Access"
          description="Enter your name and individual email address to request onboarding details, curriculum updates, and enrollment guidance for KAIROS Trading Academy."
          namePlaceholder="Full name"
          emailPlaceholder="Individual email address"
          buttonText="Request Access"
          successText="Received. Check your email soon for KAIROS onboarding details."
          errorText="Please enter a valid individual email address to proceed."
          sendingText="Sending..."
          sendErrorText="Failed to send. Please try again."
        />
      </div>

      <div id="trust" data-webild-section="RiskDisclosure" data-webild-section-id="RiskDisclosure-1" data-section="trust">
        <RiskDisclosure />
      </div>
    </>
  );
}
