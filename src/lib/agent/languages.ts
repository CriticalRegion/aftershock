// Per-language opening lines for the roll-call agent.
// The set covers regions hit hardest by disasters; every code is accepted by ElevenLabs agents.
// Translations are NOT checked by native speakers yet.
import type { Lang } from '@contracts/types'

export const LANG_NAME: Record<Lang, string> = {
  en: 'English', bn: 'Bengali', tr: 'Turkish', pl: 'Polish', so: 'Somali', es: 'Spanish',
  ar: 'Arabic', pt: 'Portuguese', fr: 'French', zh: 'Mandarin Chinese', ja: 'Japanese', hi: 'Hindi', ur: 'Urdu', ne: 'Nepali', id: 'Indonesian', fil: 'Filipino', vi: 'Vietnamese', th: 'Thai', my: 'Burmese', ms: 'Malay', ta: 'Tamil', fa: 'Persian', ps: 'Pashto', sw: 'Swahili', am: 'Amharic',
}

// The demo plan uses one of these for the live judge call.
export const DEMO_LANGS: Lang[] = ['ar', 'bn', 'tr', 'pl']

const OPENERS: Record<Lang, (name: string, warden: string) => string> = {
  en: (n, w) => `Hello ${n}, this is an automated call on behalf of ${w}, your building warden, after the earthquake. Are you safe?`,
  es: (n, w) => `Hola ${n}, esta es una llamada automática de parte de ${w}, la persona responsable de su edificio, después del terremoto. ¿Está a salvo?`,
  tr: (n, w) => `Merhaba ${n}, depremden sonra bina sorumlunuz ${w} adına yapılan otomatik bir arama. Güvende misiniz?`,
  pl: (n, w) => `Dzień dobry, ${n}. To automatyczne połączenie w imieniu ${w}, opiekuna Państwa budynku, po trzęsieniu ziemi. Czy są Państwo bezpieczni?`,
  bn: (n, w) => `হ্যালো ${n}, ভূমিকম্পের পরে আপনার বিল্ডিংয়ের ওয়ার্ডেন ${w}-এর পক্ষ থেকে এটি একটি স্বয়ংক্রিয় কল। আপনি কি নিরাপদ আছেন?`,
  so: (n, w) => `Salaan ${n}, kani waa wac toos ah oo laga soo diray ${w}, masuulka dhismahaaga, dhulgariirka kadib. Ma nabad baad tahay?`,
  ar: (n, w) => `مرحبًا ${n}، هذه مكالمة آلية نيابةً عن ${w}، مسؤول المبنى، بعد الزلزال. هل أنت بأمان؟`,
  pt: (n, w) => `Olá ${n}, esta é uma chamada automática em nome de ${w}, responsável pelo seu prédio, depois do terremoto. Você está em segurança?`,
  fr: (n, w) => `Bonjour ${n}, ceci est un appel automatique de la part de ${w}, responsable de votre immeuble, après le séisme. Êtes-vous en sécurité ?`,
  zh: (n, w) => `${n}您好，这是地震后代表楼栋管理员${w}拨打的自动电话。您现在安全吗？`,
  ja: (n, w) => `${n}さん、こんにちは。地震の後、建物の管理担当の${w}に代わって自動音声でお電話しています。ご無事ですか。`,
  hi: (n, w) => `नमस्ते ${n}, भूकंप के बाद आपकी इमारत के वार्डन ${w} की ओर से यह एक स्वचालित कॉल है। क्या आप सुरक्षित हैं?`,
  ur: (n, w) => `ہیلو ${n}، زلزلے کے بعد آپ کی عمارت کے وارڈن ${w} کی طرف سے یہ ایک خودکار کال ہے۔ کیا آپ محفوظ ہیں؟`,
  ne: (n, w) => `नमस्ते ${n}, भूकम्पपछि तपाईंको भवनका वार्डेन ${w} को तर्फबाट यो स्वचालित कल हो। के तपाईं सुरक्षित हुनुहुन्छ?`,
  id: (n, w) => `Halo ${n}, ini panggilan otomatis atas nama ${w}, penanggung jawab gedung Anda, setelah gempa. Apakah Anda aman?`,
  fil: (n, w) => `Hello ${n}, awtomatikong tawag ito sa ngalan ni ${w}, ang tagapangasiwa ng inyong gusali, pagkatapos ng lindol. Ligtas ka ba?`,
  vi: (n, w) => `Xin chào ${n}, đây là cuộc gọi tự động thay mặt ${w}, người quản lý tòa nhà của bạn, sau trận động đất. Bạn có an toàn không?`,
  th: (n, w) => `สวัสดี ${n} นี่คือสายอัตโนมัติในนามของ ${w} ผู้ดูแลอาคารของคุณ หลังเกิดแผ่นดินไหว คุณปลอดภัยไหม`,
  my: (n, w) => `မင်္ဂလာပါ ${n}၊ ငလျင်လှုပ်ပြီးနောက် သင့်အဆောက်အအုံ တာဝန်ခံ ${w} ကိုယ်စား အလိုအလျောက် ဖုန်းခေါ်ဆိုမှု ဖြစ်ပါတယ်။ ဘေးကင်းရဲ့လား။`,
  ms: (n, w) => `Helo ${n}, ini panggilan automatik bagi pihak ${w}, warden bangunan anda, selepas gempa bumi. Adakah anda selamat?`,
  ta: (n, w) => `வணக்கம் ${n}, நிலநடுக்கத்துக்குப் பிறகு உங்கள் கட்டடப் பொறுப்பாளர் ${w} சார்பில் இது ஒரு தானியங்கி அழைப்பு. நீங்கள் பாதுகாப்பாக இருக்கிறீர்களா?`,
  fa: (n, w) => `سلام ${n}، این تماس خودکار از طرف ${w}، مسئول ساختمان شما، پس از زمین‌لرزه است. آیا در امان هستید؟`,
  ps: (n, w) => `سلام ${n}، دا د زلزلې وروسته ستاسو د ودانۍ د مسؤل ${w} له خوا اتومات زنګ دی. ایا تاسو خوندي یاست؟`,
  sw: (n, w) => `Habari ${n}, hii ni simu ya kiotomatiki kwa niaba ya ${w}, msimamizi wa jengo lako, baada ya tetemeko la ardhi. Je, uko salama?`,
  am: (n, w) => `ሰላም ${n}፣ ከመሬት መንቀጥቀጡ በኋላ የሕንፃዎ ኃላፊ ${w}ን በመወከል የተደረገ አውቶማቲክ ጥሪ ነው። ደህና ነዎት?`,
}

