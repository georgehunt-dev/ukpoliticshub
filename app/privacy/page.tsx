import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import { pageMeta } from "@/lib/seo";
import { ASK_LOG_ON } from "@/lib/ask-log";

export const metadata: Metadata = pageMeta({
  title: "Privacy and cookies",
  description:
    "What ukpoliticshub stores, what it does not, and how analytics cookies are handled, written to be read rather than clicked past.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        size="compact"
        eyebrow="Data"
        title="Privacy and cookies"
        standfirst="Short, because there is not much to tell. This site collects very little and sells nothing."
      />

      <div className="shell py-14 sm:py-16">
      <div className="max-w-3xl space-y-12">
        <section>
          <h2 className="border-t border-rule-strong pt-6 font-display text-[1.85rem] leading-tight tracking-[-0.01em] sm:text-[2.1rem]">What we always collect</h2>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-soft">
            Visit counts, which pages are read, roughly where in the world readers are, and which
            site referred them. This runs through Vercel Analytics, which is{" "}
            <strong className="font-semibold text-ink">cookieless</strong>: it stores nothing on your
            device and does not build a profile of you or follow you to other sites. It cannot
            identify you, and there is nothing to opt out of because nothing is kept about you
            individually.
          </p>
        </section>

        <section>
          <h2 className="border-t border-rule-strong pt-6 font-display text-[1.85rem] leading-tight tracking-[-0.01em] sm:text-[2.1rem]">What we collect only if you agree</h2>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-soft">
            Google Analytics, which gives us a more detailed picture of how people move through the
            site. It <strong className="font-semibold text-ink">does</strong> set a cookie, which is
            why we ask first. If you decline, the Google script is never loaded and no Google cookie
            is ever written. It is not loaded and then switched off, it is simply not fetched.
          </p>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-soft">
            Your choice is remembered in your browser&rsquo;s local storage under{" "}
            <code className="bg-[color:var(--paper-sunk)] px-1 py-0.5 text-[0.85rem]">
              ukph-consent
            </code>
            . Clearing your browser data resets it and we will ask again.
          </p>
        </section>

        <section>
          <h2 className="border-t border-rule-strong pt-6 font-display text-[1.85rem] leading-tight tracking-[-0.01em] sm:text-[2.1rem]">What we do not do</h2>
          <ul className="mt-4 space-y-2.5 text-[1.05rem] leading-relaxed text-ink-soft">
            {[
              "No advertising, and no advertising trackers.",
              "No selling or sharing of data with third parties.",
              "No accounts, so no passwords and no personal details to lose.",
              "No advertising profile built from what you read.",
            ].map((item) => (
              <li key={item} className="flex gap-2.5">
                <span aria-hidden="true" className="mt-[0.6rem] h-1.5 w-1.5 shrink-0 rounded-full bg-oxblood" />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section id="finding-your-seat" className="scroll-mt-28">
          <h2 className="border-t border-rule-strong pt-6 font-display text-[1.85rem] leading-tight tracking-[-0.01em] sm:text-[2.1rem]">Finding your constituency</h2>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-soft">
            When you look up a postcode, your browser sends it straight to{" "}
            <a href="https://postcodes.io" target="_blank" rel="noopener noreferrer" className="link-underline font-medium">
              postcodes.io
            </a>
            , a free public service, which says which constituency it is in. The postcode is not
            sent to this site.
          </p>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-soft">
            If you tap <strong className="font-semibold text-ink">Use my location</strong>, your
            browser asks your permission first. If you agree, it sends your position to
            postcodes.io to find the nearest postcode. Your position is not sent to this site
            either. In both cases only the constituency&rsquo;s name comes back to us, to open its
            page. Town and constituency names you type are searched on this site&rsquo;s server.
          </p>
        </section>

        <section id="search" className="scroll-mt-28">
          <h2 className="border-t border-rule-strong pt-6 font-display text-[1.85rem] leading-tight tracking-[-0.01em] sm:text-[2.1rem]">Asking a question</h2>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-soft">
            A question you ask in the Ask box or the chat is sent to this site&rsquo;s server, which looks for
            the answer in our own published pages. The question and the passage it found are sent
            to Anthropic, the company that makes the Claude AI model, which rewords the passage into
            a direct reply and, where our pages only touch on a subject, says whether the question
            is really about the rules as they stand. If it is, our server searches GOV.UK for a few
            words drawn from the question: GOV.UK sees those words and our server, never you or
            your browser. Nothing else about you goes with any of them
            {ASK_LOG_ON ? "." : ", and we do not keep your questions."} Anthropic does not use what
            it is sent this way to train its models.
          </p>
          {ASK_LOG_ON ? (
            <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-soft">
              <strong className="font-semibold text-ink">We keep the questions themselves</strong>,
              so we can see what Ask is used for and what it cannot answer yet. Nothing that
              identifies you goes with them: no IP address, no cookie, no link to you or your
              account, and the time only to the hour. Any postcode, email address or phone number
              in a question is taken out before it is saved. They are held by Supabase, our
              database provider, on servers in London, readable only by us, and deleted after 90
              days.
            </p>
          ) : null}
          <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-soft">
            A postcode typed into a question is looked up in your browser first, as above, and
            only the constituency&rsquo;s name is sent on. When you ask from the front page, the
            question is handed to the chat inside your browser, not in the page&rsquo;s address. The
            conversation is not kept in your browser: close or reload the page and it is gone. There is no need to
            type anything about yourself: Ask answers questions about politics, not about you.
          </p>
        </section>

        <section id="your-profile" className="scroll-mt-28">
          <h2 className="border-t border-rule-strong pt-6 font-display text-[1.85rem] leading-tight tracking-[-0.01em] sm:text-[2.1rem]">Your profile</h2>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-soft">
            If you answer the profile questions (who you would vote for, what matters to you and
            where you vote), the answers are kept in your browser&rsquo;s own storage on your device.
            To show your MP, your browser asks this site for your constituency&rsquo;s figures by
            its name; nothing else about you goes with that request.
          </p>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-soft">
            <strong className="font-semibold text-ink">If you create an account</strong>, we keep
            your email address, your password (scrambled, so not even we can read it), what
            matters to you and your constituency, so they are there on any device. They are held by
            Supabase, our database provider, on servers in London, and only you can read them:
            the database will not show one reader&rsquo;s answers to anyone else.
          </p>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-soft">
            <strong className="font-semibold text-ink">You can add your name and a photo</strong> to
            your account. Both are optional and only you see them: on your profile, and in the
            small circle at the top of each page when you are signed in. Your photo is shrunk to a
            small square on your own device before it is sent, which also strips anything else kept
            in the picture file, such as where it was taken. Both are held by Supabase in London
            with the rest of your account, and a copy of the photo is kept in your browser so it
            shows straight away. Remove the photo from your profile any time; closing your account
            deletes both.
          </p>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-soft">
            Who you would vote for is a political opinion, which the law treats with particular
            care. <strong className="font-semibold text-ink">It goes to your account only if you tick
            the box that says so</strong>, and we record when you did. Leave it unticked and it
            stays on your device, as before. It is used only to show you your own profile: never
            sold, never shared, never used to target you.
          </p>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-soft">
            Delete your answers any time from{" "}
            <Link href="/you" className="link-underline font-medium">
              your profile
            </Link>
            , or by clearing this site&rsquo;s data in your browser. On the same page you can
            download everything your account holds, and Close my account deletes the account and
            everything in it straight away.
          </p>
        </section>

        <section id="email" className="scroll-mt-28">
          <h2 className="border-t border-rule-strong pt-6 font-display text-[1.85rem] leading-tight tracking-[-0.01em] sm:text-[2.1rem]">Email</h2>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-soft">
            If you make an account, your email address is used to sign you in, and for one welcome
            email when you join: your MP and how your seat voted, and where to read up on the issues
            you picked. Who you would vote for is never put in any email we send. Your address is{" "}
            <strong className="font-semibold text-ink">never sold, never shared</strong>, never used
            to build an advertising profile.
          </p>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-soft">
            The weekly email goes out on Sunday mornings: the top three stories, the polls, your
            seat and the elections coming up. It is off until you switch it on, when you make your
            account or in the Settings tab of your profile. Every one has a link that stops it in
            two taps, with no need to sign in. Your account keeps your choice, when you made it and
            the date of the last one we sent you. It uses only your seat. The few accounts made
            before it began, on 14 December 2026, were added to the list by us, and can stop it the
            same way.
          </p>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-soft">
            Two more are coming, each off until you switch it on: a reminder before a vote where you
            live, and a note when your MP changes. The Settings tab can send you a sample of all
            three when you press it, at most once an hour; we note the time, and nothing else.
            Beyond those, we write only if you ask, for example to reset your password.
          </p>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-soft">
            Every email is sent by Resend, our email provider, from its servers in Ireland. It is
            given your address and the email itself, and nothing else about you.
          </p>
        </section>

        <section>
          <h2 className="border-t border-rule-strong pt-6 font-display text-[1.85rem] leading-tight tracking-[-0.01em] sm:text-[2.1rem]">Links to other sites</h2>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-soft">
            The news section links out to publishers&rsquo; own websites. Once you follow one of
            those links you are on their site, under their privacy policy, not ours. We do not host
            or alter their articles.
          </p>
        </section>

        <section>
          <h2 className="border-t border-rule-strong pt-6 font-display text-[1.85rem] leading-tight tracking-[-0.01em] sm:text-[2.1rem]">Your rights</h2>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-soft">
            Under UK GDPR you can ask what personal data an organisation holds about you and request
            its deletion. In our case the honest answer is that we hold none that identifies you: the
            always-on analytics are aggregate and cookieless, and the optional analytics are Google&rsquo;s
            to explain. You can withdraw consent at any time by clearing this site&rsquo;s data in your
            browser.
          </p>
        </section>

        <section>
          <h2 className="border-t border-rule-strong pt-6 font-display text-[1.85rem] leading-tight tracking-[-0.01em] sm:text-[2.1rem]">Changes</h2>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-soft">
            If this site ever starts collecting something it does not collect today, this page
            changes first, and it will say what and why.
            See also{" "}
            <Link href="/how-we-work" className="link-underline">
              how we work
            </Link>{" "}
            for the editorial side of the same question.
          </p>
        </section>
      </div>
      </div>
    </>
  );
}
