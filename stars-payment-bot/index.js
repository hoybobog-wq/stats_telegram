require('dotenv').config();
const { Telegraf } = require('telegraf');

const bot = new Telegraf(process.env.BOT_TOKEN);

// เมื่อผู้ใช้พิมพ์ /start หรือ /buy
bot.command(['start', 'buy'], async (ctx) => {
    try {
        const title = 'บริการโปรโมทกลุ่ม Telegram';
        const description = 'ชำระเงินด้วยดาวเพื่อฝากลงโปรโมทกลุ่มในเทเลแกรม';
        const payload = 'group_promo_' + Date.now(); // ข้อมูลอ้างอิงของออเดอร์
        const providerToken = ''; // สำหรับ Telegram Stars ให้เว้นว่างไว้
        const currency = 'XTR'; // XTR คือหน่วยของ Telegram Stars
        const prices = [{ label: 'ค่าบริการ', amount: 1 }]; // จำนวน 1 ดาว (Telegram Stars ค่า 1 = 1 ดาว)

        await ctx.replyWithInvoice({
            title: title,
            description: description,
            payload: payload,
            provider_token: providerToken,
            currency: currency,
            prices: prices
        });
    } catch (error) {
        console.error('Error sending invoice:', error);
        ctx.reply('เกิดข้อผิดพลาดในการสร้างรายการชำระเงิน กรุณาลองใหม่อีกครั้ง');
    }
});

// จัดการ Event เมื่อผู้ใช้กดยืนยันการชำระเงินในหน้าต่าง Checkout ก่อนการตัดเงินจริง
bot.on('pre_checkout_query', async (ctx) => {
    try {
        // ตอบกลับยืนยันว่าพร้อมให้ตัดเงิน
        await ctx.answerPreCheckoutQuery(true);
    } catch (error) {
        console.error('Error in pre_checkout_query:', error);
        await ctx.answerPreCheckoutQuery(false, 'ขออภัย เกิดข้อผิดพลาด ไม่สามารถดำเนินการชำระเงินได้');
    }
});

// จัดการ Event เมื่อการชำระเงินเสร็จสมบูรณ์
bot.on('successful_payment', async (ctx) => {
    try {
        const paymentInfo = ctx.message.successful_payment;
        console.log('Payment successful:', paymentInfo);
        
        const amount = paymentInfo.total_amount; // จำนวนดาวที่ถูกตัดไป
        
        await ctx.reply(`🎉 ขอบคุณครับ! การชำระเงินจำนวน ${amount} ดาว สำเร็จเรียบร้อยแล้ว

(เดี๋ยวเราจะพัฒนาระบบต่อให้ในอนาคตครับ)`);
    } catch (error) {
        console.error('Error in successful_payment:', error);
    }
});

// เริ่มต้นรันบอท
bot.launch().then(() => {
    console.log('⭐ Stars Payment Bot is running...');
}).catch(err => {
    console.error('Failed to start bot:', err);
});

// เปิดใช้งาน graceful stop
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
