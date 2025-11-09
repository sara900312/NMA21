import { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2 } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';

const Confirmation = () => {
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');
  const shortOrderId = orderId && (orderId.length > 10 ? `${orderId.slice(0,8)}...` : orderId);

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <Card className="text-center">
          <CardHeader>
            <div className="mx-auto w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <CheckCircle2 className="w-12 h-12 text-primary" />
            </div>
            <CardTitle className="text-3xl">
              {t('تم استلام طلبك بنجاح!', 'Your Request Has Been Received Successfully!')}
            </CardTitle>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="bg-accent p-6 rounded-lg space-y-3">
              <p className="text-lg text-muted-foreground">
                {t(
                  'سيتم التواصل معك عبر البريد الإلكتروني قريباً',
                  'We will contact you via email soon'
                )}
              </p>
              
              {orderId && (
                <div className="mt-4 p-4 bg-card rounded-lg border">
                  <p className="text-sm text-muted-foreground mb-2">
                    {t('رقم الطلب', 'Order Number')}
                  </p>
                  <code className="text-sm font-semibold text-primary">{shortOrderId}</code>
                </div>
              )}
            </div>

            <div className="space-y-3 text-muted-foreground">
              <p>{t('يرجى الاحتفاظ برقم الطلب للمتابعة', 'Please keep your order number for tracking')}</p>
              <p>{t('سنقوم بمراجعة طلبك والرد عليك في أقرب وقت', 'We will review your request and respond as soon as possible')}</p>
            </div>

            <Link to="/">
              <Button size="lg" className="w-full md:w-auto">
                {t('عودة إلى الصفحة الرئيسية', 'Return to Home Page')}
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Confirmation;
