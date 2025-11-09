import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import { Loader2, Upload, Copy } from 'lucide-react';

const RequestForm = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [step, setStep] = useState<'form' | 'payment'>('form');
  const [orderId, setOrderId] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const cardNumber = '5602120791';

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    level: '',
    university: '',
    department: '',
    topic: '',
    notes: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let attachmentUrl = null;

      // Upload file if provided
      if (file) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('attachments')
          .upload(fileName, file);

        if (uploadError) throw uploadError;
        attachmentUrl = fileName;
      }

      // Insert order
      const { data, error } = await supabase
        .from('research_orders')
        .insert({
          full_name: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          level: formData.level as 'بكالوريوس' | 'ماستير' | 'دكتوراه',
          university: formData.university,
          department: formData.department,
          topic: formData.topic,
          notes: formData.notes || null,
          attachment_url: attachmentUrl,
        })
        .select()
        .single();

      if (error) throw error;

      // Attempt to notify admins via Edge Function (silent)
      (async () => {
        try {
          const resp = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/notify-order`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderId: data.id,
              full_name: formData.fullName,
              email: formData.email,
              phone: formData.phone,
              university: formData.university,
              department: formData.department,
              level: formData.level,
              topic: formData.topic,
              notes: formData.notes,
              attachment_url: attachmentUrl,
            }),
          });

          const json = await resp.json().catch(() => ({}));

          if (resp.ok && json && json.success) {
            toast({
              title: t('تم إرسال الطلب', 'Request Submitted'),
              description: t('🔔 تم إعلام الإدارة عبر تليجرام', '🔔 Admin has been notified via Telegram'),
            });
          } else {
            // non-blocking warning
            toast({
              title: t('تم إرسال الطلب', 'Request Submitted'),
              description: t('تنبيه: لم يتم إعلام الإدارة عبر تلي��رام تلقائيًا', 'Notice: Admin notification via Telegram failed'),
            });
          }
        } catch (err) {
          // silent failure, show small notice
          toast({
            title: t('تم إرسال الطلب', 'Request Submitted'),
            description: t('تنبيه: لم يتم إعلام الإدارة عبر تليجرام تلقائيًا', 'Notice: Admin notification via Telegram failed'),
          });
        }
      })();

      setOrderId(data.id);
      setStep('payment');

      toast({
        title: t('تم حفظ بياناتك', 'Your details are saved'),
        description: t('يرجى متابعة الدفع ورفع الإيصال لإرسال الطلب', 'Please proceed to payment and upload the receipt to submit the request'),
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: t('خطأ', 'Error'),
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const copyCardNumber = () => {
    navigator.clipboard.writeText(cardNumber.replace(/\s/g, ''));
    toast({ title: t('تم النسخ', 'Copied'), description: t('تم نسخ رقم الكارت', 'Card number copied') });
  };

  const handleReceiptSelect = async (f: File) => {
    setFileError(null);
    const validExtensions = ['.png', '.jpg', '.jpeg'];
    const hasValidExtension = validExtensions.some(ext => f.name.toLowerCase().endsWith(ext));
    const validMimeTypes = ['image/png', 'image/jpeg', 'image/jpg'];

    if (!hasValidExtension || !validMimeTypes.includes(f.type)) {
      setFileError(t('⚠️ ملف غير صالح — يرجى رفع صورة PNG أو JPG صالحة.', '⚠️ Invalid file — please upload a valid PNG or JPG image.'));
      setReceipt(null);
      setPreviewUrl(null);
      return;
    }
    const maxSize = 5 * 1024 * 1024;
    if (f.size > maxSize) {
      setFileError(t('⚠️ الملف كبير جدًا — الحد الأقصى 5 ميغابايت.', '⚠️ File too large — max 5 MB.'));
      setReceipt(null);
      setPreviewUrl(null);
      return;
    }
    setReceipt(f);
    const url = URL.createObjectURL(f);
    setPreviewUrl(url);
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId) return;
    if (!receipt) {
      toast({ variant: 'destructive', title: t('خطأ', 'Error'), description: t('يرجى رفع صورة إيصال الدفع', 'Please upload payment receipt') });
      return;
    }

    setUploading(true);
    try {
      const fileExt = receipt.name.split('.').pop();
      const fileName = `${orderId}_${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from('payment_receipts')
        .upload(fileName, receipt, { contentType: 'image/png' });
      if (uploadError) throw uploadError;

      try {
        await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/notify-order`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId }),
        });
      } catch {}

      const { error: updateError } = await supabase
        .from('research_orders')
        .update({ payment_image: fileName })
        .eq('id', orderId);
      if (updateError) throw updateError;

      toast({ title: t('تم إرسال الطلب', 'Request Submitted'), description: t('سنقوم بالتواصل معك قريبًا', 'We will contact you shortly') });
      navigate(`/confirmation?orderId=${orderId}`);
    } catch (err: any) {
      toast({ variant: 'destructive', title: t('خطأ', 'Error'), description: err?.message || String(err) });
    } finally {
      setUploading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl">
              {t('نموذج طلب مساعدة أكاديمية', 'Academic Assistance Request Form')}
            </CardTitle>
            <CardDescription>
              {t('املأ التفاصيل التالية ��نقدم لك الدعم المناسب في إعداد بحثك أو مشروعك العلمي.', 'Fill in the details below so we can provide appropriate support for preparing your research or academic project.')}
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            {step === 'form' ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="fullName">{t('الاسم الكامل', 'Full Name')} *</Label>
                <Input
                  id="fullName"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">{t('البريد الإلكتروني', 'Email')} *</Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">{t('رقم الهاتف', 'Phone Number')} *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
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

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="university">{t('اسم الجامعة', 'University Name')} *</Label>
                  <Input
                    id="university"
                    required
                    value={formData.university}
                    onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="department">{t('الكلية / القسم', 'College / Department')} *</Label>
                  <Input
                    id="department"
                    required
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="topic">{t('عنوان البحث أو الموضوع', 'Research Title or Topic')} *</Label>
                <Input
                  id="topic"
                  required
                  value={formData.topic}
                  onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">{t('ملاحظات أو تفاصيل إضافية', 'Additional Notes or Details')}</Label>
                <Textarea
                  id="notes"
                  rows={4}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder={t('اختياري', 'Optional')}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="file">{t('رفع ملف مرفق (PDF أو DOCX)', 'Upload Attachment (PDF or DOCX)')}</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="file"
                    type="file"
                    accept=".pdf,.docx,.doc"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="cursor-pointer"
                  />
                  <Upload className="w-5 h-5 text-muted-foreground" />
                </div>
                {file && <p className="text-sm text-muted-foreground">{file.name}</p>}
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {t('جارٍ الحفظ...', 'Saving...')}
                  </>
                ) : (
                  t('متابعة للدفع', 'Continue to Payment')
                )}
              </Button>
            </form>
            ) : (
              <form onSubmit={handlePaymentSubmit} className="space-y-8">
                <div className="bg-accent p-6 rounded-lg space-y-4">
                  <h3 className="text-xl font-bold">
                    {t('تعليمات الدفع', 'Payment Instructions')}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {t('يرجى تحويل المبلغ إلى رقم الماستر كارد أدناه، ثم ارفع صورة إيصال الدفع لإرسال الطلب.', 'Please transfer the amount to the MasterCard number below, then upload the payment receipt to submit your request.')}
                  </p>
                  <div className="bg-card p-4 rounded-lg border-2 border-primary space-y-2">
                    <Label className="text-sm text-muted-foreground">
                      {t('رقم الماستر كارد', 'MasterCard Number')}
                    </Label>
                    <div className="flex items-center gap-2">
                      <code className="text-2xl font-bold text-primary tracking-wider flex-1">
                        {cardNumber}
                      </code>
                      <Button type="button" variant="outline" size="sm" onClick={copyCardNumber}>
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="receipt">
                    {t('رفع صورة إيصال الدفع', 'Upload Payment Receipt')} *
                  </Label>
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => { e.preventDefault(); const dropped = e.dataTransfer?.files?.[0]; if (dropped) handleReceiptSelect(dropped); }}
                    className="border-2 border-dashed border-border rounded-lg p-6 flex flex-col items-center gap-3 bg-white"
                    style={{ boxShadow: 'var(--shadow-soft)' }}
                  >
                    <div className="text-4xl">🖼️</div>
                    <div className="text-sm text-muted-foreground">
                      {t('رفع إيصال الدفع (PNG أو JPG)', 'Upload your payment receipt (PNG or JPG)')}
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        id="receipt"
                        type="file"
                        accept=".png,.jpg,.jpeg,image/png,image/jpeg"
                        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleReceiptSelect(f); }}
                        className="cursor-pointer"
                      />
                      <Upload className="w-5 h-5 text-muted-foreground" />
                    </div>

                    {receipt && previewUrl && (
                      <div className="mt-2 w-full flex items-center gap-4">
                        <img src={previewUrl} alt="Receipt preview" className="w-24 h-24 object-contain rounded-md border" />
                        <div className="flex-1 text-right">
                          <div className="font-medium">{receipt.name}</div>
                          <div className="text-sm text-muted-foreground">{(receipt.size / 1024).toFixed(2)} KB</div>
                          {fileError && <div className="text-sm text-destructive mt-2">⚠️ {fileError}</div>}
                        </div>
                      </div>
                    )}
                    {fileError && !previewUrl && <div className="text-sm text-destructive">⚠️ {fileError}</div>}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">{t('فقط إيصالات PNG مقبولة. يرجى التأكد من أن لقطتك تُظهر تفاصيل المعاملة بوضوح.', 'Only PNG receipts are accepted. Please make sure your screenshot clearly shows the transaction details.')}</p>
                </div>

                <Button type="submit" size="lg" className="w-full" disabled={uploading}>
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {t('جارٍ الإرسال...', 'Submitting...')}
                    </>
                  ) : (
                    t('تأكيد الدفع وإرسال الطلب', 'Confirm Payment and Submit')
                  )}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default RequestForm;
