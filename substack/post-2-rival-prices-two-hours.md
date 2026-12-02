# Two hours a week on a rival's prices: what to record and what to ignore

*The number on a rival's page is rarely a price you can compare with yours. Most of the work is finding out why.*

A small company has no one assigned to watch rival prices and two hours a week to spend on it. The constraint is that a price on a page is not yet a price you can compare with your own. My call is to spend the two hours on four things, in this order: the wording around the price, the product configuration, any discount and its conditions, and when the page last changed. Count wins and losses after that, never before.

This is the second piece in a series on pricing decisions. The tool at the end, a rival price log, applies the same rules.

## What I got wrong first

I have built this twice. The first version was a scraper that captured rival prices across a large set of products every hour and produced a beat, meet or lose view: for each product, is our price below, level with, or above the rival's. Later the capture moved to a vendor feed, and I built a dashboard on top of that.

Wrong configuration came first. A rival's price was recorded for something that was not the same product: a hotel room outside our base category, a plan with different inclusions. The row showed a loss or a win, and neither was real.

Then there was too much weight on the count. Beat, meet and lose tells you where you stand on one number. The decision usually turns on margin, on how deep the discount goes, and on how the price is presented. A product where we trailed by two percent mattered less than one where we looked level while the rival won on terms.

Spreadsheets lost context. A number with no screenshot behind it is hard to defend a month later. Saved screenshots held up better than rows did.

## Where a rival's "price change" comes from

Most sudden drops were not price changes. In my experience the page was showing a different configuration: another room category, another cancellation term, another pack size. The first question is what changed on the page, and only then what the price did.

The second source is a condition on the price. One pattern I saw more than once on metasearch channels, which are sites that compare prices across sellers, was a rate shown below everyone else's that applied only to buyers paying with a particular card. By checkout most buyers could not get it. We usually heard about it from a supplier or from the channel itself, and the gap between the rate appearing and our noticing was typically weeks, sometimes longer. I cannot put a cost on that gap.

Regulators have narrowed one version of this. In the United States the Federal Trade Commission's rule on fees for live-event tickets and short-term lodging has applied since 12 May 2025, and requires the total price, including mandatory fees, to be shown up front. The first major case under it, against StubHub, settled for $10 million in April 2026. The UK banned drip pricing, the practice of revealing mandatory fees late, from 6 April 2025. These rules cover fees shown late. A rate that works for only one card is a different problem, and a log should still capture it.

## Some prices differ by who is looking

A page can show different prices or a different order to different people. A 2012 Wall Street Journal report said Orbitz showed Mac users pricier hotel options. A 2014 study by Aniko Hannak and colleagues found some form of personalisation on nine of the 16 e-commerce sites it tested.

Rumour travels faster than evidence here. A claim that Uber charges more when a phone's battery is low has circulated since 2016. Uber says it does not use battery level in pricing, its economist Keith Chen said in 2016 that it does not use it to push a higher surge price, and I found no test that others could repeat. Keep a claim like that out of your log until you can reproduce it from two devices.

## The two hours

**First 30 minutes: the wording.** Read what the page says beside the price: "from", "was", "best price", and the conditions. This tells you what the rival wants the buyer to believe before the buyer reads the number.

**Next 30: the configuration.** Check that it is your product, and write down which attributes you matched on so the next person can check you.

**Next 30: discounts and their conditions.** Find out who can get this price: a card, a membership, an app, a code or a region. If the price needs one, record the price most buyers would pay as well as the headline.

**Last 30: the history.** The Internet Archive's Wayback Machine shows when a page changed. Its captures are partial, and pages that load prices with scripts can come out with missing content. Save your own screenshot on the day as well.

Alerts make sense when prices change often and someone has to respond fast, and a system can rematch automatically. A table suits the work of running numbers. A one-page decision memo suits people. For context, a saved screenshot beats a cell in a sheet.

Pattern matters more than any single capture. Mark Chussil, who builds business war games, writes that people, not calendars, control prices. A regular rhythm in a rival's prices usually means someone has tied them to something: a supplier's costs, a sales team's quarter-end target, your own last move. Record what happened around each change. Alex Rampell, writing on channel partners in the First Round Review, gave the rule from the supplier's side: a room that is $200 a night should be $200 on every partner's site, or the partners fight. One explanation for a rate that differs between channels is that someone has broken that rule.

If a rival's price has not moved in a year, drop it to a monthly check.

## Where AI helps and where it stops

A model can help build the capture, read pages and compare text. It does not know which configuration matches yours, and it does not know what a three percent gap costs you in margin. That sits with someone who knows the business, and it is the reason I put the checks ahead of the count.

## Where this breaks

- Check a site's terms of use before you automate capture. By hand, two hours a week is fine.
- A price can be personalised or regional. Look again from another device or place if it matters.
- Beat, meet and lose is one number at one moment. It says nothing about margin or volume.
- The log is only as accurate as your reading of the page.

## The tool

The rival price log records each observation with its configuration, any condition on the price, the price most buyers would pay, and whether you saved evidence. It marks a row Not comparable until the configuration and fees line up, then counts beat, meet and lose only on the rows that pass. It runs in your browser and nothing leaves your device.

![Two rows from the rival price log. The first is comparable and marked Lose. The second has a card condition, so it is marked Not comparable until the price most buyers would pay is entered.](figures/post2-rival-log.png)

*Figure 1. Invented example rows from the rival price log.*

[Open the rival price log: TOOL LINK]

## One ask

If you have found a rival's price that most buyers could not get, I would like to know how long it took you to notice and how you found out. A line is enough, with no names.

## Sources

- Federal Trade Commission, [Rule on Unfair or Deceptive Fees](https://www.ftc.gov/system/files/ftc_gov/pdf/r207011_udf_rule_2024_final_0.pdf) (final rule, effective 12 May 2025); [BakerHostetler on the StubHub settlement](https://www.bakerlaw.com/insights/ftc-v-stubhub-10-million-settlement-signals-aggressive-enforcement-of-new-fees-rule/) (April 2026).
- UK drip pricing ban under the Digital Markets, Competition and Consumers Act 2024, in force 6 April 2025: [CMS summary](https://cms.law/en/gbr/legal-updates/the-dmcc-act-consumer-elements-come-into-force-from-6-april-2025).
- Hannak and others, [Measuring Price Discrimination and Steering on E-commerce Web Sites](https://khoury.northeastern.edu/home/ancsaaa/files/imc151.pdf), Internet Measurement Conference, 2014. The 2012 Wall Street Journal report on Orbitz is described there.
- Uber battery claim: [Engadget, 20 May 2016](https://www.engadget.com/2016-05-20-uber-surge-pricing-battery-life.html) and [BroBible on Uber's denial](https://brobible.com/culture/article/uber-phone-battery-surge-pricing).
- Mark Chussil, [Predictable Competitors](https://whatifyourstrategy.com/2009/08/31/376/).
- Alex Rampell, [From Zero to 10,000 Clients in Two Years Using Channel Partners](https://review.firstround.com/from-zero-to-10000-clients-in-two-years-using-channel-partners/), First Round Review, 2015.
- Internet Archive, [Save pages in the Wayback Machine](https://help.archive.org/help/save-pages-in-the-wayback-machine/); [Princeton, JavaScript archiving paper](https://www.cs.princeton.edu/~ravian/publications/jawa_osdi22.pdf).
