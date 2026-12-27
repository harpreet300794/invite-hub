import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { FileText, ShieldCheck, RotateCcw } from 'lucide-react';
import {
  buildWhatsAppChatUrl,
  DEFAULT_SUPPORT_WHATSAPP_NUMBER,
  normalizeWhatsAppDigits,
} from '@invitehub/shared';

function formatSupportNumberDisplay(raw?: string | null): string {
  const digits = normalizeWhatsAppDigits(raw);
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return `+${digits}`;
}
import api from '../lib/api';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';

interface LegalSection {
  title: string;
  body: ReactNode;
}

function LegalPageShell({
  icon,
  eyebrow,
  title,
  summary,
  sections,
}: {
  icon: ReactNode;
  eyebrow: string;
  title: string;
  summary: string;
  sections: LegalSection[];
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#0F2D56]">
      <SiteHeader />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="mb-8 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0F2D56]/5 border border-[#D4AF37]/40 text-[#8A6D1F] text-xs font-semibold uppercase tracking-widest">
            {icon}
            <span>{eyebrow}</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0F2D56] tracking-tight">
            {title}
          </h1>
          <p className="text-sm text-[#354A6A] leading-relaxed max-w-2xl">{summary}</p>
        </div>

        <div className="bg-white rounded-3xl border border-[#D4AF37]/30 shadow-sm divide-y divide-[#D4AF37]/15">
          {sections.map((section) => (
            <section key={section.title} className="p-6 sm:p-8 space-y-2.5">
              <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#0F2D56]">
                {section.title}
              </h2>
              <div className="text-sm text-[#354A6A] leading-relaxed space-y-2">
                {section.body}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[#354A6A]">
          <div className="flex flex-wrap gap-4">
            <Link to="/privacy" className="hover:text-[#0F2D56] underline-offset-4 hover:underline">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-[#0F2D56] underline-offset-4 hover:underline">
              Terms of Service
            </Link>
            <Link to="/refund" className="hover:text-[#0F2D56] underline-offset-4 hover:underline">
              Refund &amp; Cancellation Policy
            </Link>
          </div>
          <Link to="/contact" className="text-[#8A6D1F] font-semibold hover:underline">
            Questions? Contact Studio Support &rarr;
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

export function PrivacyPolicyPage() {
  return (
    <LegalPageShell
      icon={<ShieldCheck className="w-3.5 h-3.5" />}
      eyebrow="Legal & Privacy"
      title="Privacy Policy"
      summary="How The Invite Studio collects, uses, stores, and protects account, invitation, guest RSVP, and payment metadata."
      sections={[
        {
          title: '1. Information We Collect',
          body: (
            <>
              <p>
                <strong>Host &amp; Partner Accounts:</strong> Name, email address, optional phone number,
                hashed password (or Google account identifier if you choose Google Sign-In), role metadata,
                and login timestamps. Partner accounts may also store a UPI ID and social handle for payouts.
              </p>
              <p>
                <strong>Invitation Content &amp; Media:</strong> Names, event schedules, venue addresses,
                descriptions, uploaded photos, videos, audio tracks, and customization settings that you
                enter when creating or editing an invitation.
              </p>
              <p>
                <strong>Guest Interactions:</strong> When guests submit RSVPs or guestbook wishes, we store
                the name, attendance status, guest count, optional email/phone, meal or dietary preferences,
                accommodation requests, and wish messages on behalf of the event host.
              </p>
              <p>
                <strong>Technical &amp; Security Data:</strong> IP address, browser user-agent, session
                cookies (including HttpOnly authentication and private-invitation gate cookies), and audit
                logs used to prevent abuse, rate-limit brute-force attempts, and maintain account security.
              </p>
            </>
          ),
        },
        {
          title: '2. How We Use Information',
          body: (
            <ul className="list-disc pl-5 space-y-1">
              <li>Create, host, preview, publish, and serve digital celebration invitations.</li>
              <li>Send transactional emails such as signup OTP codes, password reset links, and contact replies.</li>
              <li>Process publication orders, promo codes, credits, refunds, and partner referral tracking.</li>
              <li>Protect invitations with optional passcodes or household access codes and prevent spam/fraud.</li>
            </ul>
          ),
        },
        {
          title: '3. Third-Party Service Providers',
          body: (
            <p>
              We rely on external providers to operate core services: cloud database and media object storage
              (Supabase/PostgreSQL), hosting (Vercel), payment processing (Razorpay — card/UPI credentials
              are handled directly by Razorpay and never stored on our servers), transactional email (SMTP),
              and optional Google Sign-In authentication.
            </p>
          ),
        },
        {
          title: '4. Cookies & Visibility Controls',
          body: (
            <p>
              Published invitations default to <code>noindex, nofollow</code> unless the host explicitly
              enables search indexing on public-link invitations. Private passcode- or household-code
              invitations use signed HttpOnly gate cookies and withhold event details from link unfurls.
            </p>
          ),
        },
        {
          title: '5. Data Retention, Deletion & Contact',
          body: (
            <p>
              Financial records, invoices, and security audit logs may be retained as required for tax,
              accounting, and fraud-prevention compliance. For access, correction, or account deletion
              requests, contact{' '}
              <a href="mailto:hello@theinvitestudio.com" className="text-[#8A6D1F] hover:underline font-medium">
                hello@theinvitestudio.com
              </a>
              .
            </p>
          ),
        },
      ]}
    />
  );
}

export function TermsOfServicePage() {
  return (
    <LegalPageShell
      icon={<FileText className="w-3.5 h-3.5" />}
      eyebrow="Legal & Terms"
      title="Terms of Service"
      summary="Terms governing your use of The Invite Studio platform, templates, publishing purchases, and guest features."
      sections={[
        {
          title: '1. Platform Overview & Pricing Model',
          body: (
            <p>
              You may browse templates, create draft invitations, customize content, and preview designs at
              no cost. Publishing a live invitation link for guests requires a one-time payment per
              invitation based on the selected template price displayed at checkout (inclusive of applicable
              GST unless stated otherwise). There are no free-to-publish templates.
            </p>
          ),
        },
        {
          title: '2. Publication Validity, Edits & Renewal',
          body: (
            <p>
              Published invitations remain live for at most <strong>60 days from purchase</strong> or{' '}
              <strong>7 days after the last scheduled event date</strong>, <strong>whichever comes first</strong>.
              Hosts can continue editing content on their purchased template while it is active. To keep
              an invitation live longer, hosts must <strong>renew it for the same template amount</strong>.
              Hosts remain responsible for verifying event dates, times, venue details, and privacy
              visibility settings before sharing links.
            </p>
          ),
        },
        {
          title: '3. Acceptable Content & Intellectual Property',
          body: (
            <p>
              All template designs, illustrations, animations, audio assets, and software belong to The
              Invite Studio or its licensors. You retain ownership of photos, videos, and text you upload,
              and confirm you have permission to share them and any guest contact information you enter.
              Uploading unlawful, infringing, malicious, or deceptive content is prohibited and may result
              in invitation suspension or account termination.
            </p>
          ),
        },
        {
          title: '4. Accounts, Security & Partner Program',
          body: (
            <p>
              You are responsible for maintaining the confidentiality of your account credentials and
              private invitation codes. Referral partners must comply with program commission rules and may
              not engage in self-referral abuse, spam, or misleading promotions.
            </p>
          ),
        },
        {
          title: '5. Disclaimers & Contact',
          body: (
            <p>
              We work to keep invitations available and reliable, though third-party outages (payment
              gateways, email delivery, external video embeds, or guest networks) may occasionally affect
              availability. For questions, reach{' '}
              <a href="mailto:hello@theinvitestudio.com" className="text-[#8A6D1F] hover:underline font-medium">
                hello@theinvitestudio.com
              </a>
              .
            </p>
          ),
        },
      ]}
    />
  );
}

export function RefundPolicyPage() {
  const [supportWhatsappNumber, setSupportWhatsappNumber] = useState<string>(
    DEFAULT_SUPPORT_WHATSAPP_NUMBER
  );

  useEffect(() => {
    let mounted = true;
    api
      .get('/api/public/site-config')
      .then((res) => {
        if (!mounted) return;
        const num = res.data?.supportWhatsappNumber;
        if (typeof num === 'string' && num.trim()) {
          setSupportWhatsappNumber(num.trim());
        }
      })
      .catch(() => {
        // Fall back to DEFAULT_SUPPORT_WHATSAPP_NUMBER silently if unavailable
      });
    return () => {
      mounted = false;
    };
  }, []);

  const whatsappUrl = buildWhatsAppChatUrl({
    number: supportWhatsappNumber,
    message: 'Hi! I need billing or refund support for my invitation on The Invite Studio.',
  });
  const whatsappDisplay = formatSupportNumberDisplay(supportWhatsappNumber);

  return (
    <LegalPageShell
      icon={<RotateCcw className="w-3.5 h-3.5" />}
      eyebrow="Billing & Refunds"
      title="Refund & Cancellation Policy"
      summary="How template purchases, editing after payment, design switches, failed payments, and refunds are handled."
      sections={[
        {
          title: '1. Preview Before You Pay',
          body: (
            <p>
              Because The Invite Studio allows you to browse, customize, and preview every template for free
              before paying to publish, we encourage reviewing your invitation details, mobile layout, and
              event schedule prior to completing checkout. After payment, you can still edit your purchased
              template&apos;s content, photos, videos, music, and event details during its active validity window.
            </p>
          ),
        },
        {
          title: '2. Failed, Duplicate & Disputed Payments',
          body: (
            <p>
              If a payment fails or you are debited twice for the same invitation order, contact support with
              your order number or Razorpay payment ID. Verified duplicate charges and failed-settlement
              debits will be refunded to the original payment method through Razorpay.
            </p>
          ),
        },
        {
          title: '3. Design Switches',
          body: (
            <p>
              Design switches are <strong>not offered after payment</strong>. Each purchase covers the single
              selected template design for one invitation, so please preview designs carefully before paying.
            </p>
          ),
        },
        {
          title: '4. Refunds for Published Invitations',
          body: (
            <p>
              <strong>No refunds</strong> are offered once a template purchase is completed or an invitation is
              published, except in cases of verified failed settlements or duplicate charges described above.
            </p>
          ),
        },
        {
          title: '5. How to Request Support',
          body: (
            <p>
              Reach us via{' '}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#8A6D1F] hover:underline font-medium"
              >
                WhatsApp ({whatsappDisplay})
              </a>
              , email{' '}
              <a href="mailto:hello@theinvitestudio.com" className="text-[#8A6D1F] hover:underline font-medium">
                hello@theinvitestudio.com
              </a>
              , or the{' '}
              <Link to="/contact" className="text-[#8A6D1F] hover:underline font-medium">
                Contact page
              </Link>{' '}
              with your registered email address and order number.
            </p>
          ),
        },
      ]}
    />
  );
}

