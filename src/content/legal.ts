/**
 * Privacy policy and booking terms (English + Urdu).
 * Plain-language starting point written for this workshop: have it reviewed before relying on it.
 */
type LegalDoc = {
  title: string;
  updated: string;
  intro: string;
  sections: { h: string; p: string[] }[];
};

export const legal: Record<"en" | "ur", { privacy: LegalDoc; terms: LegalDoc }> = {
  en: {
    privacy: {
      title: "Privacy Policy",
      updated: "Last updated: 9 December 2026",
      intro:
        "This policy explains what information Auto Repair Shop (Sector E-9, Phase 7, Hayatabad, Peshawar) collects when you use this website, why, and what you can ask us to do with it.",
      sections: [
        {
          h: "What we collect",
          p: [
            "When you book online: your mobile number (used to sign in), your name, your car's make and model, the service and time you choose, any notes you write, and your email address if you give it.",
            "When you book on WhatsApp: nothing is stored on this website. Your message goes straight to our WhatsApp.",
            "Like any website, our hosting provider keeps basic technical logs (such as pages visited and approximate location) for security.",
          ],
        },
        {
          h: "Why we use it",
          p: [
            "Only to manage your booking: to hold your time slot, send you confirmation and reminder messages by SMS or email, contact you about your car, and keep a record of work done.",
            "We do not sell your information and we do not send you advertising.",
          ],
        },
        {
          h: "Who handles it for us",
          p: [
            "Bookings are stored with Supabase (database servers in Mumbai, India). The website is hosted by Netlify. SMS and email confirmations are sent through our messaging providers. Each of them only processes the data needed to provide their service.",
            "The map on our contact section is provided by Google Maps, which may set its own cookies when it loads.",
          ],
        },
        {
          h: "Cookies",
          p: [
            "We only use a cookie to keep you signed in to your account. There are no advertising or tracking cookies.",
          ],
        },
        {
          h: "How long we keep it",
          p: [
            "Booking records are kept for up to 3 years so we have a history of work on your car. Login codes are deleted within a day. You can ask us to delete your account and bookings at any time.",
          ],
        },
        {
          h: "Your choices",
          p: [
            "To see, correct or delete your information, call or WhatsApp us on 0311 1797161. We will reply within 7 days.",
          ],
        },
      ],
    },
    terms: {
      title: "Booking Terms",
      updated: "Last updated: 9 December 2026",
      intro: "These terms apply to bookings made on this website. By booking you agree to them.",
      sections: [
        {
          h: "Your booking",
          p: [
            "A booking reserves a time for us to receive and inspect your car. It is not a fixed price or a promise that all work will be finished that day.",
            "Please arrive on time. If you are more than 30 minutes late we may need to move you to the next free time.",
          ],
        },
        {
          h: "Price and approval",
          p: [
            "After inspecting the car we will explain the problem and give you an estimate. We start paid work only after you approve it. If we find more work is needed, we will ask you first.",
          ],
        },
        {
          h: "Changing or cancelling",
          p: [
            "You can cancel an upcoming booking from My Bookings, or by calling or messaging us on 0311 1797161.",
            "If you cannot come, please cancel so another customer can use the time. Repeated no-shows may mean we ask for a deposit for future online bookings.",
          ],
        },
        {
          h: "Deposits (when shown)",
          p: [
            "Some bookings may ask for a small deposit through Easypaisa to hold the time. The deposit is taken off your final bill.",
            "If you cancel at least 24 hours before your booking, the deposit is refunded in full. Cancellations within 24 hours or no-shows may lose the deposit. If we cancel, you always get the full deposit back.",
          ],
        },
        {
          h: "Your car and belongings",
          p: [
            "Please remove valuables from the car. We take care of your car while it is with us; tell us at drop-off about any existing damage so we can note it.",
            "Cars should be collected within 2 days of us telling you the work is done.",
          ],
        },
        {
          h: "Contact",
          p: ["Auto Repair Shop, Sector E-9, Phase 7, Hayatabad, Peshawar. Phone and WhatsApp: 0311 1797161."],
        },
      ],
    },
  },
  ur: {
    privacy: {
      title: "پرائیویسی پالیسی",
      updated: "آخری اپڈیٹ: 9 دسمبر 2026",
      intro:
        "یہ پالیسی بتاتی ہے کہ آٹو ریپیئر شاپ (سیکٹر ای-9، فیز 7، حیات آباد، پشاور) اس ویب سائٹ کے استعمال پر کون سی معلومات جمع کرتی ہے، کیوں، اور آپ ہم سے ان کے بارے میں کیا کہہ سکتے ہیں۔",
      sections: [
        {
          h: "ہم کیا جمع کرتے ہیں",
          p: [
            "آن لائن بکنگ پر: آپ کا موبائل نمبر (لاگ اِن کے لیے)، نام، گاڑی کی کمپنی اور ماڈل، منتخب سروس اور وقت، آپ کے لکھے ہوئے نوٹ، اور ای میل اگر آپ دیں۔",
            "واٹس ایپ بکنگ پر: اس ویب سائٹ پر کچھ محفوظ نہیں ہوتا۔ آپ کا پیغام سیدھا ہمارے واٹس ایپ پر آتا ہے۔",
            "ہر ویب سائٹ کی طرح، ہماری ہوسٹنگ کمپنی حفاظت کے لیے بنیادی تکنیکی ریکارڈ (جیسے دیکھے گئے صفحات اور اندازاً مقام) رکھتی ہے۔",
          ],
        },
        {
          h: "ہم اسے کیوں استعمال کرتے ہیں",
          p: [
            "صرف آپ کی بکنگ کے لیے: وقت محفوظ کرنے، SMS یا ای میل پر تصدیق اور یاد دہانی بھیجنے، گاڑی کے بارے میں آپ سے رابطہ کرنے، اور کیے گئے کام کا ریکارڈ رکھنے کے لیے۔",
            "ہم آپ کی معلومات فروخت نہیں کرتے اور نہ ہی آپ کو اشتہارات بھیجتے ہیں۔",
          ],
        },
        {
          h: "ہماری طرف سے کون سنبھالتا ہے",
          p: [
            "بکنگز Supabase پر محفوظ ہوتی ہیں (ڈیٹابیس سرورز ممبئی، بھارت میں)۔ ویب سائٹ Netlify پر ہے۔ SMS اور ای میل ہمارے میسجنگ فراہم کنندگان کے ذریعے جاتے ہیں۔ ہر ایک صرف وہی معلومات استعمال کرتا ہے جو اس کی سروس کے لیے ضروری ہے۔",
            "رابطہ سیکشن کا نقشہ Google Maps فراہم کرتا ہے، جو لوڈ ہوتے وقت اپنی کوکیز رکھ سکتا ہے۔",
          ],
        },
        {
          h: "کوکیز",
          p: ["ہم صرف ایک کوکی استعمال کرتے ہیں تاکہ آپ اپنے اکاؤنٹ میں لاگ اِن رہیں۔ کوئی اشتہاری یا ٹریکنگ کوکی نہیں۔"],
        },
        {
          h: "ہم کب تک رکھتے ہیں",
          p: [
            "بکنگ کا ریکارڈ زیادہ سے زیادہ 3 سال تک رکھا جاتا ہے تاکہ آپ کی گاڑی پر ہونے والے کام کی تاریخ موجود رہے۔ لاگ اِن کوڈ ایک دن کے اندر حذف ہو جاتے ہیں۔ آپ کسی بھی وقت اپنا اکاؤنٹ اور بکنگز حذف کروا سکتے ہیں۔",
          ],
        },
        {
          h: "آپ کے اختیارات",
          p: ["اپنی معلومات دیکھنے، درست کرنے یا حذف کروانے کے لیے ہمیں 0311 1797161 پر کال یا واٹس ایپ کریں۔ ہم 7 دن کے اندر جواب دیں گے۔"],
        },
      ],
    },
    terms: {
      title: "بکنگ کی شرائط",
      updated: "آخری اپڈیٹ: 9 دسمبر 2026",
      intro: "یہ شرائط اس ویب سائٹ پر کی گئی بکنگز پر لاگو ہوتی ہیں۔ بکنگ کر کے آپ ان سے اتفاق کرتے ہیں۔",
      sections: [
        {
          h: "آپ کی بکنگ",
          p: [
            "بکنگ کا مطلب ہے کہ ہم اس وقت آپ کی گاڑی وصول کر کے چیک کریں گے۔ یہ کوئی طے شدہ قیمت یا اسی دن تمام کام مکمل ہونے کا وعدہ نہیں۔",
            "براہِ کرم وقت پر آئیں۔ 30 منٹ سے زیادہ تاخیر پر ہمیں آپ کو اگلے خالی وقت پر منتقل کرنا پڑ سکتا ہے۔",
          ],
        },
        {
          h: "قیمت اور منظوری",
          p: ["گاڑی چیک کرنے کے بعد ہم مسئلہ سمجھائیں گے اور تخمینہ دیں گے۔ آپ کی منظوری کے بعد ہی ادائیگی والا کام شروع ہوگا۔ اگر مزید کام کی ضرورت ہو تو ہم پہلے آپ سے پوچھیں گے۔"],
        },
        {
          h: "تبدیلی یا منسوخی",
          p: [
            "آپ آنے والی بکنگ \"میری بکنگز\" سے، یا 0311 1797161 پر کال/پیغام کر کے منسوخ کر سکتے ہیں۔",
            "اگر آپ نہ آ سکیں تو براہِ کرم منسوخ کر دیں تاکہ کوئی اور کسٹمر وہ وقت لے سکے۔ بار بار نہ آنے کی صورت میں آئندہ آن لائن بکنگ کے لیے ڈپازٹ مانگا جا سکتا ہے۔",
          ],
        },
        {
          h: "ڈپازٹ (جب دکھایا جائے)",
          p: [
            "کچھ بکنگز پر وقت محفوظ کرنے کے لیے Easypaisa کے ذریعے معمولی ڈپازٹ لیا جا سکتا ہے۔ یہ ڈپازٹ آپ کے آخری بل سے منہا کر دیا جاتا ہے۔",
            "بکنگ سے کم از کم 24 گھنٹے پہلے منسوخ کرنے پر پورا ڈپازٹ واپس ہوگا۔ 24 گھنٹے کے اندر منسوخی یا نہ آنے پر ڈپازٹ ضبط ہو سکتا ہے۔ اگر ہم منسوخ کریں تو پورا ڈپازٹ ہمیشہ واپس ہوگا۔",
          ],
        },
        {
          h: "آپ کی گاڑی اور سامان",
          p: [
            "براہِ کرم قیمتی اشیاء گاڑی سے نکال لیں۔ گاڑی ہمارے پاس ہونے تک ہم اس کا خیال رکھتے ہیں؛ پہلے سے موجود نقصان کا ذکر گاڑی چھوڑتے وقت کر دیں تاکہ ہم اسے نوٹ کر لیں۔",
            "کام مکمل ہونے کی اطلاع کے بعد 2 دن کے اندر گاڑی لے جائیں۔",
          ],
        },
        {
          h: "رابطہ",
          p: ["آٹو ریپیئر شاپ، سیکٹر ای-9، فیز 7، حیات آباد، پشاور۔ فون اور واٹس ایپ: 0311 1797161۔"],
        },
      ],
    },
  },
};
