import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const TELEGRAM_BOT_TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN") ?? "";
const TELEGRAM_CHAT_ID = Deno.env.get("TELEGRAM_CHAT_ID") ?? "";

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    let order;

    // If orderId is provided, fetch from database
    if (body.orderId) {
      const { data, error } = await supabase
        .from('research_orders')
        .select('*')
        .eq('id', body.orderId)
        .single();

      if (error) throw error;
      order = data;
    } else {
      // Use data sent directly from form
      order = {
        id: body.orderId || 'N/A',
        full_name: body.full_name,
        email: body.email,
        phone: body.phone,
        university: body.university,
        department: body.department,
        level: body.level,
        topic: body.topic,
        notes: body.notes,
        attachment_url: body.attachment_url,
      };
    }

    // Create Telegram message
    const message = `
📢 *طلب أكاديمي جديد عبر NMAcademic*  

👤 *الاسم:* ${order.full_name}
🎓 *الدرجة:* ${order.level}
🏫 *الجامعة:* ${order.university}
🏢 *القسم:* ${order.department}
📞 *الهاتف:* ${order.phone}
📧 *البريد الإلكتروني:* ${order.email}

📄 *موضوع البحث:* ${order.topic}
🗒️ *ملاحظات:* ${order.notes || '—'}

📅 *تاريخ الطلب:* ${new Date().toLocaleString("ar-IQ")}
📎 *رابط الملف:* ${order.attachment_url || '—'}

#️⃣ *رقم الطلب:* ${order.id}
`;

    // Send to Telegram
    const telegramUrl = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
    const tgResponse = await fetch(telegramUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: message,
        parse_mode: 'Markdown',
      }),
    });

    const tgResult = await tgResponse.json();

    if (!tgResponse.ok) {
      throw new Error(`Telegram Error: ${tgResult.description}`);
    }

    console.log(`✅ Telegram notification sent for order ${order.id}`);

    return new Response(
      JSON.stringify({ success: true, message: 'تم إرسال الإشعار بنجاح' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('❌ Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
