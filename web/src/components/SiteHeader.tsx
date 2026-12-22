import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Plus, Search, X } from 'lucide-react';
import {
  OCCASION_CATEGORY_SEARCH_META,
  findMatchingOccasionCategories,
  isAdminRole,
  isPartnerRole,
} from '@invitehub/shared';
import { useAuth } from '../contexts/AuthContext';
import { prefetchTemplateGalleryExperience } from '../lib/publicThemesCache';
import BrandLogo from './BrandLogo';
import CategoryLineIcon from './CategoryLineIcon';

interface SiteHeaderProps {
  /** Highlight active link when needed */
  activeNav?: 'home' | 'themes' | 'about' | 'contact';
}

/**
 * Unified Ivory (#FAF9F6), Midnight Navy (#0F2D56), and Champagne Gold (#D4AF37)
 * platform header matching THE INVITE STUDIO brand manual.
 */
export default function SiteHeader({ activeNav }: SiteHeaderProps) {
  const { isAuthenticated, user } = useAuth();
  const isPartner = isPartnerRole(user?.role);
  const isAdmin = isAdminRole(user?.role);
  const dashboardPath = isPartner
    ? '/partner/dashboard'
    : isAdmin
    ? '/admin/dashboard'
    : '/dashboard';
  const dashboardLabel = isPartner ? 'Partner Portal' : isAdmin ? 'Admin Console' : 'Dashboard';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [headerQuery, setHeaderQuery] = useState('');
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!searchOpen) return;
    requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
    const handleOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [searchOpen]);

  const trimmedHeaderQuery = headerQuery.trim();
  const matchedCategories = trimmedHeaderQuery
    ? findMatchingOccasionCategories(trimmedHeaderQuery)
    : OCCASION_CATEGORY_SEARCH_META.map((item) => ({ id: item.id, label: item.label, score: 100 }));

  const handleSelectHeaderCategory = (categoryId: string) => {
    setSearchOpen(false);
    setHeaderQuery('');
    setMobileMenuOpen(false);
    navigate(`/templates?category=${encodeURIComponent(categoryId)}`);
  };

  const handleHeaderSearchFallback = () => {
    if (!trimmedHeaderQuery) return;
    setSearchOpen(false);
    setHeaderQuery('');
    setMobileMenuOpen(false);
    navigate(`/templates?search=${encodeURIComponent(trimmedHeaderQuery)}`);
  };

  const currentNav =
    activeNav ||
    (pathname.startsWith('/templates')
      ? 'themes'
      : pathname === '/about' || hash === '#about'
      ? 'about'
      : pathname === '/contact' || hash === '#contact'
      ? 'contact'
      : pathname === '/'
      ? 'home'
      : undefined);

  const navLinkClass = (isActive: boolean) =>
    `text-sm font-medium transition-colors py-1 border-b-2 ${
      isActive
        ? 'text-[#0F2D56] font-semibold border-[#D4AF37]'
        : 'text-[#0F2D56]/80 border-transparent hover:text-[#0F2D56] hover:border-[#D4AF37]/60'
    }`;

  return (
    <header className="sticky top-0 z-50 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#D4AF37]/30 shadow-[0_2px_18px_rgba(15,45,86,0.04)] transition-all">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-h-16 sm:min-h-[74px] py-2 relative flex flex-wrap lg:flex-nowrap items-center justify-between gap-2 sm:gap-4">
        <BrandLogo to="/" variant="horizontal" theme="light" className="min-w-0 shrink" />

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center space-x-6 xl:space-x-7" aria-label="Primary Navigation">
          <Link to="/" className={navLinkClass(currentNav === 'home')}>
            Home
          </Link>
          <Link
            to="/templates"
            onMouseEnter={prefetchTemplateGalleryExperience}
            onPointerDown={prefetchTemplateGalleryExperience}
            onFocus={prefetchTemplateGalleryExperience}
            onTouchStart={prefetchTemplateGalleryExperience}
            className={navLinkClass(currentNav === 'themes')}
          >
            Themes
          </Link>
          <Link to="/about" className={navLinkClass(currentNav === 'about')}>
            About
          </Link>
          <Link to="/contact" className={navLinkClass(currentNav === 'contact')}>
            Contact
          </Link>
        </nav>

        {/* Inline Header Category Search Bar (appears right in the header without navigating away) */}
        {searchOpen && (
          <div
            ref={searchBoxRef}
            className="relative order-last w-full pt-1 pb-1 lg:pt-0 lg:pb-0 lg:order-none lg:absolute lg:right-8 lg:top-1/2 lg:-translate-y-1/2 lg:w-[280px] xl:w-[340px] lg:z-20"
          >
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-[#B58E24] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="search"
                value={headerQuery}
                onChange={(e) => setHeaderQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setSearchOpen(false);
                  } else if (e.key === 'Enter') {
                    e.preventDefault();
                    if (matchedCategories.length > 0 && trimmedHeaderQuery) {
                      handleSelectHeaderCategory(matchedCategories[0].id);
                    } else if (trimmedHeaderQuery) {
                      handleHeaderSearchFallback();
                    }
                  }
                }}
                placeholder="Search invitation category..."
                aria-label="Search invitation category"
                className="w-full pl-9 pr-8 py-2 rounded-full bg-[#FFFDF9] border border-[#D4AF37]/55 text-xs sm:text-sm text-[#0F2D56] placeholder-[#4A5B78]/65 focus:outline-none focus:ring-2 focus:ring-[#D4AF37] shadow-xs transition [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
              />
              <button
                type="button"
                onClick={() => {
                  if (headerQuery) {
                    setHeaderQuery('');
                    searchInputRef.current?.focus();
                  } else {
                    setSearchOpen(false);
                  }
                }}
                aria-label={headerQuery ? 'Clear category search' : 'Close search bar'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#4A5B78] hover:text-[#0F2D56] p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div
              role="listbox"
              aria-label="Invitation categories"
              className="absolute left-0 right-0 top-full mt-2 bg-[#FFFDF9] border border-[#D4AF37]/45 rounded-2xl shadow-xl overflow-hidden z-[60] py-1.5 max-h-80 overflow-y-auto"
            >
              <div className="px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#B58E24]">
                {trimmedHeaderQuery ? 'Matching Categories' : 'Invitation Categories'}
              </div>
              {matchedCategories.length > 0 ? (
                matchedCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    role="option"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelectHeaderCategory(cat.id);
                    }}
                    className="w-full px-3.5 py-2 flex items-center justify-between gap-2 text-left text-xs sm:text-sm text-[#0F2D56] hover:bg-[#F3E5AB]/35 transition cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 font-semibold">
                      <CategoryLineIcon
                        category={cat.id === 'other' ? 'corporate' : cat.id}
                        className="w-4 h-4 text-[#D4AF37] shrink-0"
                      />
                      <span>{cat.label}</span>
                    </span>
                    <span className="text-[11px] font-medium text-[#B58E24]">View →</span>
                  </button>
                ))
              ) : (
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleHeaderSearchFallback();
                  }}
                  className="w-full px-3.5 py-2.5 text-left text-xs text-[#4A5B78] hover:bg-[#F3E5AB]/25 transition cursor-pointer"
                >
                  Search all themes for <strong className="text-[#0F2D56]">&ldquo;{trimmedHeaderQuery}&rdquo;</strong> →
                </button>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        <div
          className={`flex items-center gap-1.5 sm:gap-3 shrink-0 transition-opacity duration-150 ${
            searchOpen ? 'lg:invisible lg:pointer-events-none' : ''
          }`}
        >
          <button
            type="button"
            onMouseEnter={prefetchTemplateGalleryExperience}
            onPointerDown={prefetchTemplateGalleryExperience}
            onFocus={prefetchTemplateGalleryExperience}
            onClick={() => {
              setMobileMenuOpen(false);
              setSearchOpen((prev) => !prev);
            }}
            aria-label="Search Templates"
            aria-expanded={searchOpen}
            className={`p-1.5 sm:p-2 rounded-full bg-[#FAF9F6] border border-[#D4AF37]/40 text-[#0F2D56] hover:bg-[#F7CBD3]/25 transition-colors shadow-2xs cursor-pointer ${
              searchOpen ? 'ring-2 ring-[#D4AF37]/45' : ''
            }`}
          >
            <Search className="w-4 h-4 text-[#B58E24]" />
          </button>

          {isAuthenticated ? (
            <Link
              to={dashboardPath}
              className="hidden sm:inline-flex items-center px-3.5 py-2 rounded-full border border-[#0F2D56]/20 bg-white text-[#0F2D56] hover:border-[#D4AF37] font-semibold text-xs transition-all"
            >
              {dashboardLabel}
            </Link>
          ) : (
            <Link
              to="/login"
              className="hidden sm:inline-flex items-center px-3.5 py-2 rounded-full border border-[#0F2D56]/20 bg-white text-[#0F2D56] hover:border-[#D4AF37] font-semibold text-xs transition-all"
            >
              Sign In
            </Link>
          )}

          {!isPartner && (
            <Link
              to={isAuthenticated ? '/invitations/new' : '/templates'}
              onMouseEnter={() => {
                if (!isAuthenticated) prefetchTemplateGalleryExperience();
              }}
              onPointerDown={() => {
                if (!isAuthenticated) prefetchTemplateGalleryExperience();
              }}
              className="inline-flex items-center gap-1 sm:gap-1.5 px-3 sm:px-5 py-1.5 sm:py-2.5 rounded-full bg-gradient-to-r from-[#DFBA52] via-[#D4AF37] to-[#B58E24] text-[#0F2D56] font-bold text-[11px] sm:text-xs tracking-wide shadow-[0_8px_22px_-6px_rgba(212,175,55,0.45)] hover:brightness-105 active:scale-95 transition-all whitespace-nowrap border border-[#F3E5AB]"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>
                Create <span className="hidden sm:inline">Invitation</span>
              </span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-1.5 sm:p-2 rounded-xl text-[#0F2D56] hover:bg-[#F7CBD3]/25 border border-[#D4AF37]/30 transition-colors shrink-0"
            aria-label="Toggle Menu"
            aria-expanded={mobileMenuOpen}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#FAF9F6] border-t border-[#D4AF37]/25 px-4 py-3 space-y-1.5 shadow-lg">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3.5 py-2.5 text-sm font-medium text-[#0F2D56] hover:bg-[#F7CBD3]/20 rounded-xl"
          >
            Home
          </Link>
          <Link
            to="/templates"
            onMouseEnter={prefetchTemplateGalleryExperience}
            onPointerDown={prefetchTemplateGalleryExperience}
            onTouchStart={prefetchTemplateGalleryExperience}
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3.5 py-2.5 text-sm font-medium text-[#0F2D56] hover:bg-[#F7CBD3]/20 rounded-xl"
          >
            Themes Catalog
          </Link>
          <Link
            to="/about"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3.5 py-2.5 text-sm font-medium text-[#0F2D56] hover:bg-[#F7CBD3]/20 rounded-xl"
          >
            About The Invite Studio
          </Link>
          <Link
            to="/contact"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3.5 py-2.5 text-sm font-medium text-[#0F2D56] hover:bg-[#F7CBD3]/20 rounded-xl"
          >
            Contact
          </Link>
          {isAuthenticated ? (
            <Link
              to={dashboardPath}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3.5 py-2.5 text-sm font-semibold text-[#0F2D56] bg-[#F7CBD3]/20 rounded-xl"
            >
              {isPartner ? 'Partner Dashboard' : isAdmin ? 'Admin Console' : 'My Dashboard'}
            </Link>
          ) : (
            <Link
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3.5 py-2.5 text-sm font-semibold text-[#0F2D56] bg-[#F7CBD3]/20 rounded-xl"
            >
              Sign In / Register
            </Link>
          )}
        </div>
      )}
    </header>
  );
}

