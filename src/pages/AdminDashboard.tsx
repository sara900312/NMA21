import { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import { Eye, Loader2, LogOut, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface Order {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  level: string;
  university: string;
  department: string;
  topic: string;
  notes: string | null;
  attachment_url: string | null;
  payment_image: string | null;
  status: string;
  created_at: string;
}

const AdminDashboard = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    checkAuth();
    fetchOrders();
    
    // Subscribe to realtime changes
    const channel = supabase
      .channel('research_orders_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'research_orders' }, () => {
        fetchOrders();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate('/admin/login');
    }
  };

  const fetchOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('research_orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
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

  const handleStatusChange = async (orderId: string, newStatus: 'قيد المراجعة' | 'مؤكد' | 'مكتمل') => {
    try {
      const { error } = await supabase
        .from('research_orders')
        .update({ status: newStatus })
        .eq('id', orderId);

      if (error) throw error;

      toast({
        title: t('تم التحديث', 'Updated'),
        description: t('تم تحديث حالة الطلب', 'Order status updated'),
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: t('خطأ', 'Error'),
        description: error.message,
      });
    }
  };

  const handleDelete = async (orderId: string) => {
    if (!confirm(t('هل أنت متأكد من حذف هذا الطلب؟', 'Are you sure you want to delete this order?'))) {
      return;
    }

    try {
      const { error } = await supabase
        .from('research_orders')
        .delete()
        .eq('id', orderId);

      if (error) throw error;

      toast({
        title: t('تم الحذف', 'Deleted'),
        description: t('تم حذف الطلب بنجاح', 'Order deleted successfully'),
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: t('خطأ', 'Error'),
        description: error.message,
      });
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/admin/login');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'قيد المراجعة': return 'bg-yellow-500';
      case 'مؤكد': return 'bg-blue-500';
      case 'مكتمل': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getImageUrl = (bucket: string, path: string | null) => {
    if (!path) return null;
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-3xl">
              {t('لوحة تحكم الإدارة', 'Admin Dashboard')}
            </CardTitle>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="w-4 h-4" />
              {t('تسجيل الخروج', 'Logout')}
            </Button>
          </CardHeader>
          
          <CardContent>
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('الاسم', 'Name')}</TableHead>
                    <TableHead>{t('البريد', 'Email')}</TableHead>
                    <TableHead>{t('الهاتف', 'Phone')}</TableHead>
                    <TableHead>{t('الدرجة', 'Level')}</TableHead>
                    <TableHead>{t('الجامعة', 'University')}</TableHead>
                    <TableHead>{t('الموضوع', 'Topic')}</TableHead>
                    <TableHead>{t('الحالة', 'Status')}</TableHead>
                    <TableHead>{t('الإجراءات', 'Actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.full_name}</TableCell>
                      <TableCell>{order.email}</TableCell>
                      <TableCell>{order.phone}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{order.level}</Badge>
                      </TableCell>
                      <TableCell className="max-w-[150px] truncate">{order.university}</TableCell>
                      <TableCell className="max-w-[200px] truncate">{order.topic}</TableCell>
                      <TableCell>
                        <Select
                          value={order.status}
                          onValueChange={(value) => handleStatusChange(order.id, value as 'قيد المراجعة' | 'مؤكد' | 'مكتمل')}
                        >
                          <SelectTrigger className="w-[140px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="قيد المراجعة">
                              <Badge className={getStatusColor('قيد المراجعة')}>
                                {t('قيد المراجعة', 'Under Review')}
                              </Badge>
                            </SelectItem>
                            <SelectItem value="مؤكد">
                              <Badge className={getStatusColor('مؤكد')}>
                                {t('مؤكد', 'Confirmed')}
                              </Badge>
                            </SelectItem>
                            <SelectItem value="مكتمل">
                              <Badge className={getStatusColor('مكتمل')}>
                                {t('مكتمل', 'Completed')}
                              </Badge>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setSelectedOrder(order)}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle>{t('تفاصيل الطلب', 'Order Details')}</DialogTitle>
                                <DialogDescription>
                                  {t('رقم الطلب:', 'Order ID:')} {selectedOrder?.id}
                                </DialogDescription>
                              </DialogHeader>
                              {selectedOrder && (
                                <div className="space-y-4">
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <p className="text-sm text-muted-foreground">{t('الاسم', 'Name')}</p>
                                      <p className="font-medium">{selectedOrder.full_name}</p>
                                    </div>
                                    <div>
                                      <p className="text-sm text-muted-foreground">{t('البريد', 'Email')}</p>
                                      <p className="font-medium">{selectedOrder.email}</p>
                                    </div>
                                    <div>
                                      <p className="text-sm text-muted-foreground">{t('الهاتف', 'Phone')}</p>
                                      <p className="font-medium">{selectedOrder.phone}</p>
                                    </div>
                                    <div>
                                      <p className="text-sm text-muted-foreground">{t('الدرجة', 'Level')}</p>
                                      <p className="font-medium">{selectedOrder.level}</p>
                                    </div>
                                    <div>
                                      <p className="text-sm text-muted-foreground">{t('الجامعة', 'University')}</p>
                                      <p className="font-medium">{selectedOrder.university}</p>
                                    </div>
                                    <div>
                                      <p className="text-sm text-muted-foreground">{t('القسم', 'Department')}</p>
                                      <p className="font-medium">{selectedOrder.department}</p>
                                    </div>
                                  </div>
                                  
                                  <div>
                                    <p className="text-sm text-muted-foreground">{t('الموضوع', 'Topic')}</p>
                                    <p className="font-medium">{selectedOrder.topic}</p>
                                  </div>
                                  
                                  {selectedOrder.notes && (
                                    <div>
                                      <p className="text-sm text-muted-foreground">{t('ملاحظات', 'Notes')}</p>
                                      <p className="font-medium">{selectedOrder.notes}</p>
                                    </div>
                                  )}
                                  
                                  {selectedOrder.payment_image && (
                                    <div>
                                      <p className="text-sm text-muted-foreground mb-2">{t('إيصال الدفع', 'Payment Receipt')}</p>
                                      <img
                                        src={getImageUrl('payment_receipts', selectedOrder.payment_image) || ''}
                                        alt="Payment receipt"
                                        className="max-w-full h-64 object-contain rounded-lg border"
                                      />
                                    </div>
                                  )}
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>
                          
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDelete(order.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            
            {orders.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                {t('لا توجد طلبات حالياً', 'No orders yet')}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default AdminDashboard;