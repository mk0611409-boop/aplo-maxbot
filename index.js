const crypto = require('crypto');
const makeWASocket = require('@whiskeysockets/baileys').default;
const { useMultiFileAuthState, DisconnectReason, Browsers } = require('@whiskeysockets/baileys');
const pino = require('pino');
const db = require('./database.js');

const OWNER_NUMBER = "201131261519"; 
const BOT_NAME = "𝑩𝑶𝑻 𝑨 𝑳 𝑷 𝑶";
const SIGNATURE = "𝑩𝒀 𝑨𝑯𝑴𝑬𝑫";

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info');
    
    // إعداد البوت بدون QR كود (بكود الربط)
    const sock = makeWASocket({ 
        auth: state, 
        printQRInTerminal: false, 
        logger: pino({ level: 'silent' }),
        browser: Browsers.ubuntu("Chrome") 
    });

    if (!sock.authState.creds.registered) {
        console.log(`\n⏳ جاري طلب كود الربط لرقم: ${OWNER_NUMBER}...`);
        try {
            const code = await sock.requestPairingCode(OWNER_NUMBER);
            console.log(`\n====================================`);
            console.log(`🔑 كود الربط بتاعك: ${code}`);
            console.log(`====================================`);
            console.log(`افتح واتساب > الأجهزة المرتبطة > ربط برقم الهاتف، واكتب الكود ده.`);
            console.log(`====================================\n`);
        } catch (err) {
            console.log("❌ فشل طلب كود الربط:", err.message);
        }
    }

    sock.ev.on('creds.update', saveCreds);
    
    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update;
        if (connection === 'close') {
            console.log("⚠️ انقطع الاتصال، جاري المحاولة...");
        } else if (connection === 'open') {
            console.log(`\n✅ ${BOT_NAME} شغال بنجاح!\n👑 Owner: AHMED\n`);
        }
    });

    sock.ev.on('messages.upsert', async ({ messages, type }) => {
        if (type !== 'notify') return;
        const msg = messages[0];
        if (!msg.message || msg.key.fromMe) return;

        const sender = msg.key.remoteJid;
        const text = msg.message.conversation || msg.message.extendedTextMessage?.text || "";
        const cmd = text.toLowerCase().trim().replace('.', '');
        const name = msg.pushName || 'مستخدم';
        
        const user = db.getUser(sender, name);

        if (cmd === 'menu' || cmd === 'اوامر') {
            await sock.sendMessage(sender, { text: `╭━━━〔 ${BOT_NAME} 〕━━━╮\n┃ 👑 Owner: AHMED\n╰━━━━━━━━━━━━━━━━━━━━━━╯\n*『 💰 الاقتصاد 』*\n🔸 .رصيد | .شغل\n\n*『 ⚔️ التحويل 』*\n🔸 .تحويل @ [مبلغ]\n╰━━━━━━━━━━━━━━━━━━━━━━╯\n💥 *${SIGNATURE}*` });
        }
        else if (cmd === 'رصيد' || cmd === 'فلوس') {
            await sock.sendMessage(sender, { text: `💰 *محفظتك يا ${name}*\n💵 كاش: ${user.money} $\n\n${SIGNATURE}` });
        }
        else if (cmd === 'شغل') {
            const earned = Math.floor(Math.random() * 100) + 20;
            db.addMoney(sender, earned);
            await sock.sendMessage(sender, { text: `💼 اشتغلت شغلانة وكسبت ${earned} $\n\n${SIGNATURE}` });
        }
        else if (cmd === 'السلام عليكم') {
            await sock.sendMessage(sender, { text: `وعليكم السلام ورحمة الله 🌸\nأهلاً بك في ${BOT_NAME}.\n\n${SIGNATURE}` });
        }
    });
}
startBot();

// السطر ده عشان البوت ميقفلش في GitHub Actions
setInterval(() => {}, 1000);
