import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { GraduationCap, Languages, Facebook, MessageCircle, ArrowUp, Menu, X, ExternalLink } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { playClickSound } from '@/lib/sounds';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const { language, toggleLanguage, t } = useLanguage();
  const location = useLocation();
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    playClickSound();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const SocialIcon = ({ icon: Icon, href, label }: { icon: React.ReactNode; href: string; label: string }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      title={label}
      className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 hover:bg-orange-500 hover:text-white transition-all duration-300 flex items-center justify-center shadow-sm hover:shadow-md transform hover:scale-110"
    >
      {Icon}
    </a>
  );

  return (
    <div className={`${language === 'en' ? 'font-inter' : 'font-cairo'} min-h-screen bg-background flex flex-col`}>
      <header className="border-b border-border bg-card shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center shadow-md">
                <GraduationCap className="w-7 h-7 text-white" />
              </div>
              <div className="flex flex-col">
                <h1 className="text-xl font-bold text-foreground leading-tight">
                  <div className="flex items-center gap-2">
                    <div className="font-bold">NMAcademic</div>
                  </div>
                </h1>
                <div className="text-xs text-muted-foreground mt-0.5">{t('دعم أكاديمي ومساعدة بحثية', 'Academic Support & Research Assistance')}</div>
              </div>
            </Link>

            <div className="flex items-center gap-2">
              {/* Desktop NEOMART Link */}
              <a
                href="https://neomart.space/"
                target="_blank"
                rel="noreferrer"
                className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-blue-600 hover:bg-blue-100 transition-colors border border-blue-200 hover:border-blue-400"
                title={t('العودة إلى NEOMART الرئيسية', 'Back to Main NEOMART')}
              >
                <span>🏠</span>
                <span className="text-xs">{t('NEOMART', 'NEOMART')}</span>
              </a>

              {/* Language Toggle */}
              <Button
                variant="outline"
                size="sm"
                onClick={toggleLanguage}
                className="font-semibold"
              >
                <span className="flex items-center gap-2" style={{ direction: 'ltr' }}>
                  <Languages className="w-4 h-4" />
                  <span>{language === 'ar' ? 'English' : 'عربي'}</span>
                </span>
              </Button>

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="sm:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
                title={t('القائمة', 'Menu')}
              >
                {showMobileMenu ? (
                  <X className="w-6 h-6 text-foreground" />
                ) : (
                  <Menu className="w-6 h-6 text-foreground" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {showMobileMenu && (
          <div className="sm:hidden border-t border-border bg-gradient-to-b from-white to-blue-50">
            <div className="container mx-auto px-4 py-6 space-y-4">
              {/* NEOMART Sites Section */}
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase mb-3 flex items-center gap-2" style={{ fontFamily: 'Tajawal, sans-serif' }}>
                  <span>🔗</span>
                  <span>{t('مواقع NMAcademic الفرعية', 'NMAcademic Sub-sites')}</span>
                </p>
                <a
                  href="https://neomart.space/"
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setShowMobileMenu(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg bg-white border border-blue-200 hover:bg-blue-50 transition-colors text-blue-600 font-semibold text-sm mb-2"
                >
                  <span>🏠</span>
                  <span>{t('العودة إلى NEOMART الرئيسية', 'Back to Main NEOMART')}</span>
                  <ExternalLink className="w-4 h-4 ml-auto" />
                </a>
              </div>
            </div>
          </div>
        )}
      </header>
      
      <main className="container mx-auto px-4 py-8 flex-grow">
        {children}
      </main>
      
      {/* Back to Top Button */}
      {showBackToTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 w-12 h-12 rounded-full bg-blue-600/80 hover:bg-blue-700 text-white flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 z-40 backdrop-blur-sm"
          title={t('العودة للأعلى', 'Back to Top')}
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}
      
      {/* Footer */}
      <footer className="bg-gradient-to-b from-blue-50 to-white border-t border-blue-100 mt-auto">
        <div className="container mx-auto px-4 py-12 md:py-16">
          {/* Three Columns Layout */}
          <div className={`grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 mb-8 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
            {/* Column 1: About */}
            <div className="space-y-3">
              <h3 className="text-lg font-bold text-blue-900" style={{ fontFamily: 'Cairo, sans-serif' }}>
                {t('NMAcademic', 'NMAcademic')}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed" style={{ fontFamily: 'Tajawal, sans-serif' }}>
                {t('منصة دعم أكاديمي واستشارات علمية موثوقة تساعدك في تحقيق أهدافك الأكاديمية بكفاءة واحترافية.', 'A reliable academic support platform offering professional guidance and research consultation to help you achieve your academic goals.')}
              </p>
            </div>

            {/* Column 2: Links */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-blue-900" style={{ fontFamily: 'Cairo, sans-serif' }}>
                {t('الروابط السريعة', 'Quick Links')}
              </h3>
              <ul className="space-y-2">
                <li>
                  <Link
                    to="/policy"
                    className="text-sm text-slate-700 hover:text-orange-500 transition-colors font-medium flex items-center gap-2"
                  >
                    <span>📚</span>
                    <span>{t('سياسة الاستخدام', 'Usage Policy')}</span>
                  </Link>
                </li>
                <li>
                  <Link
                    to="/contact"
                    className="text-sm text-slate-700 hover:text-orange-500 transition-colors font-medium flex items-center gap-2"
                  >
                    <span>📞</span>
                    <span>{t('اتصل بنا', 'Contact Us')}</span>
                  </Link>
                </li>
                <li>
                  <a
                    href="https://t.me/UniRes0"
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-slate-700 hover:text-orange-500 transition-colors font-medium flex items-center gap-2"
                  >
                    <span>💬</span>
                    <span>{t('دعم عبر Telegram', 'Support via Telegram')}</span>
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3: Social & Contact */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-blue-900" style={{ fontFamily: 'Cairo, sans-serif' }}>
                {t('تابعنا', 'Follow Us')}
              </h3>
              <p className="text-sm text-slate-600" style={{ fontFamily: 'Tajawal, sans-serif' }}>
                {t('تواصل معنا عبر وسائل التواصل الاجتماعي', 'Connect with us on social media')}
              </p>
              <div className="flex gap-3 justify-center md:justify-start">
                <SocialIcon
                  icon={<Facebook className="w-5 h-5" />}
                  href="https://www.facebook.com/Neomart.Space/"
                  label="Facebook"
                />
                <SocialIcon
                  icon={<MessageCircle className="w-5 h-5" />}
                  href="https://t.me/UniRes0"
                  label="Telegram"
                />
              </div>
            </div>
          </div>

          {/* Separator */}
          <div className="h-px bg-gradient-to-r from-transparent via-blue-200 to-transparent my-8" />

          {/* Copyright */}
          <div className="text-center">
            <p className="text-xs text-slate-500 italic" style={{ fontFamily: 'Tajawal, sans-serif' }}>
              {t('© 2025 NEOMART Academic Research Hub — جميع الحقوق محفوظة.', '© 2025 NEOMART Academic Research Hub — All Rights Reserved.')}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