// Opening line of the acknowledgement call. It ends on a question so the caller answers
// before the agent reads the details. Same caveat: not checked by native speakers.
const ACK_OPENERS: Record<Lang, (name: string, warden: string) => string> = {
  en: (n, w) => `Hello ${n}, this is an automated call on behalf of ${w}, your building warden. A place to stay has been arranged for you. Can you listen to the details now?`,
  es: (n, w) => `Hola ${n}, esta es una llamada automática de parte de ${w}, la persona responsable de su edificio. Se ha organizado un lugar donde puede alojarse. ¿Puede escuchar los detalles ahora?`,
  tr: (n, w) => `Merhaba ${n}, bina sorumlunuz ${w} adına yapılan otomatik bir arama. Sizin için kalacak bir yer ayarlandı. Ayrıntıları şimdi dinleyebilir misiniz?`,
  pl: (n, w) => `Dzień dobry, ${n}. To automatyczne połączenie w imieniu ${w}, opiekuna Państwa budynku. Zorganizowano dla Państwa miejsce noclegu. Czy mogą Państwo teraz wysłuchać szczegółów?`,
  bn: (n, w) => `হ্যালো ${n}, আপনার বিল্ডিংয়ের ওয়ার্ডেন ${w}-এর পক্ষ থেকে এটি একটি স্বয়ংক্রিয় কল। আপনার থাকার একটি জায়গার ব্যবস্থা করা হয়েছে। আপনি কি এখন বিস্তারিত শুনতে পারবেন?`,
  so: (n, w) => `Salaan ${n}, kani waa wac toos ah oo laga soo diray ${w}, masuulka dhismahaaga. Meel aad ku nagaato ayaa laguu diyaariyey. Hadda ma dhegeysan kartaa faahfaahinta?`,
  ar: (n, w) => `مرحبًا ${n}، هذه مكالمة آلية نيابةً عن ${w}، مسؤول المبنى. تم ترتيب مكان لإقامتك. هل يمكنك الاستماع إلى التفاصيل الآن؟`,
  pt: (n, w) => `Olá ${n}, esta é uma chamada automática em nome de ${w}, responsável pelo seu prédio. Foi arranjado um lugar para você ficar. Pode ouvir os detalhes agora?`,
  fr: (n, w) => `Bonjour ${n}, ceci est un appel automatique de la part de ${w}, responsable de votre immeuble. Un hébergement a été organisé pour vous. Pouvez-vous écouter les détails maintenant ?`,
  zh: (n, w) => `${n}您好，这是代表楼栋管理员${w}拨打的自动电话。已经为您安排了住处。您现在方便听详细信息吗？`,
  ja: (n, w) => `${n}さん、こんにちは。建物の管理担当の${w}に代わって自動音声でお電話しています。滞在先が手配されました。今、詳しい内容を聞けますか。`,
  hi: (n, w) => `नमस्ते ${n}, आपकी इमारत के वार्डन ${w} की ओर से यह एक स्वचालित कॉल है। आपके ठहरने की जगह का इंतज़ाम हो गया है। क्या आप अभी जानकारी सुन सकते हैं?`,
  ur: (n, w) => `ہیلو ${n}، آپ کی عمارت کے وارڈن ${w} کی طرف سے یہ ایک خودکار کال ہے۔ آپ کے ٹھہرنے کی جگہ کا انتظام ہو گیا ہے۔ کیا آپ ابھی تفصیل سن سکتے ہیں؟`,
  ne: (n, w) => `नमस्ते ${n}, तपाईंको भवनका वार्डेन ${w} को तर्फबाट यो स्वचालित कल हो। तपाईं बस्ने ठाउँको व्यवस्था भएको छ। के तपाईं अहिले विवरण सुन्न सक्नुहुन्छ?`,
  id: (n, w) => `Halo ${n}, ini panggilan otomatis atas nama ${w}, penanggung jawab gedung Anda. Tempat menginap sudah disiapkan untuk Anda. Bisakah Anda mendengarkan rinciannya sekarang?`,
  fil: (n, w) => `Hello ${n}, awtomatikong tawag ito sa ngalan ni ${w}, ang tagapangasiwa ng inyong gusali. May naihanda nang matutuluyan para sa iyo. Maaari mo bang pakinggan ang mga detalye ngayon?`,
  vi: (n, w) => `Xin chào ${n}, đây là cuộc gọi tự động thay mặt ${w}, người quản lý tòa nhà của bạn. Chỗ ở cho bạn đã được sắp xếp. Bây giờ bạn có thể nghe thông tin chi tiết không?`,
  th: (n, w) => `สวัสดี ${n} นี่คือสายอัตโนมัติในนามของ ${w} ผู้ดูแลอาคารของคุณ ได้จัดที่พักให้คุณแล้ว ตอนนี้คุณฟังรายละเอียดได้ไหม`,
  my: (n, w) => `မင်္ဂလာပါ ${n}၊ သင့်အဆောက်အအုံ တာဝန်ခံ ${w} ကိုယ်စား အလိုအလျောက် ဖုန်းခေါ်ဆိုမှု ဖြစ်ပါတယ်။ သင်နေရန် နေရာ စီစဉ်ပြီးပါပြီ။ အသေးစိတ်ကို အခု နားထောင်နိုင်မလား။`,
  ms: (n, w) => `Helo ${n}, ini panggilan automatik bagi pihak ${w}, warden bangunan anda. Tempat tinggal telah disediakan untuk anda. Bolehkah anda mendengar butirannya sekarang?`,
  ta: (n, w) => `வணக்கம் ${n}, உங்கள் கட்டடப் பொறுப்பாளர் ${w} சார்பில் இது ஒரு தானியங்கி அழைப்பு. நீங்கள் தங்குவதற்கு இடம் ஏற்பாடு செய்யப்பட்டுள்ளது. விவரங்களை இப்போது கேட்க முடியுமா?`,
  fa: (n, w) => `سلام ${n}، این تماس خودکار از طرف ${w}، مسئول ساختمان شما است. محلی برای اقامت شما آماده شده است. آیا اکنون می‌توانید جزئیات را بشنوید؟`,
  ps: (n, w) => `سلام ${n}، دا ستاسو د ودانۍ د مسؤل ${w} له خوا اتومات زنګ دی. ستاسو لپاره د اوسېدو ځای برابر شوی دی. ایا اوس تفصیل اورېدلی شئ؟`,
  sw: (n, w) => `Habari ${n}, hii ni simu ya kiotomatiki kwa niaba ya ${w}, msimamizi wa jengo lako. Mahali pa wewe kukaa pamepangwa. Je, unaweza kusikiliza maelezo sasa?`,
  am: (n, w) => `ሰላም ${n}፣ የሕንፃዎ ኃላፊ ${w}ን በመወከል የተደረገ አውቶማቲክ ጥሪ ነው። የሚያርፉበት ቦታ ተዘጋጅቷል። ዝርዝሩን አሁን መስማት ይችላሉ?`,
}

