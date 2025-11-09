import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Copy, CreditCard, Loader2, Upload } from 'lucide-react';

const Payment = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');
  
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [fileHash, setFileHash] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [lastUploadTimestamps, setLastUploadTimestamps] = useState<number[]>([]);

  const cardNumber = '5602120791';

  useEffect(() => {
    if (!orderId) {
      navigate('/request');
    }
  }, [orderId, navigate]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Simple client-side rate limiting: max 5 uploads per minute
  const canUpload = () => {
    const now = Date.now();
    const oneMinuteAgo = now - 60_000;
    const recent = lastUploadTimestamps.filter((t) => t > oneMinuteAgo);
    return recent.length < 5;
  };

  const recordUpload = () => {
    setLastUploadTimestamps((prev) => [...prev, Date.now()]);
    // prune old timestamps
    setLastUploadTimestamps((prev) => prev.filter((t) => t > Date.now() - 60_000));
  };

  const handleFileSelect = async (f: File) => {
    setFileError(null);
    setFileHash(null);

    // Basic checks
    const name = f.name || '';
    const validExtensions = ['.png', '.jpg', '.jpeg'];
    const hasValidExtension = validExtensions.some(ext => name.toLowerCase().endsWith(ext));

    if (!hasValidExtension) {
      setFileError(t('⚠️ ملف غير صالح — يرجى رفع صورة PNG أو JPG صالحة.', '⚠️ Invalid file — please upload a valid PNG or JPG image.'))
      setFile(null);
      setPreviewUrl(null);
      return;
    }

    const validMimeTypes = ['image/png', 'image/jpeg', 'image/jpg'];
    if (!validMimeTypes.includes(f.type)) {
      setFileError(t('⚠️ ملف غير صالح — يرجى رفع صورة PNG أو JPG صالحة.', '⚠️ Invalid file — please upload a valid PNG or JPG image.'))
      setFile(null);
      setPreviewUrl(null);
      return;
    }

    const maxSize = 5 * 1024 * 1024; // 5MB
    if (f.size > maxSize) {
      setFileError(t('⚠️ الملف كبير جدًا — الحد الأقصى 5 ميغابايت.', '⚠️ File too large — max 5 MB.'));
      setFile(null);
      setPreviewUrl(null);
      return;
    }

    // Integrity check: try to create image bitmap (will reject on corrupted images)
    try {
      // createImageBitmap is supported in modern browsers
      const bitmap = await createImageBitmap(f as Blob);

      // draw to canvas to ensure pixels readable
      const canvas = document.createElement('canvas');
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('NoCanvasContext');
      ctx.drawImage(bitmap, 0, 0);
      // try to read a pixel
      ctx.getImageData(0, 0, 1, 1);

      // compute SHA-256 hash of file for integrity tracking
      const arrayBuffer = await f.arrayBuffer();
      const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');

      setFile(f);
      const url = URL.createObjectURL(f);
      setPreviewUrl(url);
      setFileHash(hashHex);
      setFileError(null);
    } catch (err) {
      console.error('File validation failed', err);
      setFileError(t('⚠️ ملف غير صالح — يرجى رفع صورة PNG أو JPG صالحة.', '⚠️ Invalid file — please upload a valid PNG or JPG image.'))
      setFile(null);
      setPreviewUrl(null);
      setFileHash(null);
    }
  };

  const copyCardNumber = () => {
    navigator.clipboard.writeText(cardNumber.replace(/\s/g, ''));
    toast({
      title: t('تم النسخ', 'Copied'),
      description: t('تم نسخ رقم الكارت', 'Card number copied'),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!file) {
      toast({
        variant: 'destructive',
        title: t('خطأ', 'Error'),
        description: t('يرجى رفع صورة إيصال الدفع', 'Please upload payment receipt'),
      });
      return;
    }

    setLoading(true);

    try {
      if (!canUpload()) {
        throw new Error(t('⚠️ تم تجاوز حد الرفع مؤقتًا. حاول مرة أخرى لاحقًا.', '⚠️ Upload rate limit exceeded. Try again later.'));
      }

      setUploading(true);

      // Upload receipt
      const fileExt = file.name.split('.').pop();
      const timestamp = Date.now();
      const fileName = `${orderId}_${timestamp}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('payment_receipts')
        .upload(fileName, file, { contentType: 'image/png' });

      if (uploadError) throw uploadError;

      // Attempt to store metadata (best-effort; fallback to minimal update if schema differs)
      const metadata = {
        fileName,
        fileSize: file.size,
        uploadTime: new Date().toISOString(),
        hash: fileHash,
      } as any;

      // First try to update with payment_meta
      let updateError = null;
      try {
        const res = await supabase
          .from('research_orders')
          .update({ payment_image: fileName, payment_meta: metadata })
          .eq('id', orderId);

        if (res.error) updateError = res.error;
      } catch (err) {
        updateError = err as any;
      }

      // If schema doesn't allow payment_meta, fallback to update only payment_image
      if (updateError) {
        const { error: fallbackError } = await supabase
          .from('research_orders')
          .update({ payment_image: fileName })
          .eq('id', orderId);

        if (fallbackError) throw fallbackError;
      }

      recordUpload();
      navigate(`/confirmation?orderId=${orderId}`);

      toast({
        title: t('تم التأكيد', 'Confirmed'),
        description: t('تم تأكيد الدفع بنجاح', 'Payment confirmed successfully'),
      });
    } catch (error: any) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: t('خطأ', 'Error'),
        description: error.message || String(error),
      });
    } finally {
      setUploading(false);
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl flex items-center gap-2">
              <CreditCard className="w-8 h-8" />
              {t('تأكيد طلب المساعدة الأكاديمية', 'Confirm Academic Assistance Request')}
            </CardTitle>
            <CardDescription>
              {t('يرجى إكمال عملية الدفع لتأكيد طلب المساعدة الأكاديمية', 'Please complete payment to confirm your assistance request')}
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-8">
            <div className="bg-accent p-6 rounded-lg space-y-4">
              <h3 className="text-xl font-bold">
                {t('تعليمات الدفع', 'Payment Instructions')}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {t(
                  'يرجى دفع رسوم خدمة المساعدة الأكاديمية قدرها 5000 دينار عراقي إلى رقم الماستر كارد أدناه لتأكيد طلبك.',
                  'Please pay the academic assistance service fee of 5000 Iraqi Dinars to the MasterCard number below to confirm your order.'
                )}
              </p>
              
              <div className="bg-card p-4 rounded-lg border-2 border-primary space-y-2">
                <Label className="text-sm text-muted-foreground">
                  {t('رقم الماستر كارد', 'MasterCard Number')}
                </Label>
                <div className="flex items-center gap-2">
                  <code className="text-2xl font-bold text-primary tracking-wider flex-1">
                    {cardNumber}
                  </code>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={copyCardNumber}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="receipt">
                  {t('رفع صورة إيصا�� الدفع', 'Upload Payment Receipt')} *
                </Label>

                {/* Drag & Drop + File Input (PNG only) */}
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const dropped = e.dataTransfer?.files?.[0];
                    if (dropped) handleFileSelect(dropped);
                  }}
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
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleFileSelect(f);
                      }}
                      className="cursor-pointer"
                    />
                    <Upload className="w-5 h-5 text-muted-foreground" />
                  </div>

                  {file && previewUrl && (
                    <div className="mt-2 w-full flex items-center gap-4">
                      <img src={previewUrl} alt="Receipt preview" className="w-24 h-24 object-contain rounded-md border" />
                      <div className="flex-1 text-right">
                        <div className="font-medium">{file.name}</div>
                        <div className="text-sm text-muted-foreground">{(file.size / 1024).toFixed(2)} KB</div>
                        {fileError && <div className="text-sm text-destructive mt-2">⚠️ {fileError}</div>}
                      </div>
                    </div>
                  )}
                </div>

                {/* Info note */}
                <p className="text-xs text-muted-foreground mt-2">{t('إيصالات PNG و JPG مقبولة. يرجى التأكد من أن لقطتك تُظهر تفاصيل المعاملة بوضوح.', 'PNG and JPG receipts are accepted. Please make sure your screenshot clearly shows the transaction details.')}</p>
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={loading || uploading}>
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {t('جارٍ رفع الإيصال...', 'Uploading receipt...')}
                  </>
                ) : (
                  t('تأكيد الدفع', 'Confirm Payment')
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Payment;
