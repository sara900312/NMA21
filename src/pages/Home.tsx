import { useLanguage } from '@/contexts/LanguageContext';
import { Layout } from '@/components/Layout';
import HeroSection from '@/components/HeroSection';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, CheckCircle2, FileText, Shield, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

const Home = () => {
  const { language, t } = useLanguage();

  const features = [
    {
      icon: FileText,
      title: t('دعم أكاديمي متخصص', 'Specialized Academic Support'),
      description: t('إشراف ومساعدة من باحثين أكاديميين محترفين.', 'Supervision and assistance from professional academic researchers.'),
    },
    {
      icon: Shield,
      title: t('سرّية تامة', 'Complete Confidentiality'),
      description: t('نحافظ على خصوصية بياناتك ومحتوى بحثك بالكامل.', 'We keep your data and research content completely private.'),
    },
    {
      icon: CheckCircle2,
      title: t('مراجعة وتدقيق احترافي', 'Professional Review & Proofreading'),
      description: t('تحسين اللغة والأسلوب والتنظيم الأكاديمي.', 'Improving language, style, and academic organization.'),
    },
  ];

  return (
    <Layout>
      <HeroSection
        pageName="home"
        badge={t('خدمات البحوث الأكاديمية', 'Academic Research Services')}
        mainTitle={language === 'ar' ? 'مرحباً بك في' : 'Welcome to'}
        subtitle={t(
          'مركز الدعم الأكاديمي الذي يساعدك في إعداد وتطوير أبحاثك الجامعية باحترافية.',
          'An Academic Support Hub that helps you prepare and refine your university research professionally.'
        )}
        primaryButtonText={t(
          'ابدأ الآن بطلب المساعدة الأكاديمية',
          'Start Now to Request Academic Assistance'
        )}
        primaryButtonLink="/request"
        secondaryButtonText={t('رؤية الأسعار الأكاديمية', 'View Academic Pricing')}
        secondaryButtonLink="/pricing"
        overlayOpacity={0.3}
        gradientOpacity={0.85}
      />

      {/* Features Section */}
      <section className="py-16 bg-accent/30 rounded-3xl">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            {t('لماذا نحن؟', 'Why Choose Us?')}
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="border-2 hover:border-primary transition-colors">
                <CardContent className="pt-8 text-center space-y-4">
                  <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto">
                    <feature.icon className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h2 className="text-3xl md:text-4xl font-bold">
            {t('خدماتنا الأكاديمية', 'Our Academic Services')}
          </h2>

          <div className="grid md:grid-cols-2 gap-6 text-right">
            {[
              t('إعداد خطة بحث (Proposal)', 'Proposal Preparation (Proposal)'),
              t('صياغة المقدمة والمنهجية', 'Introduction and Methodology Writing'),
              t('تحليل البيانات والنتائج', 'Data Analysis and Results'),
              t('المراجعة والتدقيق اللغوي', 'Proofreading and Editing'),
              t('تنسيق البحث النهائي', 'Final Formatting'),
            ].map((service, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6 flex items-center gap-3">
                  <CheckCircle2 className="w-6 h-6 text-primary flex-shrink-0" />
                  <span className="text-lg font-semibold">{service}</span>
                </CardContent>
              </Card>
            ))}
          </div>

          <p className="text-sm text-muted-foreground mt-4 max-w-2xl mx-auto">
            {t('جميع الخدمات تهدف إلى المساعدة الأكاديمية فقط، ولا تُعد أبحاثًا جاهزة للتسليم الجامعي.', 'All services are for academic assistance only and are not ready-made papers for university submission.')}
          </p>

          <Link to="/request">
            <Button size="lg" variant="outline" className="mt-8">
              {t('اطلب المساعدة الآن', 'Request Assistance Now')}
            </Button>
          </Link>
        </div>
      </section>
    </Layout>
  );
};

export default Home;
