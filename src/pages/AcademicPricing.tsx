import { useEffect, useMemo, useState } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { Search, Clock, Tag, Copy, Upload, Loader2 } from 'lucide-react';

interface AcademicService {
  id: string | number;
  service_name: string;
  description: string | null;
  estimated_duration: string | null;
  price: number;
  discount: number | null;
  notes: string | null;
}

const formatIQD = (value: number, lang: 'ar' | 'en') =>
  new Intl.NumberFormat(lang === 'ar' ? 'ar-IQ' : 'en-IQ', { style: 'currency', currency: 'IQD' }).format(value);

const AcademicPricing = () => {
  const { language, t } = useLanguage();
  const { toast } = useToast();
  const [services, setServices] = useState<AcademicService[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [query, setQuery] = useState<string>('');
  const [showOrder, setShowOrder] = useState<boolean>(false);
  const [selectedService, setSelectedService] = useState<AcademicService | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [file, setFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    university: '',
    department: '',
    level: '',
    topic: '',
    notes: '',
  });
  const [step, setStep] = useState<'form' | 'payment'>('form');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [receiptError, setReceiptError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const cardNumber = '5602120791';

  useEffect(() => {
    let mounted = true;
    const fetchServices = async () => {
      const { data, error } = await supabase
        .from('academic_services')
        .select('*')
        .order('price', { ascending: true });

      if (error) {
        console.error(error);
      }
      if (mounted && data) {
        setServices(data as AcademicService[]);
      }
      if (mounted) setLoading(false);
    };

    fetchServices();
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return services;
    return services.filter((s) =>
      [s.service_name, s.description || '', s.notes || ''].some((field) => field.toLowerCase().includes(q))
    );
  }, [services, query]);

  const handleOrderClick = (service: AcademicService) => {
    setSelectedService(service);
    setShowOrder(true);
    setStep('form');
  };

  const copyCardNumber = () => {
    navigator.clipboard.writeText(cardNumber.replace(/\s/g, ''));
    toast({ title: t('تم النسخ', 'Copied'), description: t('تم نسخ رقم الكارت', 'Card number copied') });
  };

  const handleReceiptSelect = (f: File) => {
    setReceiptError(null);
    const validExtensions = ['.png', '.jpg', '.jpeg'];
    const hasValidExtension = validExtensions.some(ext => f.name.toLowerCase().endsWith(ext));
    const validMimeTypes = ['image/png', 'image/jpeg', 'image/jpg'];

    if (!hasValidExtension || !validMimeTypes.includes(f.type)) {
      setReceiptError(t('⚠️ ملف غير صالح — يرجى رفع صورة PNG أو JPG صالحة.', '⚠️ Invalid file — please upload a valid PNG or JPG image.'));
      setReceiptFile(null);
      setReceiptPreview(null);
      return;
    }
    const maxSize = 5 * 1024 * 1024;
    if (f.size > maxSize) {
      setReceiptError(t('⚠️ الملف كبير جد��ا — الحد الأقصى 5 ميغابايت.', '⚠️ File too large — max 5 MB.'));
      setReceiptFile(null);
      setReceiptPreview(null);
      return;
    }
    setReceiptFile(f);
    const url = URL.createObjectURL(f);
    setReceiptPreview(url);
  };

  const handleNextToPayment = () => {
    const required = ['full_name','email','phone','university','department','level','topic'] as const;
    for (const k of required) {
      if (!String((formData as any)[k] || '').trim()) {
        toast({ variant: 'destructive', title: t('حقول مطلوبة', 'Required fields'), description: t('يرجى تعبئة جميع الحقول المطلوبة', 'Please fill all required fields') });
        return;
      }
    }
    setStep('payment');
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService) return;
    if (!receiptFile) {
      toast({ variant: 'destructive', title: t('خطأ', 'Error'), description: t('يرجى رفع إيصال الدفع (PNG)', 'Please upload payment receipt (PNG)') });
      return;
    }
    setSubmitting(true);
    setUploading(true);
    try {
      let attachmentUrl: string | null = null;
      if (file) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
        const { error: uploadError } = await supabase.storage.from('attachments').upload(fileName, file);
        if (uploadError) throw uploadError;
        attachmentUrl = fileName;
      }

      const rExt = receiptFile.name.split('.').pop();
      const receiptName = `${selectedService.id}_${Date.now()}.${rExt}`;
      const { error: receiptErr } = await supabase.storage
        .from('payment_receipts')
        .upload(receiptName, receiptFile, { contentType: 'image/png' });
      if (receiptErr) throw receiptErr;

      const endpoint = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/notify-order`;
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          attachment_url: attachmentUrl,
          payment_image: receiptName,
          service_id: selectedService.id,
        }),
      });

      const json = await resp.json().catch(() => ({}));
      if (!resp.ok) throw new Error(json?.error || 'Request failed');

      toast({
        title: t('تم إرسال الطلب', 'Request Submitted'),
        description: t('سنقوم بالتواصل معك قريبًا', 'We will contact you shortly'),
      });
      setShowOrder(false);
      setFile(null);
      setReceiptFile(null);
      setReceiptPreview(null);
      setFormData({ full_name: '', email: '', phone: '', university: '', department: '', level: '', topic: '', notes: '' });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: t('خطأ', 'Error'),
        description: error.message || t('تعذر إرسال الطلب', 'Failed to submit request'),
      });
    } finally {
      setUploading(false);
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <section className="py-16 bg-gradient-to-b from-[#eaf2ff] to-white">
        <div className="max-w-6xl mx-auto px-4 space-y-10">
          <header className="text-center space-y-4">
            <h1 className="text-3xl md:text-4xl font-bold">{t('💼 الأسعار والخدمات الأكاديمية', '💼 Academic Pricing & Services')}</h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {t('خدمات احترافية لدعم الباحثين والطلاب بأسعار مناسبة.', 'Professional services for researchers and students at fair prices.')}
            </p>
          </header>

          <div className="max-w-xl mx-auto">
            <div className="relative">
              <Search className="w-5 h-5 absolute top-3.5 right-3 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('ابحث باسم الخدمة أو كلمة مفتاحية', 'Search by service name or keyword')}
                className="pr-10"
              />
            </div>
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6 space-y-4">
                    <div className="h-5 w-2/3 bg-muted rounded" />
                    <div className="h-4 w-full bg-muted rounded" />
                    <div className="h-4 w-5/6 bg-muted rounded" />
                    <div className="h-8 w-1/2 bg-muted rounded" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((s, idx) => {
                const price = Number(s.price) || 0;
                const discount = Number(s.discount || 0);
                const hasDiscount = discount > 0;
                const finalPrice = price - (price * discount) / 100;

                return (
                  <Card key={`${s.service_name}-${idx}`} className="hover:shadow-lg transition-shadow h-full">
                    <CardContent className="p-6 space-y-4 flex flex-col h-full">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-xl font-bold text-foreground">{s.service_name}</h3>
                        {hasDiscount && (
                          <Badge className="bg-[#ff7f00] hover:bg-[#ff7f00] text-white">
                            {t('خصم', 'Discount')} {discount}%
                          </Badge>
                        )}
                      </div>

                      {(() => {
                        const isOnline = (s.service_name || '').includes('تدريب واستشارات بحثية') || /online/i.test(String(s.service_name || ''));
                        const clean = (txt: string) => txt
                          .replace(/\bZoom\b|زووم/gi, '')
                          .replace(/\s*[\/|،]|\s*أو\s*/g, ' ')
                          .replace(/\s{2,}/g, ' ')
                          .trim();
                        const desc = s.description ? (isOnline ? clean(s.description) : s.description) : '';
                        return desc ? (
                          <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
                        ) : null;
                      })()}

                      {s.estimated_duration && (
                        <div className="flex items-center gap-2 text-sm text-foreground/80">
                          <Clock className="w-4 h-4 text-primary" />
                          <span>{t('المدة التقديرية:', 'Estimated duration:')} {s.estimated_duration}</span>
                        </div>
                      )}

                      <div className="pt-2 space-y-1">
                        {hasDiscount ? (
                          <div className="flex items-baseline gap-3">
                            <span className="text-muted-foreground line-through text-sm">
                              {formatIQD(price, language)}
                            </span>
                            <span className="text-2xl font-bold text-[#ff7f00]">
                              {formatIQD(finalPrice, language)}
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-bold text-primary">
                              {formatIQD(price, language)}
                            </span>
                          </div>
                        )}
                      </div>

                      {(() => {
                        const isOnline = (s.service_name || '').includes('تدريب واستشارات بحثية') || /online/i.test(String(s.service_name || ''));
                        const clean = (txt: string) => txt
                          .replace(/\bZoom\b|زووم/gi, '')
                          .replace(/\s*[\/|،]|\s*أو\s*/g, ' ')
                          .replace(/\s{2,}/g, ' ')
                          .trim();
                        const note = s.notes ? (isOnline ? clean(s.notes) : s.notes) : '';
                        return note ? (
                          <div className="flex items-start gap-2 text-sm text-foreground/80">
                            <Tag className="w-4 h-4 text-primary mt-0.5" />
                            <p className="leading-relaxed">{note}</p>
                          </div>
                        ) : null;
                      })()}

                      <Button className="w-full mt-auto" onClick={() => handleOrderClick(s)}>{t('اطلب الآن', 'Order Now')}</Button>
                    </CardContent>
                  </Card>
                );
              })}

              {!filtered.length && (
                <div className="col-span-full text-center text-muted-foreground">
                  {t('لا توجد خدمات مطابقة لبحثك.', 'No services match your search.')}
                </div>
              )}
            </div>
          )}
        </div>

        <Dialog
          open={showOrder}
          onOpenChange={(open) => {
            setShowOrder(open);
            if (!open) {
              setStep('form');
              setReceiptFile(null);
              setReceiptPreview(null);
              setReceiptError(null);
              setFile(null);
            }
          }}
        >
          <DialogContent className="sm:max-w-[640px] max-h-[90vh] overflow-y-auto overscroll-contain">
            <DialogHeader>
              <DialogTitle>{t('طلب خدمة أكاديمية', 'Academic Service Order')}</DialogTitle>
            </DialogHeader>

            {step === 'form' ? (
              <div className="space-y-4 pb-24">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="full_name">{t('الاسم الكامل', 'Full Name')} *</Label>
                    <Input id="full_name" required value={formData.full_name} onChange={(e) => setFormData({ ...formData, full_name: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">{t('البريد الإلكتروني', 'Email')} *</Label>
                    <Input id="email" type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">{t('رقم الهاتف', 'Phone Number')} *</Label>
                    <Input id="phone" type="tel" required value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="level">{t('الدرجة الأكاديمية', 'Academic Level')} *</Label>
                    <Select required value={formData.level} onValueChange={(value) => setFormData({ ...formData, level: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder={t('اختر الدرجة', 'Select Level')} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="بكالوريوس">{t('بكالوريوس', 'Bachelor')}</SelectItem>
                        <SelectItem value="ماجستير">{t('ماجستير', 'Master')}</SelectItem>
                        <SelectItem value="دكتوراه">{t('دكتوراه', 'PhD')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="university">{t('اسم الجامعة', 'University Name')} *</Label>
                    <Input id="university" required value={formData.university} onChange={(e) => setFormData({ ...formData, university: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="department">{t('الكلية / القسم', 'College / Department')} *</Label>
                    <Input id="department" required value={formData.department} onChange={(e) => setFormData({ ...formData, department: e.target.value })} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="topic">{t('موض��ع البحث', 'Research Topic')} *</Label>
                  <Input id="topic" required value={formData.topic} onChange={(e) => setFormData({ ...formData, topic: e.target.value })} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">{t('ملاحظات اختيارية', 'Optional Notes')}</Label>
                  <Textarea id="notes" rows={3} value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="attachment">{t('رفع ملف مرفق (اختياري)', 'Upload Attachment (Optional)')}</Label>
                  <Input id="attachment" type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} className="cursor-pointer" />
                </div>

                <DialogFooter className="sticky bottom-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 pt-4 border-t">
                <Button type="button" onClick={handleNextToPayment} className="w-full">
                    {t('متابعة للدفع', 'Continue to Payment')}
                  </Button>
                </DialogFooter>
              </div>
            ) : (
              <form onSubmit={handleFinalSubmit} className="space-y-6 pb-24">
                <div className="bg-accent p-6 rounded-lg space-y-4">
                  <h3 className="text-xl font-bold">{t('تعليمات الدفع', 'Payment Instructions')}</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {t('يرجى تحويل المبلغ إلى رقم الماستر كارد أدناه، ثم ارفع صورة إيصال الدفع لإرسال الطلب.', 'Please transfer the amount to the MasterCard number below, then upload the payment receipt to submit your request.')}
                  </p>
                  <div className="bg-card p-4 rounded-lg border-2 border-primary space-y-2">
                    <Label className="text-sm text-muted-foreground">{t('رقم الماستر كارد', 'MasterCard Number')}</Label>
                    <div className="flex items-center gap-2">
                      <code className="text-2xl font-bold text-primary tracking-wider flex-1">{cardNumber}</code>
                      <Button type="button" variant="outline" size="sm" onClick={copyCardNumber}>
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="receipt">{t('رفع صورة إيصال الدفع (PNG أو JPG)', 'Upload Payment Receipt (PNG or JPG)')} *</Label>
                  <div className="border-2 border-dashed border-border rounded-lg p-6 flex flex-col items-center gap-3 bg-white" style={{ boxShadow: 'var(--shadow-soft)' }}>
                    <div className="text-4xl">🖼️</div>
                    <div className="text-sm text-muted-foreground">{t('PNG أو JPG — حد 5MB', 'PNG or JPG — max 5MB')}</div>
                    <div className="flex items-center gap-2">
                      <input id="receipt" type="file" accept=".png,.jpg,.jpeg,image/png,image/jpeg" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleReceiptSelect(f); }} className="cursor-pointer" />
                      <Upload className="w-5 h-5 text-muted-foreground" />
                    </div>
                    {receiptFile && receiptPreview && (
                      <div className="mt-2 w-full flex items-center gap-4">
                        <img src={receiptPreview} alt="Receipt preview" className="w-24 h-24 object-contain rounded-md border" />
                        <div className="flex-1 text-right">
                          <div className="font-medium">{receiptFile.name}</div>
                          <div className="text-sm text-muted-foreground">{(receiptFile.size / 1024).toFixed(2)} KB</div>
                          {receiptError && <div className="text-sm text-destructive mt-2">⚠️ {receiptError}</div>}
                        </div>
                      </div>
                    )}
                    {receiptError && !receiptPreview && <div className="text-sm text-destructive">⚠️ {receiptError}</div>}
                  </div>
                </div>

                <DialogFooter className="sticky bottom-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 pt-4 border-t">
                  <Button type="submit" disabled={submitting || uploading} className="w-full">
                    {uploading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {t('جارٍ الإرسال...', 'Submitting...')}
                      </>
                    ) : (
                      t('إرسال الطلب', 'Submit Request')
                    )}
                  </Button>
                </DialogFooter>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </section>
    </Layout>
  );
};

export default AcademicPricing;
