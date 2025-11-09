import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { Layout } from '@/components/Layout';
import { Link } from 'react-router-dom';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Mail, Phone } from 'lucide-react';
import { useEffect } from 'react';

const Policy = () => {
  const { t, language } = useLanguage();

  // Scroll to top on page load
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const highlightKeyword = (text: string, keyword: string, color: string = 'text-blue-600') => {
    const parts = text.split(keyword);
    if (parts.length === 1) return text;
    return parts.map((part, i) => (
      <span key={i}>
        {part}
        {i < parts.length - 1 && <span className={`font-semibold ${color}`}>{keyword}</span>}
      </span>
    ));
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-b from-blue-50 via-blue-25 to-white py-12 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
              {t('سياسة الاستخدام والضوابط الأكاديمية', 'Academic Usage & Conduct Policy')}
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {t('تعرف على الشروط والسياسات التي تحكم استخدام خدماتنا الأكاديمية', 'Understand the terms and policies governing our academic services')}
            </p>
          </div>

          {/* Section 1: Legal Disclaimer */}
          <div className="mb-8 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow">
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-6 border-b border-slate-100">
              <h2 className="text-2xl font-bold text-foreground flex items-center gap-3" style={{ fontFamily: 'Cairo, sans-serif' }}>
                <span className="text-3xl">🔹</span>
                {t('تنويه قانوني', 'Legal Disclaimer')}
              </h2>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-base md:text-lg leading-relaxed text-foreground" style={{ fontFamily: 'Tajawal, sans-serif', lineHeight: '1.8' }}>
                {t(
                  'موقع مركز البحوث الأكاديمية يقدم خدمات دعم أكاديمي واستشارات علمية فقط، ولا يبيع أبحاثًا جاهزة أو يقدّم أعمالًا يمكن اعتبارها غشًا أكاديميًا. جميع الخدمات المقدمة تهدف إلى مساعدة الطالب على تطوير مهاراته وصياغة بحثه بنفسه، من خلال التوجيه والتحليل والمراجعة الأكاديمية.',
                  'Academic Research Hub provides academic support and research guidance services only. We do not sell ready-made papers or participate in any form of academic dishonesty. All services aim to help students improve their research skills, develop their academic writing, and receive proper guidance.'
                )}
              </p>
              <div className="bg-blue-50 border-l-4 border-blue-500 px-4 py-4 rounded">
                <p className="text-base text-foreground" style={{ fontFamily: 'Tajawal, sans-serif', lineHeight: '1.8' }}>
                  {t(
                    'باستخدامك لموقعنا، فإنك توافق على استخدام الخدمات للأغراض التعليمية المشروعة فقط، وعدم إعادة نشر أو بيع أو تقديم أي من المواد لأغراض مخالفة للأمانة الأكاديمية.',
                    'By using our website, you agree to use the services solely for legitimate educational purposes and not to misuse, resell, or submit provided materials as your own academic work.'
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: Refund Policy with Accordion */}
          <div className="mb-8 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow">
            <div className="bg-gradient-to-r from-orange-50 to-amber-50 px-6 py-6 border-b border-slate-100">
              <h2 className="text-2xl font-bold text-foreground flex items-center gap-3" style={{ fontFamily: 'Cairo, sans-serif' }}>
                <span className="text-3xl">💰</span>
                {t('سياسة استرجاع المبالغ والعربون', 'Refunds & Deposit Policy')}
              </h2>
            </div>
            <div className="p-6">
              <p className="text-base md:text-lg leading-relaxed text-foreground mb-6" style={{ fontFamily: 'Tajawal, sans-serif', lineHeight: '1.8' }}>
                {t(
                  'في نيومارت أكاديمي نسعى لتقديم تجربة أكاديمية مضمونة واحترافية، مع الحفاظ على الشفافية في التعامل المالي. توضح هذه السياسة آلية استرجاع المبالغ والعربون في حالة الإلغاء أو تعديل الطلب.',
                  'At NEOMART Academy, we aim to provide a professional experience with financial transparency. This policy clarifies refunds and deposit returns in case of cancellation or changes.'
                )}
              </p>

              <Accordion type="single" collapsible className="space-y-3">
                {/* Item 1: Deposit */}
                <AccordionItem value="deposit" className="border border-slate-200 rounded-lg overflow-hidden">
                  <AccordionTrigger className="px-4 py-4 bg-slate-50 hover:bg-slate-100 transition-colors">
                    <div className="flex items-center gap-3 text-left">
                      <span className="text-2xl">🧾</span>
                      <h3 className="text-lg font-semibold text-foreground" style={{ fontFamily: 'Cairo, sans-serif' }}>
                        {t('1. العربون (المبلغ المقدم)', '1. Deposit (Upfront Payment)')}
                      </h3>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-4 py-4 space-y-3 bg-white">
                    <ul className="space-y-3 list-none pl-0">
                      <li className="flex gap-3">
                        <span className="text-blue-600 font-bold flex-shrink-0 mt-1">•</span>
                        <span className="text-base text-foreground" style={{ fontFamily: 'Tajawal, sans-serif', lineHeight: '1.8' }}>
                          {t('يُدفع العربون كدفعة أولى لتأكيد جدية الطلب ويُستخدم لتخصيص باحث أو مشرف مناسب.', 'The deposit confirms the request and is used to allocate a suitable researcher/supervisor.')}
                        </span>
                      </li>
                      <li className="flex gap-3">
                        <span className="text-blue-600 font-bold flex-shrink-0 mt-1">•</span>
                        <span className="text-base text-foreground" style={{ fontFamily: 'Tajawal, sans-serif', lineHeight: '1.8' }}>
                          {t('يمكن استرجاع العربون خلال ', 'The deposit is refundable within ')}
                          <span className="font-bold text-orange-600">12 ساعة</span>
                          {t(' من الدفع إذا تم الإلغاء قبل البدء الفعلي.', ' hours of payment if canceled before actual work starts.')}
                        </span>
                      </li>
                      <li className="flex gap-3">
                        <span className="text-blue-600 font-bold flex-shrink-0 mt-1">•</span>
                        <span className="text-base text-foreground" style={{ fontFamily: 'Tajawal, sans-serif', lineHeight: '1.8' }}>
                          {t('يُخصم من العربون رسوم التحويل والمعالجة البنكية (إن وجدت).', 'Bank/processing fees (if any) are deducted from the deposit.')}
                        </span>
                      </li>
                      <li className="flex gap-3">
                        <span className="text-blue-600 font-bold flex-shrink-0 mt-1">•</span>
                        <span className="text-base text-foreground" style={{ fontFamily: 'Tajawal, sans-serif', lineHeight: '1.8' }}>
                          {t('بعد 12 ساعة أو بعد بدء العمل (مثل إعداد الخطة أو التحليل) يصبح العربون ', 'After 12 hours or once work has begun (e.g., plan preparation/analysis), the deposit is ')}
                          <span className="font-bold text-red-600">غير قابل للاسترجاع</span>
                          {t('.', '.')}
                        </span>
                      </li>
                    </ul>
                  </AccordionContent>
                </AccordionItem>

                {/* Item 2: Cancellation */}
                <AccordionItem value="cancellation" className="border border-slate-200 rounded-lg overflow-hidden">
                  <AccordionTrigger className="px-4 py-4 bg-slate-50 hover:bg-slate-100 transition-colors">
                    <div className="flex items-center gap-3 text-left">
                      <span className="text-2xl">🧠</span>
                      <h3 className="text-lg font-semibold text-foreground" style={{ fontFamily: 'Cairo, sans-serif' }}>
                        {t('2. الإلغاء بعد بدء التنفيذ', '2. Cancellation after Work Begins')}
                      </h3>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-4 py-4 bg-white">
                    <p className="text-base text-foreground" style={{ fontFamily: 'Tajawal, sans-serif', lineHeight: '1.8' }}>
                      {t(
                        'إذا بدأ التنفيذ، يمكن دراسة طلب الإلغاء في حالات خاصة ويتم الاسترجاع جزئيًا بنسبة ',
                        'If execution has started, cancellations may be reviewed in special cases with partial refunds of '
                      )}
                      <span className="font-bold text-orange-600">30٪ إلى 50٪</span>
                      {t(' حسب مستوى التقدم.', ' depending on progress.')}
                    </p>
                  </AccordionContent>
                </AccordionItem>

                {/* Item 3: Errors or Delays */}
                <AccordionItem value="errors" className="border border-slate-200 rounded-lg overflow-hidden">
                  <AccordionTrigger className="px-4 py-4 bg-slate-50 hover:bg-slate-100 transition-colors">
                    <div className="flex items-center gap-3 text-left">
                      <span className="text-2xl">📅</span>
                      <h3 className="text-lg font-semibold text-foreground" style={{ fontFamily: 'Cairo, sans-serif' }}>
                        {t('3. في حال الخطأ أو التأخير', '3. In Case of Error or Delay')}
                      </h3>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-4 py-4 space-y-3 bg-white">
                    <p className="text-base text-foreground font-semibold" style={{ fontFamily: 'Tajawal, sans-serif' }}>
                      {t('في حال تأخير غير مبرر أو خطأ أكاديمي واضح يخالف الاتفاق:', 'If there is an unjustified delay or a clear academic error:')}
                    </p>
                    <ul className="space-y-2 list-none pl-0">
                      <li className="flex gap-3">
                        <span className="text-blue-600 font-bold flex-shrink-0 mt-1">•</span>
                        <span className="text-base text-foreground" style={{ fontFamily: 'Tajawal, sans-serif', lineHeight: '1.8' }}>
                          {t('يحق للعميل طلب تعديل مجاني لتصحيح العمل.', 'Client may request a free revision to correct the work.')}
                        </span>
                      </li>
                      <li className="flex gap-3">
                        <span className="text-blue-600 font-bold flex-shrink-0 mt-1">•</span>
                        <span className="text-base text-foreground" style={{ fontFamily: 'Tajawal, sans-serif', lineHeight: '1.8' }}>
                          {t('أو استرجاع جزئي حسب الحالة وتقدير الإدارة.', 'Or a partial refund depending on the case and management decision.')}
                        </span>
                      </li>
                    </ul>
                  </AccordionContent>
                </AccordionItem>

                {/* Item 4: Refund Process */}
                <AccordionItem value="process" className="border border-slate-200 rounded-lg overflow-hidden">
                  <AccordionTrigger className="px-4 py-4 bg-slate-50 hover:bg-slate-100 transition-colors">
                    <div className="flex items-center gap-3 text-left">
                      <span className="text-2xl">💳</span>
                      <h3 className="text-lg font-semibold text-foreground" style={{ fontFamily: 'Cairo, sans-serif' }}>
                        {t('4. آلية الاسترجاع', '4. Refund Process')}
                      </h3>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-4 py-4 space-y-3 bg-white">
                    <ul className="space-y-3 list-none pl-0">
                      <li className="flex gap-3">
                        <span className="text-blue-600 font-bold flex-shrink-0 mt-1">•</span>
                        <span className="text-base text-foreground" style={{ fontFamily: 'Tajawal, sans-serif', lineHeight: '1.8' }}>
                          {t('تتم عمليات الاسترجاع خلال ', 'Refunds are processed within ')}
                          <span className="font-bold text-orange-600">2 إلى 5 أيام عمل</span>
                          {t(' من الموافقة.', ' after approval.')}
                        </span>
                      </li>
                      <li className="flex gap-3">
                        <span className="text-blue-600 font-bold flex-shrink-0 mt-1">•</span>
                        <span className="text-base text-foreground" style={{ fontFamily: 'Tajawal, sans-serif', lineHeight: '1.8' }}>
                          {t('يتم التحويل إلى نفس وسيلة الدفع (بطاقة ماستر كارد، تحويل مصرفي، أو محفظة رقمية).', 'Refunds are sent to the original payment method (MasterCard, bank transfer, or e-wallet).')}
                        </span>
                      </li>
                      <li className="flex gap-3">
                        <span className="text-blue-600 font-bold flex-shrink-0 mt-1">•</span>
                        <span className="text-base text-foreground" style={{ fontFamily: 'Tajawal, sans-serif', lineHeight: '1.8' }}>
                          {t('يتم خصم رسوم التحويل عند الإرجاع.', 'Transfer/processing fees are deducted on refunds.')}
                        </span>
                      </li>
                    </ul>
                  </AccordionContent>
                </AccordionItem>

                {/* Item 5: Exceptions */}
                <AccordionItem value="exceptions" className="border border-slate-200 rounded-lg overflow-hidden">
                  <AccordionTrigger className="px-4 py-4 bg-slate-50 hover:bg-slate-100 transition-colors">
                    <div className="flex items-center gap-3 text-left">
                      <span className="text-2xl">⚠️</span>
                      <h3 className="text-lg font-semibold text-foreground" style={{ fontFamily: 'Cairo, sans-serif' }}>
                        {t('5. استثناءات', '5. Exceptions')}
                      </h3>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-4 py-4 space-y-3 bg-white">
                    <ul className="space-y-3 list-none pl-0">
                      <li className="flex gap-3">
                        <span className="text-blue-600 font-bold flex-shrink-0 mt-1">•</span>
                        <span className="text-base text-foreground" style={{ fontFamily: 'Tajawal, sans-serif', lineHeight: '1.8' }}>
                          {t('لا يُقبل طلب الاسترجاع بعد إنجاز أو تسليم العمل النهائي.', 'No refunds once the final work is completed or delivered.')}
                        </span>
                      </li>
                      <li className="flex gap-3">
                        <span className="text-blue-600 font-bold flex-shrink-0 mt-1">•</span>
                        <span className="text-base text-foreground" style={{ fontFamily: 'Tajawal, sans-serif', lineHeight: '1.8' }}>
                          {t('لا يُسترجع المبلغ إذا قدَّم العميل معلومات خاطئة أثّرت على العمل.', 'No refund if the client provided incorrect information that affected the work.')}
                        </span>
                      </li>
                      <li className="flex gap-3">
                        <span className="text-blue-600 font-bold flex-shrink-0 mt-1">•</span>
                        <span className="text-base text-foreground" style={{ fontFamily: 'Tajawal, sans-serif', lineHeight: '1.8' }}>
                          {t('العربون لا يُسترجع بعد تخصيص الباحث أو بدء إعداد المحتوى الأكاديمي.', 'The deposit is not refundable after researcher allocation or content preparation has started.')}
                        </span>
                      </li>
                    </ul>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </div>

          {/* CTA Section */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl p-8 md:p-10 shadow-lg mb-8">
            <div className="text-center space-y-6">
              <h3 className="text-2xl md:text-3xl font-bold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                {t('هل لديك استفسار حول السياسة؟', 'Have Questions About Our Policy?')}
              </h3>
              <p className="text-lg opacity-90 max-w-2xl mx-auto" style={{ fontFamily: 'Tajawal, sans-serif', lineHeight: '1.8' }}>
                {t('تواصل معنا عبر البريد الإلكتروني أو نموذج الدعم الأكاديمي. فريقنا جاهز للإجابة على جميع استفساراتك.', 'Contact us via email or our academic support form. Our team is ready to answer all your questions.')}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                <a href="mailto:neomart.space@gmail.com">
                  <Button size="lg" variant="secondary" className="gap-2 flex items-center">
                    <Mail className="w-5 h-5" />
                    {t('اتصل بنا عبر البريد', 'Email Us')}
                  </Button>
                </a>
                <Link to="/contact">
                  <Button size="lg" className="gap-2 flex items-center bg-white text-blue-600 hover:bg-gray-100">
                    <Phone className="w-5 h-5" />
                    {t('نموذج الدعم', 'Support Form')}
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Back to Home */}
          <div className="flex justify-center">
            <Link to="/">
              <Button size="lg" variant="outline" className="px-8">
                {t('العودة إلى الصفحة الرئيسية', 'Back to Home')}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Policy;
