import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';

/**
 * Midnight Navy (#0F2D56) brand footer with Champagne Gold (#D4AF37) hairline details
 * matching the Dark Theme Variant in THE INVITE STUDIO brand sheet.
 */
export default function SiteFooter({ bottomPad = 'pb-24 sm:pb-12' }: { bottomPad?: string }) {
  return (
    <footer
      id="contact"
      className={`bg-[#0F2D56] text-[#FAF9F6]/85 pt-14 ${bottomPad} border-t-2 border-[#D4AF37]/50 relative overflow-hidden mt-auto`}
    >
      {/* Delicate Champagne Gold Botanical Corner Flourishes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-16 w-72 h-72 rounded-full bg-[#A7A1D6]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -left-16 w-72 h-72 rounded-full bg-[#F7CBD3]/10 blur-3xl"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-10 border-b border-[#D4AF37]/25">
          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-3">
            <BrandLogo to="/" variant="horizontal" theme="dark" />
            <p className="text-xs text-[#FAF9F6]/70 leading-relaxed max-w-sm">
              Bespoke digital stationery for life&apos;s treasured milestones — weddings, birthdays, baby showers, anniversaries, festive celebrations, and executive galas.
            </p>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <span className="font-serif text-sm font-semibold text-[#F3E5AB] block mb-3 tracking-wide">
              Navigation
            </span>
            <ul className="space-y-2 text-xs text-[#FAF9F6]/75">
              <li><Link to="/" className="hover:text-[#F3E5AB] transition-colors">Home</Link></li>
              <li><Link to="/templates" className="hover:text-[#F3E5AB] transition-colors">Explore Themes</Link></li>
              <li><Link to="/about" className="hover:text-[#F3E5AB] transition-colors">About Studio</Link></li>
              <li><Link to="/contact" className="hover:text-[#F3E5AB] transition-colors">Contact Us</Link></li>
              <li><Link to="/dashboard" className="hover:text-[#F3E5AB] transition-colors">My Dashboard</Link></li>
              <li><Link to="/templates" className="hover:text-[#F3E5AB] transition-colors">Create Invitation</Link></li>
            </ul>
          </div>

          {/* Celebration Categories */}
          <div className="lg:col-span-3">
            <span className="font-serif text-sm font-semibold text-[#F3E5AB] block mb-3 tracking-wide">
              Celebrations
            </span>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-[#FAF9F6]/75">
              <li><Link to="/templates?category=wedding" className="hover:text-[#F3E5AB] transition-colors">Weddings</Link></li>
              <li><Link to="/templates?category=engagement" className="hover:text-[#F3E5AB] transition-colors">Engagements</Link></li>
              <li><Link to="/templates?category=birthday" className="hover:text-[#F3E5AB] transition-colors">Birthdays</Link></li>
              <li><Link to="/templates?category=anniversary" className="hover:text-[#F3E5AB] transition-colors">Anniversaries</Link></li>
              <li><Link to="/templates?category=baby_shower" className="hover:text-[#F3E5AB] transition-colors">Baby Showers</Link></li>
              <li><Link to="/templates?category=housewarming" className="hover:text-[#F3E5AB] transition-colors">Housewarming</Link></li>
              <li><Link to="/templates?category=party" className="hover:text-[#F3E5AB] transition-colors">Parties &amp; Events</Link></li>
              <li><Link to="/templates?category=religious" className="hover:text-[#F3E5AB] transition-colors">Festivals &amp; Puja</Link></li>
            </ul>
          </div>

          {/* Contact & Legal */}
          <div className="sm:col-span-2 lg:col-span-3 space-y-3">
            <span className="font-serif text-sm font-semibold text-[#F3E5AB] block tracking-wide">
              Connect With Us
            </span>
            <p className="text-xs text-[#FAF9F6]/75 leading-relaxed break-words">
              Studio Support:{' '}
              <a href="mailto:hello@theinvitestudio.com" className="text-[#F3E5AB] hover:underline break-all">
                hello@theinvitestudio.com
              </a>
            </p>
            <p className="text-xs">
              <Link to="/contact" className="text-[#F3E5AB] hover:underline font-medium">
                Send an inquiry or chat on WhatsApp &rarr;
              </Link>
            </p>
            <ul className="flex flex-wrap gap-x-4 gap-y-1.5 pt-1 text-xs text-[#FAF9F6]/75">
              <li><Link to="/privacy" className="hover:text-[#F3E5AB] transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-[#F3E5AB] transition-colors">Terms of Service</Link></li>
              <li><Link to="/refund" className="hover:text-[#F3E5AB] transition-colors">Refund Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 text-[11px] text-[#FAF9F6]/60 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© 2026/27 The Invite Studio. All rights reserved.</span>
          <span className="font-script text-base text-[#F7CBD3]/90">
            Your Moments, Beautifully Invited.
          </span>
        </div>
      </div>
    </footer>
  );
}