// Opening line of the relative call: someone looking for a family member. Names no resident.
// Same caveat: not checked by native speakers.
const RELATIVE_OPENERS: Record<Lang, (warden: string) => string> = {
  en: (w) => `Hello, this is an automated family line on behalf of ${w}, a building warden, after the earthquake. Who are you looking for?`,
  es: (w) => `Hola, esta es una línea automática para familiares, de parte de ${w}, responsable de un edificio, después del terremoto. ¿A quién está buscando?`,
  tr: (w) => `Merhaba, deprem sonrasında bina sorumlusu ${w} adına çalışan otomatik aile hattı. Kimi arıyorsunuz?`,
  pl: (w) => `Dzień dobry. To automatyczna linia dla rodzin w imieniu ${w}, opiekuna budynku, po trzęsieniu ziemi. Kogo Państwo szukają?`,
  bn: (w) => `হ্যালো, ভূমিকম্পের পরে বিল্ডিংয়ের ওয়ার্ডেন ${w}-এর পক্ষ থেকে এটি পরিবারের জন্য একটি স্বয়ংক্রিয় লাইন। আপনি কাকে খুঁজছেন?`,
  so: (w) => `Salaan, kani waa khadka tooska ah ee qoysaska, oo ka socda ${w}, masuulka dhismaha, dhulgariirka kadib. Yaad raadinaysaa?`,
  ar: (w) => `مرحبًا، هذا خط آلي للعائلات نيابةً عن ${w}، مسؤول المبنى، بعد الزلزال. عمّن تبحث؟`,
  pt: (w) => `Olá, esta é uma linha automática para famílias em nome de ${w}, responsável por um prédio, depois do terremoto. Quem você está procurando?`,
  fr: (w) => `Bonjour, ceci est une ligne automatique pour les familles, de la part de ${w}, responsable d’immeuble, après le séisme. Qui recherchez-vous ?`,
  zh: (w) => `您好，这是地震后代表楼栋管理员${w}开设的家属自动电话专线。请问您在找谁？`,
  ja: (w) => `こんにちは。地震の後、建物の管理担当の${w}に代わって対応する、ご家族向けの自動音声窓口です。どなたをお探しですか。`,
  hi: (w) => `नमस्ते, भूकंप के बाद इमारत के वार्डन ${w} की ओर से यह परिवारों के लिए एक स्वचालित लाइन है। आप किसे खोज रहे हैं?`,
  ur: (w) => `ہیلو، زلزلے کے بعد عمارت کے وارڈن ${w} کی طرف سے یہ خاندانوں کے لیے ایک خودکار لائن ہے۔ آپ کسے تلاش کر رہے ہیں؟`,
  ne: (w) => `नमस्ते, भूकम्पपछि भवनका वार्डेन ${w} को तर्फबाट यो परिवारका लागि स्वचालित लाइन हो। तपाईं कसलाई खोज्दै हुनुहुन्छ?`,
  id: (w) => `Halo, ini saluran otomatis untuk keluarga atas nama ${w}, penanggung jawab gedung, setelah gempa. Siapa yang Anda cari?`,
  fil: (w) => `Hello, awtomatikong linya ito para sa mga pamilya sa ngalan ni ${w}, tagapangasiwa ng gusali, pagkatapos ng lindol. Sino ang hinahanap mo?`,
  vi: (w) => `Xin chào, đây là đường dây tự động dành cho gia đình, thay mặt ${w}, người quản lý tòa nhà, sau trận động đất. Bạn đang tìm ai?`,
  th: (w) => `สวัสดี นี่คือสายอัตโนมัติสำหรับครอบครัว ในนามของ ${w} ผู้ดูแลอาคาร หลังเกิดแผ่นดินไหว คุณกำลังตามหาใคร`,
  my: (w) => `မင်္ဂလာပါ၊ ငလျင်လှုပ်ပြီးနောက် အဆောက်အအုံ တာဝန်ခံ ${w} ကိုယ်စား မိသားစုများအတွက် အလိုအလျောက် ဖုန်းလိုင်း ဖြစ်ပါတယ်။ ဘယ်သူ့ကို ရှာနေတာလဲ။`,
  ms: (w) => `Helo, ini talian automatik untuk keluarga bagi pihak ${w}, warden bangunan, selepas gempa bumi. Siapakah yang anda cari?`,
  ta: (w) => `வணக்கம், நிலநடுக்கத்துக்குப் பிறகு கட்டடப் பொறுப்பாளர் ${w} சார்பில் இது குடும்பங்களுக்கான தானியங்கி தொலைபேசி இணைப்பு. நீங்கள் யாரைத் தேடுகிறீர்கள்?`,
  fa: (w) => `سلام، این خط خودکار ویژه خانواده‌ها از طرف ${w}، مسئول ساختمان، پس از زمین‌لرزه است. دنبال چه کسی می‌گردید؟`,
  ps: (w) => `سلام، دا د زلزلې وروسته د ودانۍ د مسؤل ${w} له خوا د کورنیو لپاره اتومات لین دی. تاسو څوک لټوئ؟`,
  sw: (w) => `Habari, hii ni laini ya kiotomatiki kwa familia kwa niaba ya ${w}, msimamizi wa jengo, baada ya tetemeko la ardhi. Unamtafuta nani?`,
  am: (w) => `ሰላም፣ ከመሬት መንቀጥቀጡ በኋላ የሕንፃ ኃላፊ ${w}ን በመወከል ለቤተሰቦች የተዘጋጀ አውቶማቲክ መስመር ነው። ማንን እየፈለጉ ነው?`,
}

export function ackFirstMessage(lang: Lang, firstName: string, warden: string): string {
  return ACK_OPENERS[lang](firstName, warden)
}

export function firstMessage(lang: Lang, firstName: string, warden: string): string {
  return OPENERS[lang](firstName, warden)
}

export function relativeFirstMessage(lang: Lang, warden: string): string {
  return RELATIVE_OPENERS[lang](warden)
}
