import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, Download, ExternalLink } from "lucide-react";

import { siteConfig } from "@/config/site";
import { buildMetadata } from "@/lib/seo";
import { mockMarketReports } from "@/data/mock-market-reports";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageHero } from "@/components/shared/page-hero";
import { Section } from "@/components/shared/section";
import { FadeIn } from "@/components/shared/fade-in";
import { CtaBanner } from "@/components/shared/cta-banner";

interface MarketReportPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return mockMarketReports.map((report) => ({ slug: report.slug }));
}

export async function generateMetadata({ params }: MarketReportPageProps) {
  const { slug } = await params;
  const report = mockMarketReports.find((r) => r.slug === slug);
  if (!report) {
    return buildMetadata({
      title: "Market report not found",
      path: `/market-reports/${slug}`,
      noIndex: true,
    });
  }
  return buildMetadata({
    title: report.title,
    description: report.summary,
    path: `/market-reports/${report.slug}`,
  });
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(iso));
}

export default async function MarketReportDetailPage({
  params,
}: MarketReportPageProps) {
  const { slug } = await params;
  const report = mockMarketReports.find((r) => r.slug === slug);
  if (!report) notFound();

  const related = mockMarketReports
    .filter((r) => r.slug !== report.slug)
    .slice(0, 3);

  return (
    <>
      <PageHero
        eyebrow={report.region}
        title={report.title}
        description={report.summary}
        primaryCta={siteConfig.cta.consultation}
        secondaryCta={siteConfig.cta.subscribe}
      >
        <p className="pt-2 text-sm text-muted-foreground">
          Published {formatDate(report.publishedAt)}
        </p>
      </PageHero>

      <Section
        eyebrow="Key metrics"
        title="Snapshot"
        description="Headline indicators for this reporting period."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {report.stats.map((stat, index) => (
            <FadeIn key={stat.label} delay={index * 0.05}>
              <Card className="h-full border-border/70 bg-gradient-to-b from-card to-slate-soft/50 dark:to-secondary/20">
                <CardContent className="space-y-2 p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    {stat.label}
                  </p>
                  <p className="font-display text-3xl font-semibold">{stat.value}</p>
                  {stat.change ? (
                    <Badge variant="secondary">{stat.change}</Badge>
                  ) : null}
                </CardContent>
              </Card>
            </FadeIn>
          ))}
        </div>
      </Section>

      {report.highlights && report.highlights.length > 0 ? (
        <Section
          eyebrow="Highlights"
          title={report.highlightsTitle ?? "Key takeaways"}
          description="Curated snapshots — not every sale, the ones that tell the story."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            {report.highlights.map((item) => (
              <Card
                key={item.title}
                className="border-border/70 bg-card/80 shadow-sm"
              >
                <CardContent className="space-y-2 p-5">
                  <p className="font-display text-base font-semibold tracking-tight text-foreground">
                    {item.title}
                  </p>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.detail}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </Section>
      ) : null}

      {report.attachments && report.attachments.length > 0 ? (
        <Section
          eyebrow="Flipbooks"
          title={report.attachmentsTitle ?? "Downloadable reports"}
          description="Open the Compass monthly flipbooks in your browser or download the PDFs."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            {report.attachments.map((file) => (
              <Card
                key={file.href}
                className="border-border/80 bg-gradient-to-br from-card via-card to-slate-soft/60 shadow-soft dark:to-secondary/30"
              >
                <CardContent className="flex h-full flex-col gap-4 p-6">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/12 text-accent">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <div className="space-y-2">
                    <p className="font-display text-lg font-semibold tracking-tight">
                      {file.label}
                    </p>
                    {file.description ? (
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {file.description}
                      </p>
                    ) : null}
                  </div>
                  <div className="mt-auto flex flex-wrap gap-3 pt-2">
                    <Button asChild variant="accent">
                      <a href={file.href} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-4 w-4" />
                        Open flipbook
                      </a>
                    </Button>
                    <Button asChild variant="outline">
                      <a href={file.href} download>
                        <Download className="h-4 w-4" />
                        Download PDF
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </Section>
      ) : null}

      {report.areas && report.areas.length > 0 ? (
        <Section
          eyebrow="By area"
          title="Listings & pendings"
          description="Active listings on the effective date vs. pendings in the prior 7 days."
        >
          <div className="overflow-x-auto rounded-2xl border border-border/70">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-secondary/60 text-xs uppercase tracking-[0.12em] text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Area</th>
                  <th className="px-4 py-3 font-semibold">Listings</th>
                  <th className="px-4 py-3 font-semibold">WoW</th>
                  <th className="px-4 py-3 font-semibold">Pendings</th>
                  <th className="px-4 py-3 font-semibold">WoW</th>
                  <th className="px-4 py-3 font-semibold">
                    {report.areasMedianLabel ?? "Median"}
                  </th>
                  <th className="px-4 py-3 font-semibold">MOI</th>
                </tr>
              </thead>
              <tbody>
                {report.areas.map((area) => {
                  const listingDelta =
                    area.priorListings != null
                      ? area.listings - area.priorListings
                      : null;
                  const pendingDelta =
                    area.priorPendings != null
                      ? area.pendings - area.priorPendings
                      : null;
                  const fmtDelta = (n: number | null) => {
                    if (n == null) return "—";
                    if (n === 0) return "flat";
                    return n > 0 ? `+${n}` : `${n}`;
                  };
                  return (
                    <tr
                      key={area.name}
                      className="border-t border-border/60 odd:bg-card even:bg-slate-soft/40 dark:even:bg-secondary/20"
                    >
                      <td className="px-4 py-3 font-medium">{area.name}</td>
                      <td className="px-4 py-3 tabular-nums">{area.listings}</td>
                      <td className="px-4 py-3 tabular-nums text-muted-foreground">
                        {fmtDelta(listingDelta)}
                      </td>
                      <td className="px-4 py-3 tabular-nums">{area.pendings}</td>
                      <td className="px-4 py-3 tabular-nums text-muted-foreground">
                        {fmtDelta(pendingDelta)}
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        {area.medianPrice ?? "—"}
                      </td>
                      <td className="px-4 py-3 tabular-nums">{area.moi ?? "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {report.areasNote ? (
            <p className="mt-3 text-xs text-muted-foreground">{report.areasNote}</p>
          ) : null}
        </Section>
      ) : null}

      <Section
        eyebrow="Analysis"
        title="What this means for buyers & sellers"
        description="Narrative context for the numbers above."
        className="bg-gradient-to-b from-slate-soft/80 to-background dark:from-card/30"
      >
        <div className="mx-auto max-w-3xl space-y-5 text-base leading-relaxed text-muted-foreground text-pretty">
          <p>{report.summary}</p>
          {report.slug === "scc-detached-homes-december-6-2026" ? (
            <>
              <p>
                Early December kept supply sliding: active detached listings fell
                to 522 (−73 from Nov. 29’s 595), while pendings cooled to 43 (−53
                WoW). Thinner inventory with a holiday pending pullback is typical
                — well-priced homes can still move, but countywide contract volume
                eased after Thanksgiving week’s spike.
              </p>
              <p>
                Listing cuts were led by Willow Glen (−23 to 53), Cambrian (−11 to
                43), Central San Jose (−7 to 60), Los Altos (−7 to 15), and
                Cupertino (−6 to 36). Saratoga was the rare listing add (+2 to 44).
                On the demand side, Cambrian pendings rebounded 1 → 8, Santa Clara
                jumped 1 → 6, and Willow Glen edged 6 → 7. Central San Jose stayed
                busy at 8 pendings. Mountain View and Palo Alto both printed zero
                pendings this week; Los Altos’ extreme Nov. 29 pending reading (51)
                normalized back to 2.
              </p>
              <p>
                On the Nov. 1 snapshot, months of inventory stayed tightest in Los
                Altos (0.5), Palo Alto (0.6), and Mountain View (0.7). Higher MOI
                pockets like Central San Jose (3.0) and Saratoga (2.1) still leave
                more room to negotiate when pricing matches current comps.
              </p>
              <p>
                For sellers: actives are down another 73 — presentation and
                realistic launch pricing matter more as year-end traffic softens.
                For buyers: watch pending heat in Cambrian, Central San Jose,
                Willow Glen, and Santa Clara; Mountain View and Palo Alto look more
                negotiable after this week’s zero-pending print.
              </p>
            </>
          ) : report.slug === "compass-silicon-valley-overbids-november-2026" ? (
            <>
              <p>
                As we wind down toward the year-end holiday season, Silicon
                Valley’s housing market continues to maintain a strong pace of
                activity. In November, at least 22 homes closed for $200,000 or
                more above asking — including 14 that sold for $400,000 or more
                over list. Multiple offers remain the norm when properties are
                priced accordingly. Atherton alone had at least three homes sell
                for $1 million to $2.6 million above asking last month.
              </p>
              <p>
                Sunnyvale led the bidding-war volume: 14 offers on N Frances
                (+$602K), 12 on Summit Court (+$602K), and 9-offer contests on
                Iris (+$511K) and Lachine (+$691K). Other Sunnyvale closes cleared
                well above ask on Susan, Polk, Hanover, Bluebonnet, Sumac, and
                more. Cupertino / West San Jose stayed hot — Clay Street drew 9
                offers and closed nearly $900K over list; Meadowview (8), Shelly
                (6), and Wunderlich (5) also posted large overasks. Saratoga
                added Stewart (+$212K) and Mallory (+$515K).
              </p>
              <p>
                Looking ahead, markets will watch the much-discussed December Fed
                rate decision and how any move reshapes payment math for Silicon
                Valley buyers. Rates matter — but November’s tape still said the
                right house, launched at a price that invites competition, can
                draw a pile of offers into year-end.
              </p>
              <p>
                For buyers: if you’re writing into Sunnyvale, Cupertino, or
                Atherton-style competition, get lender letters tight and decide
                escalation / appraisal-gap comfort before you offer. For sellers:
                launch pricing that invites traffic still outperforms testing the
                high — first-two-week presentation decides whether you get one
                offer or fourteen.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button asChild variant="accent">
                  <Link href="/contact">Talk with Jason</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href={siteConfig.cta.valuation.href}>
                    Request a Personalized Home Valuation
                  </Link>
                </Button>
              </div>
            </>
          ) : report.slug === "scc-detached-homes-november-29-2026" ? (
            <>
              <p>
                Thanksgiving week kept inventory sliding: active detached
                listings fell to 595 (−55 from Nov. 22’s 650), while pendings
                jumped to 96 (+22). Thinner supply with a pending rebound is the
                classic late-November pattern — well-priced homes can still move
                even as showings slow for the holiday.
              </p>
              <p>
                Listing cuts were broad: Willow Glen (−12 to 76), Central San Jose
                (−10 to 67), Los Gatos / Monte Sereno (−8 to 40), and Sunnyvale
                (−7 to 46) led the inventory drop. On the demand side, Central San
                Jose pendings rose 5 → 9, Los Gatos / Monte Sereno 3 → 5, and Los
                Altos Hills finally posted a pending (0 → 1) after weeks at zero.
                Cambrian cooled hard (pendings 12 → 1), Mountain View eased 6 → 2,
                and Willow Glen’s prior-week surge pulled back 10 → 6. Los Altos
                reported 51 pendings versus 4 last week — an extreme reading that
                dominates the county pending total; treat that pocket carefully
                against the source feed if you’re underwriting a specific street.
              </p>
              <p>
                On the Nov. 1 snapshot, months of inventory stayed tightest in
                Los Altos (0.5), Palo Alto (0.6), and Mountain View (0.7). Higher
                MOI pockets like Central San Jose (3.0) and Saratoga (2.1) still
                leave more room to negotiate when pricing matches current comps.
              </p>
              <p>
                For sellers: actives are down another 55 — presentation and
                realistic launch pricing matter more as year-end traffic softens.
                For buyers: watch Central San Jose and Los Gatos / Monte Sereno for
                renewed pending heat, and use the thinner inventory window to
                compare price-reduced listings before spring competition returns.
              </p>
            </>
          ) : report.slug === "scc-detached-homes-november-22-2026" ? (
            <>
              <p>
                Holiday inventory kept thinning hard: active detached listings
                dropped to 650 (−45 WoW from 695), and pendings eased slightly to
                74 (−5). That’s three straight weeks of fewer actives — supply is
                still working in sellers’ favor where homes are priced to the
                market.
              </p>
              <p>
                Demand concentrated in a few pockets. Cambrian cut the most
                listings (−14 to 57) while pendings jumped 7 → 12. Willow Glen
                flipped from soft to hot (pendings 2 → 10). Mountain View
                pendings rose 2 → 6, and Almaden doubled to 4. Meanwhile Palo
                Alto’s prior-week surge reversed (11 → 2), and Central San Jose
                and Los Gatos / Monte Sereno each cooled by 4 pendings. Santa
                Clara was the rare listing add (+2); Los Altos Hills remains at
                zero pendings.
              </p>
              <p>
                On the Nov. 1 snapshot, months of inventory stayed tightest in
                Los Altos (0.5), Palo Alto (0.6), and Mountain View (0.7). Higher
                MOI pockets like Central San Jose (3.0) and Saratoga (2.1) still
                leave more room to negotiate when pricing matches current comps.
              </p>
              <p>
                For sellers: with actives down another 45, market-ready homes can
                still draw traffic — don’t over-test price into Thanksgiving week.
                For buyers: watch pending heat in Cambrian, Willow Glen, and
                Mountain View; Palo Alto and Central San Jose look more negotiable
                after this week’s pending pullback.
              </p>
            </>
          ) : report.slug === "scc-detached-homes-november-15-2026" ? (
            <>
              <p>
                Mid-November mixed the tape: active detached listings fell again
                to 695 (−13 WoW), but pendings bounced to 79 (+8). Thinner
                inventory with a pending rebound usually means well-priced homes
                can still move — even as holiday traffic softens.
              </p>
              <p>
                Demand heated most in Palo Alto (pendings 4 → 11 as listings
                dropped 8), Central San Jose (pendings 2 → 9), Campbell (+4
                pendings), and Los Gatos / Monte Sereno (pendings 2 → 7 while
                listings fell 7). Willow Glen added the most supply (+8 listings
                to 93) but pendings there cooled to 2. Sunnyvale pendings eased
                from 12 to 7; Los Altos Hills remains at zero pendings.
              </p>
              <p>
                On the Nov. 1 snapshot, months of inventory stayed tightest in
                Los Altos (0.5), Palo Alto (0.6), and Mountain View (0.7). Higher
                MOI pockets like Central San Jose (3.0) and Saratoga (2.1) still
                leave more room to negotiate when pricing matches current comps.
              </p>
              <p>
                For sellers: presentation and realistic launch pricing matter
                more as new listings slow into the holidays. For buyers: watch
                pending spikes in Palo Alto, Campbell, and Central San Jose —
                those are the streets where competition can reappear quickly.
              </p>
            </>
          ) : report.slug === "compass-norcal-scc-san-jose-november-2026" ? (
            <>
              <p>
                Northern California isn’t one market right now — it’s a split
                screen. October’s single-family inventory rose in half the
                counties and fell in the other half, and buyer/seller leverage
                moved with that supply. San Francisco, Marin, and San Mateo are
                the clearest “tighter supply + higher medians” stories; Alameda
                and Contra Costa prove that thinner inventory alone doesn’t
                automatically push prices up.
              </p>
              <p>
                Condos tell a similar mixed story: San Francisco and Alameda
                posted strong median gains with healthier competition or
                closings, while most counties saw condo closings soft year over
                year. Locally, Santa Clara’s condo median edged down as listings
                grew — a reminder to price and negotiate at the neighborhood
                level, not the regional headline.
              </p>
              <p>
                Looking into the holidays: new single-family listings cooled
                from September across all 14 counties. That usually means less
                fresh competition for buyers who stay active — and more pressure
                on sellers in softer pockets to use price cuts thoughtfully.
                Download the Compass flipbooks above for Santa Clara County and
                San Jose district/neighborhood detail, then let’s map it to your
                street and timeline.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button asChild variant="accent">
                  <Link href="/contact">Talk through your neighborhood</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href={siteConfig.cta.valuation.href}>
                    Request a Personalized Home Valuation
                  </Link>
                </Button>
              </div>
            </>
          ) : report.slug === "scc-detached-homes-november-8-2026" ? (
            <>
              <p>
                Inventory kept tightening into mid-November: active detached
                listings fell another 21 week over week to 708, and pendings
                cooled slightly to 71 (−6). That’s two straight weeks of thinner
                actives — which can keep well-presented homes competitive even as
                the holiday calendar approaches.
              </p>
              <p>
                The biggest listing declines were in Santa Clara (−8), Los Altos
                (−6), Campbell (−5), and Sunnyvale (−5). Los Gatos / Monte Sereno
                was the clear supply add (+7 listings) while pendings there
                dropped to 2. Central San Jose and Willow Glen held listing
                counts flat; Los Altos Hills still recorded zero pendings.
              </p>
              <p>
                On the Nov. 1 snapshot, months of inventory stayed tightest in
                Los Altos (0.5), Palo Alto (0.6), and Mountain View (0.7). Higher
                MOI pockets like Central San Jose (3.0) and Saratoga (2.1) still
                tend to leave more room to negotiate when pricing matches current
                comps. Sunnyvale again led demand with 12 pendings.
              </p>
              <p>
                For sellers: November inventory is working in your favor if the
                home is market-ready — don’t over-test price. For buyers: watch
                pending velocity in Sunnyvale, Willow Glen, and Cupertino versus
                softer pending pockets like Central San Jose and LG/MS this week.
              </p>
            </>
          ) : report.slug === "silicon-valley-overbids-october-2026" ? (
            <>
              <p>
                Rates above 7% were supposed to cool things down. In the South Bay
                and on the Peninsula, October still delivered multi-offer piles and
                six-figure overasks — especially in Sunnyvale, Cupertino, Saratoga,
                and Atherton. That isn’t “the whole market is on fire.” It’s a
                reminder that the right house, priced to draw traffic, can still
                start a bidding war while nearby inventory sits.
              </p>
              <p>
                Sunnyvale led the volume story: 21 offers on Plymouth, 13 on
                Endicott, 10 on Henderson, and standouts like Bryan Avenue nearly
                $1M over ask. Cupertino mirrored that intensity — Tonita (14
                offers), Brent and Lonna (10 each), Bellevue +$762K. Saratoga
                posted half-million-plus overbids on Beauchamps, Devon, and
                Braemar. Atherton and San Francisco showed the luxury / tech-wealth
                side: four Atherton closes roughly $1.3M–$3M over list, and Cherry
                Street in SF at +$10M — the largest dollar overbid in SF
                residential history.
              </p>
              <p>
                What I tell buyers: if you’re waiting for rates alone to create
                easy deals in A+ school / commute pockets, October said otherwise.
                Win with prep — lender letters tight, inspection strategy clear,
                escalation and appraisal-gap math done before you write. What I
                tell sellers: launch pricing that invites competition still
                outperforms “testing the high.” Presentation and timing in the
                first two weeks decide whether you get one offer or twenty-one.
              </p>
              <p>
                AI wealth and a possible Anthropic IPO wave are the longer
                backdrop — but your next move is local and personal. Thinking about
                buying into a multi-offer street, or pricing a Sunnyvale /
                Cupertino / Saratoga listing this season? Let’s talk through the
                comps and a plan that fits your timeline.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button asChild variant="accent">
                  <Link href="/contact">Talk with Jason</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href={siteConfig.cta.valuation.href}>
                    Request a Personalized Home Valuation
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/buy">See buyer resources</Link>
                </Button>
              </div>
            </>
          ) : report.slug === "scc-detached-homes-november-1-2026" ? (
            <>
              <p>
                Inventory tightened into November: active listings fell 36 week over
                week to 729, while pendings ticked up slightly to 77. That mix — fewer
                actives with a modest pending rebound — can keep well-priced homes
                competitive even as the fall market typically cools.
              </p>
              <p>
                The biggest listing declines were in Central San Jose (−9), Cambrian
                (−8), Cupertino (−8), and Campbell (−7). Los Altos Hills added a few
                listings but recorded zero pendings this week. Sunnyvale stood out on
                the demand side with pendings up to 11 (+3).
              </p>
              <p>
                On the Oct. 1 snapshot, months of inventory remained tightest in
                Sunnyvale (0.7), Mountain View (0.8), and Los Altos (0.9). Higher-MOI
                pockets like Cambrian, Central San Jose, and Saratoga still tend to
                leave more room for negotiation when pricing matches current comps.
              </p>
              <p>
                For sellers: lean into presentation and realistic launch pricing —
                thinner November inventory can help, but only if the home is market-
                ready. For buyers: use the city-level pending table to spot where
                competition is heating up again (Sunnyvale, Cupertino, Cambrian) versus
                where choice is still wider.
              </p>
            </>
          ) : report.slug === "scc-detached-homes-october-25-2026" ? (
            <>
              <p>
                Inventory held steady at the county composite level, but the story is
                still local. Willow Glen (+7 listings), Cupertino (+4), Los Altos (+5),
                and Sunnyvale (+3) added supply, while Los Gatos / Monte Sereno (−8),
                Los Altos Hills (−4), and Central San Jose (−3) tightened a bit.
              </p>
              <p>
                Pending activity cooled meaningfully (−17 week over week). Cambrian,
                Cupertino, Palo Alto, and Santa Clara saw the sharpest pending pullbacks
                — a signal that buyers are more selective even where listings remain
                available.
              </p>
              <p>
                On the Oct. 1 snapshot, months of inventory stayed tightest in
                Sunnyvale (0.7), Mountain View (0.8), and Los Altos (0.9). Higher-MOI
                pockets like Cambrian, Central San Jose, and Saratoga (around 2.3–2.4)
                tend to leave more room for negotiation when homes are priced to
                current comps.
              </p>
              <p>
                For sellers: launch pricing and presentation still matter most in the
                first two weeks. For buyers: watch pending velocity in your target
                neighborhood — flat listings with softer pendings can open inspection
                and credit conversations that weren’t available in hotter weeks.
              </p>
            </>
          ) : report.slug === "two-housing-markets-october-20-2026" ? (
            <>
              <p>
                Luxury demand and rate-sensitive households are moving on different
                timelines. Headline sales can coexist with tough affordability for
                first-time and middle-income buyers — especially across San Jose and
                the greater Silicon Valley.
              </p>
              <p>
                Life events still drive most moves. Realistic pricing for sellers and
                neighborhood-level strategy for buyers matter more than waiting for a
                perfect rate print.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button asChild variant="accent">
                  <Link href="/blog/82-million-home-sale-two-housing-markets-october-2026">
                    Read the full Market Insights article
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href={siteConfig.cta.valuation.href}>
                    Request a Personalized Home Valuation
                  </Link>
                </Button>
              </div>
            </>
          ) : report.slug === "scc-detached-homes-october-4-2026" ? (
            <>
              <p>
                Compared with Sept. 27, Santa Clara County detached inventory cooled
                slightly while sales activity improved. That mix can keep select
                pockets competitive even as overall listings remain higher than the
                ultra-tight years earlier in the cycle.
              </p>
              <p>
                City-level listings and pendings on Oct. 4 show meaningful differences:
                Palo Alto and Santa Clara had relatively strong pending activity,
                Central San Jose carried the largest listing count with lighter
                pendings, and thinner Peninsula/foothill inventory (Los Altos, Los
                Altos Hills, Mountain View) can still move quickly when priced to
                market.
              </p>
              <p>
                For buyers, focus on condition and price relative to nearby pendings.
                For sellers, launch pricing and presentation remain the highest-leverage
                decisions in the first two weeks on market.
              </p>
            </>
          ) : (
            <>
              <p>
                For buyers, focus on neighborhoods where inventory and days on market
                create room to negotiate — while still competing hard in school-driven
                pockets. For sellers, launch pricing and presentation remain the
                highest-leverage decisions in the first two weeks on market.
              </p>
            </>
          )}
          <Button asChild variant="outline">
            <Link href="/market-reports">
              <ArrowLeft className="h-4 w-4" />
              All market reports
            </Link>
          </Button>
        </div>
      </Section>

      {related.length ? (
        <Section eyebrow="More reports" title="Continue reading">
          <div className="grid gap-4 sm:grid-cols-3">
            {related.map((item) => (
              <Card key={item.id} className="border-border/70">
                <CardContent className="space-y-3 p-5">
                  <Badge variant="outline">{item.region}</Badge>
                  <h3 className="font-display text-lg font-semibold leading-snug">
                    <Link
                      href={`/market-reports/${item.slug}`}
                      className="hover:text-accent"
                    >
                      {item.title}
                    </Link>
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {item.summary}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </Section>
      ) : null}

      <CtaBanner
        title="Request a Personalized Home Valuation"
        description="I'll share comps, neighborhood context, and a clear next-step plan for your address."
        primaryLabel="Request a Personalized Home Valuation"
        primaryHref={siteConfig.cta.valuation.href}
        secondaryLabel="Let's Connect"
        secondaryHref={siteConfig.cta.consultation.href}
      />
    </>
  );
}
