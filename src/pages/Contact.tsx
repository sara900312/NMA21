import { Layout } from '@/components/Layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/contexts/LanguageContext';
import { Link } from 'react-router-dom';
import { Mail, Phone, MessageCircle, MapPin, CheckCircle2, Facebook } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect } from 'react';

const Contact = () => {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // Scroll to top on page load
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    // Prevent double submission
    if (loading) return;

    // Validation
    if (!fullName.trim() || !email.trim() || !message.trim()) {
      toast({
        title: t('خطأ', 'Error'),
        description: t('يرجى ملء جميع الحقول', 'Please fill in all fields'),
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/notify-message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName,
          email,
          message
        })
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.error || t('حدث خطأ أثناء الإرسال', 'An error occurred while sending'));
      }

      toast({
        title: t('✅ تم إرسال الرسالة بنجاح', '✅ Message Sent Successfully'),
        description: t('شكرًا لتواصلك معنا، سنرد عليك خلال 24 ساعة عمل.', 'Thank you for contacting us. We will respond within 24 business hours.'),
      });

      // Reset form
      setFullName('');
      setEmail('');
      setMessage('');
    } catch (err: any) {
      console.error('Error sending message:', err);
      toast({
        title: t('❌ فشل الإرسال', '❌ Failed to Send'),
        description: err.message || t('يرجى محاولة لاحقًا', 'Please try again later'),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const ContactInfoItem = ({ icon: Icon, label, value, href }: { icon: React.ReactNode; label: string; value: string; href?: string }) => (
    <div className="flex items-start gap-4">
      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center flex-shrink-0 mt-1">
        <div className="text-blue-600">{Icon}</div>
      </div>
      <div className="flex-1">
        <p className="text-sm font-semibold text-slate-600 mb-1">{label}</p>
        {href ? (
          <a href={href} target="_blank" rel="noreferrer" className="text-base text-blue-900 font-medium hover:text-orange-500 transition-colors break-all">
            {value}
          </a>
        ) : (
          <p className="text-base text-blue-900 font-medium break-all">{value}</p>
        )}
      </div>
    </div>
  );

  return (
    <Layout>
      <div className="relative min-h-screen bg-gradient-to-b from-blue-50 via-blue-25 to-white py-12 px-4">
        {/* Animated Wave Background (optional) */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 -right-96 w-96 h-96 bg-blue-200/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-0 -left-96 w-96 h-96 bg-indigo-200/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-6xl font-bold text-blue-900 mb-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
              📞 {t('اتصل بنا', 'Contact Us')}
            </h1>
            <p className="text-xl text-slate-700 max-w-2xl mx-auto" style={{ fontFamily: 'Tajawal, sans-serif', lineHeight: '1.8' }}>
              {t('نسعد بتواصلكم، وسنقوم بالرد خلال 24 ساعة عمل.', 'We are delighted to hear from you. We will respond within 24 business hours.')}
            </p>
          </div>

          {/* Main Content Card */}
          <Card className="bg-gradient-to-br from-blue-50 to-white border border-blue-100 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-0">
              <div className={`grid md:grid-cols-2 gap-0 ${language === 'ar' ? 'flex flex-row-reverse' : ''}`}>
                {/* Section 1: Contact Information */}
                <div className="p-8 md:p-10 border-b md:border-b-0 md:border-l border-blue-100" dir={language === 'ar' ? 'rtl' : 'ltr'}>
                  <h2 className="text-2xl font-bold text-blue-900 mb-8" style={{ fontFamily: 'Cairo, sans-serif' }}>
                    {t('معلومات التواصل', 'Contact Information')}
                  </h2>
                  
                  <div className="space-y-6">
                    <ContactInfoItem
                      icon={<Phone className="w-6 h-6" />}
                      label={t('الهاتف', 'Phone')}
                      value="+964 7776845909"
                      href="tel:+9647776845909"
                    />
                    
                    <ContactInfoItem
                      icon={<Mail className="w-6 h-6" />}
                      label={t('البريد الإلكتروني', 'Email')}
                      value="neomart.space@gmail.com"
                      href="mailto:neomart.space@gmail.com"
                    />
                    
                    <ContactInfoItem
                      icon={<MessageCircle className="w-6 h-6" />}
                      label={t('تليجرام', 'Telegram')}
                      value="t.me/NMAcademic"
                      href="https://t.me/NMAcademic"
                    />

                    <ContactInfoItem
                      icon={<Facebook className="w-6 h-6" />}
                      label={t('فيسبوك', 'Facebook')}
                      value="Neomart.Space"
                      href="https://www.facebook.com/Neomart.Space/"
                    />
                  </div>

                  {/* Info Box */}
                  <div className="mt-8 p-4 bg-blue-100/50 rounded-lg border border-blue-200">
                    <p className="text-sm text-blue-900 font-medium" style={{ fontFamily: 'Tajawal, sans-serif' }}>
                      {t('⏰ وقت الرد: خلال 24 ساعة عمل في أيام العمل (السبت - الخميس).', '⏰ Response time: Within 24 business hours (Saturday - Thursday).')}
                    </p>
                  </div>
                </div>

                {/* Section 2: Contact Form */}
                <div className="p-8 md:p-10" dir={language === 'ar' ? 'rtl' : 'ltr'}>
                  <h2 className="text-2xl font-bold text-blue-900 mb-8" style={{ fontFamily: 'Cairo, sans-serif' }}>
                    {t('أرسل لنا رسالة', 'Send us a Message')}
                  </h2>

                  <form onSubmit={handleSendMessage} className="space-y-6">
                    {/* Full Name */}
                    <div className="space-y-2">
                      <Label htmlFor="fullName" className="text-sm font-semibold text-slate-700">
                        {t('الاسم الكامل', 'Full Name')} *
                      </Label>
                      <Input
                        id="fullName"
                        type="text"
                        placeholder={t('أدخل اسمك الكامل', 'Enter your full name')}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="border-blue-200 focus:border-blue-500 focus:ring-blue-500"
                        disabled={loading}
                        required
                      />
                    </div>

                    {/* Email */}
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-sm font-semibold text-slate-700">
                        {t('البريد الإلكتروني', 'Email')} *
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder={t('أدخل بريدك الإلكتروني', 'Enter your email address')}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="border-blue-200 focus:border-blue-500 focus:ring-blue-500"
                        disabled={loading}
                        required
                      />
                    </div>

                    {/* Message */}
                    <div className="space-y-2">
                      <Label htmlFor="message" className="text-sm font-semibold text-slate-700">
                        {t('الرس��لة', 'Message')} *
                      </Label>
                      <Textarea
                        id="message"
                        placeholder={t('اكتب رسالتك هنا...', 'Write your message here...')}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        rows={5}
                        className="border-blue-200 focus:border-blue-500 focus:ring-blue-500 resize-none"
                        disabled={loading}
                        required
                      />
                    </div>

                    {/* Submit Button */}
                    <Button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 rounded-lg transition-all duration-300 hover:shadow-lg disabled:opacity-75 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <span className="flex items-center gap-2">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          {t('جارٍ الإرسال...', 'Sending...')}
                        </span>
                      ) : (
                        t('إرسال الرسالة', 'Send Message')
                      )}
                    </Button>

                    <p className="text-xs text-slate-500 text-center" style={{ fontFamily: 'Tajawal, sans-serif' }}>
                      {t('سيتم الرد على رسالتك خلال 24 ساعة عمل كحد أقصى.', 'We will respond to your message within 24 business hours maximum.')}
                    </p>
                  </form>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* CTA Section */}
          <div className="mt-12 bg-white rounded-xl shadow-md p-8 border border-blue-100">
            <div className="text-center space-y-6">
              <h3 className="text-2xl font-bold text-blue-900" style={{ fontFamily: 'Cairo, sans-serif' }}>
                {t('هل تفضل التحدث معنا مباشرة؟', 'Prefer to chat directly with us?')}
              </h3>
              <p className="text-slate-700" style={{ fontFamily: 'Tajawal, sans-serif', lineHeight: '1.8' }}>
                {t('يمكنك التواصل معنا عبر تليجرام للحصول على إجابة أسرع.', 'You can contact us via Telegram for a faster response.')}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Link to="/">
                  <Button 
                    variant="outline" 
                    size="lg"
                    className="border-blue-600 text-blue-600 hover:bg-blue-50 font-semibold"
                  >
                    {t('← العودة للصفحة الرئيسية', '← Back to Home')}
                  </Button>
                </Link>
                <a href="https://t.me/UniRes0" target="_blank" rel="noreferrer">
                  <Button
                    size="lg"
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold gap-2"
                  >
                    <MessageCircle className="w-5 h-5" />
                    {t('تحدث عبر التليجرام', 'Chat on Telegram')}
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Contact;
