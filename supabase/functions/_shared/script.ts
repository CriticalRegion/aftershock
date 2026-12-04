// Arrival briefing script in the household's language. Pure (no I/O): Edge Functions and
// node tests both import it. Slots only: the model never writes new medical or safety advice,
// and these fixed sentences are the pre-approved template.
// UNCHECKED: translations are not yet reviewed by native speakers. Ask a speaker before real use.

export type ScriptLang = 'en' | 'bn' | 'tr' | 'pl' | 'so' | 'es' | 'ar' | 'pt' | 'fr' | 'zh' | 'ja' | 'hi' | 'ur' | 'ne' | 'id' | 'fil' | 'vi' | 'th' | 'my' | 'ms' | 'ta' | 'fa' | 'ps' | 'sw' | 'am'
type Transport = 'none' | 'provider_pickup' | 'volunteer_lift'

interface Template {
  intro: (name: string, destination: string) => string
  how: Record<Transport, string>
  arrive: (checkin: string) => string
  close: string
  checkin: Record<string, string> // known room check-in texts (contracts/fixtures/rooms.json)
}

const T: Record<ScriptLang, Template> = {
  en: {
    intro: (n, d) => `Hello ${n}. This is an automated message on behalf of your building warden. You have a safe place to stay tonight at ${d}.`,
    how: {
      provider_pickup: 'A car from the hotel will collect you from outside your building.',
      volunteer_lift: 'A volunteer driver will collect you from outside your building.',
      none: 'You can walk there, or go with someone you trust.',
    },
    arrive: (c) => `When you arrive: ${c}.`,
    close: 'Take your medicines and documents if you can do so safely.',
    checkin: {},
  },
  pl: {
    intro: (n, d) => `Dzień dobry, ${n}. To automatyczna wiadomość w imieniu opiekuna Twojego budynku. Masz bezpieczne miejsce na dzisiejszą noc: ${d}.`,
    how: {
      provider_pickup: 'Samochód z hotelu odbierze Cię sprzed Twojego budynku.',
      volunteer_lift: 'Kierowca-wolontariusz odbierze Cię sprzed Twojego budynku.',
      none: 'Możesz tam dojść pieszo albo pójść z kimś, komu ufasz.',
    },
    arrive: (c) => `Po przyjeździe: ${c}.`,
    close: 'Jeśli możesz to zrobić bezpiecznie, zabierz leki i dokumenty.',
    checkin: {
      'Front desk, ask for Aftershock': 'recepcja, zapytaj o Aftershock',
      'Main hall entrance, Shoreditch High St': 'wejście do głównej sali, Shoreditch High Street',
      'Reception, show your text message': 'recepcja, pokaż swoją wiadomość SMS',
    },
  },
  tr: {
    intro: (n, d) => `Merhaba ${n}. Bu, bina görevliniz adına gönderilen otomatik bir mesajdır. Bu gece kalabileceğiniz güvenli bir yer var: ${d}.`,
    how: {
      provider_pickup: 'Otelden bir araç sizi binanızın önünden alacak.',
      volunteer_lift: 'Gönüllü bir sürücü sizi binanızın önünden alacak.',
      none: 'Oraya yürüyerek ya da güvendiğiniz biriyle gidebilirsiniz.',
    },
    arrive: (c) => `Vardığınızda: ${c}.`,
    close: 'Güvenli bir şekilde yapabilirseniz ilaçlarınızı ve belgelerinizi yanınıza alın.',
    checkin: {
      'Front desk, ask for Aftershock': "resepsiyona gidin ve Aftershock'u sorun",
      'Main hall entrance, Shoreditch High St': 'ana salon girişi, Shoreditch High Street',
      'Reception, show your text message': 'resepsiyonda kısa mesajınızı gösterin',
    },
  },
  bn: {
    intro: (n, d) => `হ্যালো ${n}। এটি আপনার ভবনের ওয়ার্ডেনের পক্ষ থেকে একটি স্বয়ংক্রিয় বার্তা। আজ রাতে থাকার জন্য আপনার একটি নিরাপদ জায়গা আছে: ${d}।`,
    how: {
      provider_pickup: 'হোটেল থেকে একটি গাড়ি আপনার ভবনের বাইরে থেকে আপনাকে নিয়ে যাবে।',
      volunteer_lift: 'একজন স্বেচ্ছাসেবক চালক আপনার ভবনের বাইরে থেকে আপনাকে নিয়ে যাবেন।',
      none: 'আপনি হেঁটে যেতে পারেন, অথবা বিশ্বস্ত কারও সঙ্গে যেতে পারেন।',
    },
    arrive: (c) => `পৌঁছানোর পর: ${c}।`,
    close: 'নিরাপদে সম্ভব হলে আপনার ওষুধ ও কাগজপত্র সঙ্গে নিন।',
    checkin: {
      'Front desk, ask for Aftershock': 'সামনের ডেস্কে Aftershock-এর কথা বলুন',
      'Main hall entrance, Shoreditch High St': 'প্রধান হলের প্রবেশপথ, Shoreditch High Street',
      'Reception, show your text message': 'রিসেপশনে আপনার টেক্সট মেসেজটি দেখান',
    },
  },
  so: {
    intro: (n, d) => `Salaan ${n}. Kani waa fariin toos ah oo laga soo diray magaca ilaaliyaha dhismahaaga. Caawa waxaad haysataa meel ammaan ah oo aad ku hoyato: ${d}.`,
    how: {
      provider_pickup: 'Baabuur ka yimid hoteelka ayaa kaa qaadi doona bannaanka dhismahaaga.',
      volunteer_lift: 'Darawal tabarucaad ah ayaa kaa qaadi doona bannaanka dhismahaaga.',
      none: 'Waad lugeyn kartaa, ama waxaad la socon kartaa qof aad aaminsan tahay.',
    },
    arrive: (c) => `Markaad gaarto: ${c}.`,
    close: 'Haddii aad si ammaan ah u sameyn karto, qaado daawooyinkaaga iyo dukumentiyadaada.',
    checkin: {
      'Front desk, ask for Aftershock': 'miiska soo dhaweynta, weydii Aftershock',
      'Main hall entrance, Shoreditch High St': 'albaabka hoolka weyn, Shoreditch High Street',
      'Reception, show your text message': 'soo dhaweynta, tus fariintaada qoraalka ah',
    },
  },
  es: {
    intro: (n, d) => `Hola, ${n}. Este es un mensaje automático en nombre del responsable de su edificio. Tiene un lugar seguro donde pasar esta noche: ${d}.`,
    how: {
      provider_pickup: 'Un coche del hotel le recogerá en la puerta de su edificio.',
      volunteer_lift: 'Un conductor voluntario le recogerá en la puerta de su edificio.',
      none: 'Puede ir caminando o con alguien de confianza.',
    },
    arrive: (c) => `Al llegar: ${c}.`,
    close: 'Si puede hacerlo de forma segura, lleve sus medicamentos y documentos.',
    checkin: {
      'Front desk, ask for Aftershock': 'en recepción, pregunte por Aftershock',
      'Main hall entrance, Shoreditch High St': 'entrada del salón principal, Shoreditch High Street',
      'Reception, show your text message': 'en recepción, muestre su mensaje de texto',
    },
  },
  ar: {
    intro: (n, d) => `مرحبًا ${n}. هذه رسالة آلية نيابةً عن مسؤول المبنى. لديك مكان آمن للمبيت الليلة في ${d}.`,
    how: {
      provider_pickup: 'ستأتي سيارة من الفندق لتقلّك من أمام المبنى.',
      volunteer_lift: 'سيأتي سائق متطوع ليقلّك من أمام المبنى.',
      none: 'يمكنك الذهاب سيرًا على الأقدام، أو برفقة شخص تثق به.',
    },
    arrive: (c) => `عند وصولك: ${c}.`,
    close: 'خذ أدويتك ووثائقك إن استطعت ذلك بأمان.',
    checkin: {
      'Front desk, ask for Aftershock': 'مكتب الاستقبال، اسأل عن Aftershock',
      'Main hall entrance, Shoreditch High St': 'مدخل القاعة الرئيسية، Shoreditch High Street',
      'Reception, show your text message': 'الاستقبال، أظهر رسالتك النصية',
    },
  },
  pt: {
    intro: (n, d) => `Olá, ${n}. Esta é uma mensagem automática em nome do responsável pelo seu prédio. Há um lugar seguro para você passar esta noite: ${d}.`,
    how: {
      provider_pickup: 'Um carro do hotel vai buscar você na porta do seu prédio.',
      volunteer_lift: 'Um motorista voluntário vai buscar você na porta do seu prédio.',
      none: 'Você pode ir a pé ou com alguém de confiança.',
    },
    arrive: (c) => `Ao chegar: ${c}.`,
    close: 'Se puder fazer isso com segurança, leve seus remédios e documentos.',
    checkin: {
      'Front desk, ask for Aftershock': 'na recepção, pergunte por Aftershock',
      'Main hall entrance, Shoreditch High St': 'entrada do salão principal, Shoreditch High Street',
      'Reception, show your text message': 'na recepção, mostre sua mensagem de texto',
    },
  },
  fr: {
    intro: (n, d) => `Bonjour ${n}. Ceci est un message automatique de la part du responsable de votre immeuble. Un lieu sûr vous attend pour cette nuit : ${d}.`,
    how: {
      provider_pickup: 'Une voiture de l\'hôtel viendra vous chercher devant votre immeuble.',
      volunteer_lift: 'Un chauffeur bénévole viendra vous chercher devant votre immeuble.',
      none: 'Vous pouvez vous y rendre à pied ou avec une personne de confiance.',
    },
    arrive: (c) => `À votre arrivée: ${c}.`,
    close: 'Prenez vos médicaments et vos papiers si vous pouvez le faire sans danger.',
    checkin: {
      'Front desk, ask for Aftershock': 'à l\'accueil, demandez Aftershock',
      'Main hall entrance, Shoreditch High St': 'entrée de la grande salle, Shoreditch High Street',
      'Reception, show your text message': 'à la réception, montrez votre SMS',
    },
  },
  zh: {
    intro: (n, d) => `${n}您好。这是代表您楼栋管理员发出的自动消息。今晚您可以在这个安全地点住宿：${d}。`,
    how: {
      provider_pickup: '酒店会派车到您楼下接您。',
      volunteer_lift: '一位志愿者司机会到您楼下接您。',
      none: '您可以步行前往，或请信任的人陪您一起去。',
    },
    arrive: (c) => `到达后: ${c}.`,
    close: '如果能安全做到，请带上药品和证件。',
    checkin: {
      'Front desk, ask for Aftershock': '前台，请询问 Aftershock',
      'Main hall entrance, Shoreditch High St': '大厅主入口，Shoreditch High Street',
      'Reception, show your text message': '接待处，请出示您的短信',
    },
  },
  ja: {
    intro: (n, d) => `${n}さん、こんにちは。建物の管理担当者に代わる自動メッセージです。今夜は安全な滞在先があります。場所は${d}です。`,
    how: {
      provider_pickup: 'ホテルの車が建物の前までお迎えに行きます。',
      volunteer_lift: 'ボランティアの運転手が建物の前までお迎えに行きます。',
      none: '歩いて行くか、信頼できる人と一緒に行ってください。',
    },
    arrive: (c) => `到着したら: ${c}.`,
    close: '安全にできる場合は、薬と身分証などの書類をお持ちください。',
    checkin: {
      'Front desk, ask for Aftershock': 'フロントでAftershockとお伝えください',
      'Main hall entrance, Shoreditch High St': 'メインホールの入口、Shoreditch High Street',
      'Reception, show your text message': '受付でテキストメッセージを見せてください',
    },
  },
  hi: {
    intro: (n, d) => `नमस्ते ${n}। यह आपकी इमारत के वार्डन की ओर से एक स्वचालित संदेश है। आज रात आपके ठहरने के लिए एक सुरक्षित जगह है: ${d}।`,
    how: {
      provider_pickup: 'होटल की एक गाड़ी आपको आपकी इमारत के बाहर से ले जाएगी।',
      volunteer_lift: 'एक स्वयंसेवक ड्राइवर आपको आपकी इमारत के बाहर से ले जाएगा।',
      none: 'आप पैदल जा सकते हैं, या किसी भरोसेमंद व्यक्ति के साथ जा सकते हैं।',
    },
    arrive: (c) => `पहुँचने पर: ${c}.`,
    close: 'अगर सुरक्षित रूप से कर सकें, तो अपनी दवाइयाँ और दस्तावेज़ साथ लें।',
    checkin: {
      'Front desk, ask for Aftershock': 'फ्रंट डेस्क पर Aftershock के बारे में पूछें',
      'Main hall entrance, Shoreditch High St': 'मुख्य हॉल का प्रवेश द्वार, Shoreditch High Street',
      'Reception, show your text message': 'रिसेप्शन पर अपना टेक्स्ट संदेश दिखाएँ',
    },
  },
  ur: {
    intro: (n, d) => `ہیلو ${n}۔ یہ آپ کی عمارت کے وارڈن کی طرف سے ایک خودکار پیغام ہے۔ آج رات آپ کے ٹھہرنے کے لیے ایک محفوظ جگہ ہے: ${d}۔`,
    how: {
      provider_pickup: 'ہوٹل کی ایک گاڑی آپ کو آپ کی عمارت کے باہر سے لے جائے گی۔',
      volunteer_lift: 'ایک رضاکار ڈرائیور آپ کو آپ کی عمارت کے باہر سے لے جائے گا۔',
      none: 'آپ پیدل جا سکتے ہیں یا کسی قابلِ اعتماد شخص کے ساتھ جا سکتے ہیں۔',
    },
    arrive: (c) => `پہنچنے پر: ${c}.`,
    close: 'اگر محفوظ طریقے سے ممکن ہو تو اپنی دوائیں اور دستاویزات ساتھ لے لیں۔',
    checkin: {
      'Front desk, ask for Aftershock': 'فرنٹ ڈیسک پر Aftershock کے بارے میں پوچھیں',
      'Main hall entrance, Shoreditch High St': 'مرکزی ہال کا داخلی دروازہ، Shoreditch High Street',
      'Reception, show your text message': 'استقبالیہ پر اپنا ٹیکسٹ پیغام دکھائیں',
    },
  },
  ne: {
    intro: (n, d) => `नमस्ते ${n}। यो तपाईंको भवनका वार्डेनको तर्फबाट स्वचालित सन्देश हो। आज राति तपाईं बस्नका लागि सुरक्षित ठाउँ छ: ${d}।`,
    how: {
      provider_pickup: 'होटलको गाडीले तपाईंलाई तपाईंको भवन बाहिरबाट लैजानेछ।',
      volunteer_lift: 'एक स्वयंसेवी चालकले तपाईंलाई तपाईंको भवन बाहिरबाट लैजानेछन्।',
      none: 'तपाईं हिँडेर जान सक्नुहुन्छ, वा आफूले भरोसा गर्ने व्यक्तिसँग जान सक्नुहुन्छ।',
    },
    arrive: (c) => `पुगेपछि: ${c}.`,
    close: 'सुरक्षित रूपमा सम्भव भए आफ्ना औषधि र कागजात साथमा लिनुहोस्।',
    checkin: {
      'Front desk, ask for Aftershock': 'फ्रन्ट डेस्कमा Aftershock बारे सोध्नुहोस्',
      'Main hall entrance, Shoreditch High St': 'मुख्य हलको प्रवेशद्वार, Shoreditch High Street',
      'Reception, show your text message': 'रिसेप्सनमा आफ्नो टेक्स्ट सन्देश देखाउनुहोस्',
    },
  },
  id: {
    intro: (n, d) => `Halo ${n}. Ini pesan otomatis atas nama penanggung jawab gedung Anda. Ada tempat aman untuk Anda menginap malam ini di ${d}.`,
    how: {
      provider_pickup: 'Mobil dari hotel akan menjemput Anda di depan gedung Anda.',
      volunteer_lift: 'Pengemudi relawan akan menjemput Anda di depan gedung Anda.',
      none: 'Anda bisa berjalan kaki, atau pergi bersama orang yang Anda percaya.',
    },
    arrive: (c) => `Saat tiba: ${c}.`,
    close: 'Bawa obat dan dokumen Anda jika bisa dilakukan dengan aman.',
    checkin: {
      'Front desk, ask for Aftershock': 'di meja depan, tanyakan Aftershock',
      'Main hall entrance, Shoreditch High St': 'pintu masuk aula utama, Shoreditch High Street',
      'Reception, show your text message': 'di resepsionis, tunjukkan pesan teks Anda',
    },
  },
  fil: {
    intro: (n, d) => `Hello ${n}. Awtomatikong mensahe ito sa ngalan ng tagapangasiwa ng inyong gusali. May ligtas kang matutuluyan ngayong gabi sa ${d}.`,
    how: {
      provider_pickup: 'May sasakyan mula sa hotel na susundo sa iyo sa labas ng inyong gusali.',
      volunteer_lift: 'May boluntaryong drayber na susundo sa iyo sa labas ng inyong gusali.',
      none: 'Maaari kang maglakad, o sumama sa taong pinagkakatiwalaan mo.',
    },
    arrive: (c) => `Pagdating mo: ${c}.`,
    close: 'Dalhin ang iyong mga gamot at dokumento kung ligtas itong magagawa.',
    checkin: {
      'Front desk, ask for Aftershock': 'sa front desk, itanong ang Aftershock',
      'Main hall entrance, Shoreditch High St': 'pasukan ng pangunahing bulwagan, Shoreditch High Street',
      'Reception, show your text message': 'sa reception, ipakita ang iyong text message',
    },
  },
  vi: {
    intro: (n, d) => `Xin chào ${n}. Đây là tin nhắn tự động thay mặt người quản lý tòa nhà của bạn. Tối nay bạn có chỗ ở an toàn tại ${d}.`,
    how: {
      provider_pickup: 'Xe của khách sạn sẽ đón bạn ngay bên ngoài tòa nhà.',
      volunteer_lift: 'Một tài xế tình nguyện sẽ đón bạn ngay bên ngoài tòa nhà.',
      none: 'Bạn có thể đi bộ đến đó, hoặc đi cùng người bạn tin tưởng.',
    },
    arrive: (c) => `Khi đến nơi: ${c}.`,
    close: 'Hãy mang theo thuốc và giấy tờ nếu có thể làm việc đó an toàn.',
    checkin: {
      'Front desk, ask for Aftershock': 'quầy lễ tân, hỏi về Aftershock',
      'Main hall entrance, Shoreditch High St': 'lối vào hội trường chính, Shoreditch High Street',
      'Reception, show your text message': 'quầy tiếp tân, đưa tin nhắn của bạn ra',
    },
  },
  th: {
    intro: (n, d) => `สวัสดี ${n} นี่คือข้อความอัตโนมัติในนามของผู้ดูแลอาคารของคุณ คืนนี้มีที่พักที่ปลอดภัยสำหรับคุณที่ ${d}`,
    how: {
      provider_pickup: 'รถของโรงแรมจะมารับคุณที่หน้าอาคาร',
      volunteer_lift: 'คนขับอาสาสมัครจะมารับคุณที่หน้าอาคาร',
      none: 'คุณเดินไปได้ หรือไปกับคนที่คุณไว้ใจ',
    },
    arrive: (c) => `เมื่อไปถึง: ${c}.`,
    close: 'หากทำได้อย่างปลอดภัย ให้นำยาและเอกสารของคุณไปด้วย',
    checkin: {
      'Front desk, ask for Aftershock': 'ที่เคาน์เตอร์ด้านหน้า ให้ถามหา Aftershock',
      'Main hall entrance, Shoreditch High St': 'ทางเข้าห้องโถงใหญ่ Shoreditch High Street',
      'Reception, show your text message': 'ที่แผนกต้อนรับ ให้แสดงข้อความของคุณ',
    },
  },
  my: {
    intro: (n, d) => `မင်္ဂလာပါ ${n}။ သင့်အဆောက်အအုံ တာဝန်ခံကိုယ်စား အလိုအလျောက် စာတို ဖြစ်ပါတယ်။ ဒီည သင်နေရန် ဘေးကင်းသော နေရာမှာ ${d} ဖြစ်ပါတယ်။`,
    how: {
      provider_pickup: 'ဟိုတယ်ကားက သင့်အဆောက်အအုံ အပြင်မှာ လာကြိုပါမယ်။',
      volunteer_lift: 'စေတနာ့ဝန်ထမ်း ယာဉ်မောင်းက သင့်အဆောက်အအုံ အပြင်မှာ လာကြိုပါမယ်။',
      none: 'လမ်းလျှောက်သွားနိုင်ပါတယ်၊ သို့မဟုတ် ယုံကြည်ရသူနဲ့ အတူသွားပါ။',
    },
    arrive: (c) => `ရောက်သောအခါ: ${c}.`,
    close: 'ဘေးကင်းစွာ လုပ်နိုင်ပါက ဆေးဝါးနဲ့ စာရွက်စာတမ်းများ ယူသွားပါ။',
    checkin: {
      'Front desk, ask for Aftershock': 'ရှေ့ကောင်တာတွင် Aftershock ကို မေးပါ',
      'Main hall entrance, Shoreditch High St': 'ခန်းမကြီး ဝင်ပေါက်၊ Shoreditch High Street',
      'Reception, show your text message': 'ဧည့်ကြိုကောင်တာတွင် သင့်စာတိုကို ပြပါ',
    },
  },
  ms: {
    intro: (n, d) => `Helo ${n}. Ini mesej automatik bagi pihak warden bangunan anda. Ada tempat selamat untuk anda bermalam di ${d}.`,
    how: {
      provider_pickup: 'Kereta dari hotel akan mengambil anda di luar bangunan anda.',
      volunteer_lift: 'Pemandu sukarelawan akan mengambil anda di luar bangunan anda.',
      none: 'Anda boleh berjalan kaki, atau pergi bersama orang yang anda percayai.',
    },
    arrive: (c) => `Apabila tiba: ${c}.`,
    close: 'Bawa ubat dan dokumen anda jika boleh dilakukan dengan selamat.',
    checkin: {
      'Front desk, ask for Aftershock': 'di kaunter hadapan, tanya tentang Aftershock',
      'Main hall entrance, Shoreditch High St': 'pintu masuk dewan utama, Shoreditch High Street',
      'Reception, show your text message': 'di kaunter penerimaan, tunjukkan mesej teks anda',
    },
  },
  ta: {
    intro: (n, d) => `வணக்கம் ${n}. இது உங்கள் கட்டடப் பொறுப்பாளர் சார்பில் அனுப்பப்படும் தானியங்கிச் செய்தி. இன்று இரவு நீங்கள் தங்க பாதுகாப்பான இடம்: ${d}.`,
    how: {
      provider_pickup: 'ஹோட்டல் வாகனம் உங்கள் கட்டடத்துக்கு வெளியே வந்து உங்களை அழைத்துச் செல்லும்.',
      volunteer_lift: 'தன்னார்வ ஓட்டுநர் உங்கள் கட்டடத்துக்கு வெளியே வந்து உங்களை அழைத்துச் செல்வார்.',
      none: 'நீங்கள் நடந்து செல்லலாம், அல்லது நம்பிக்கையான ஒருவருடன் செல்லலாம்.',
    },
    arrive: (c) => `நீங்கள் சென்றடைந்ததும்: ${c}.`,
    close: 'பாதுகாப்பாக முடிந்தால் உங்கள் மருந்துகளையும் ஆவணங்களையும் எடுத்துச் செல்லுங்கள்.',
    checkin: {
      'Front desk, ask for Aftershock': 'முன்பக்க மேசையில் Aftershock பற்றிக் கேளுங்கள்',
      'Main hall entrance, Shoreditch High St': 'பிரதான மண்டப நுழைவாயில், Shoreditch High Street',
      'Reception, show your text message': 'வரவேற்பறையில் உங்கள் குறுஞ்செய்தியைக் காட்டுங்கள்',
    },
  },
  fa: {
    intro: (n, d) => `سلام ${n}. این پیام خودکار از طرف مسئول ساختمان شما است. امشب جای امنی برای اقامت شما هست: ${d}.`,
    how: {
      provider_pickup: 'خودرویی از هتل شما را از جلوی ساختمانتان سوار می‌کند.',
      volunteer_lift: 'یک راننده داوطلب شما را از جلوی ساختمانتان سوار می‌کند.',
      none: 'می‌توانید پیاده بروید یا همراه کسی که به او اعتماد دارید.',
    },
    arrive: (c) => `وقتی رسیدید: ${c}.`,
    close: 'اگر بدون خطر ممکن است، داروها و مدارکتان را همراه ببرید.',
    checkin: {
      'Front desk, ask for Aftershock': 'در میز پذیرش، سراغ Aftershock را بگیرید',
      'Main hall entrance, Shoreditch High St': 'ورودی سالن اصلی، Shoreditch High Street',
      'Reception, show your text message': 'در پذیرش، پیامک خود را نشان دهید',
    },
  },
  ps: {
    intro: (n, d) => `سلام ${n}. دا ستاسو د ودانۍ د مسؤل له خوا اتومات پیغام دی. نن شپه ستاسو لپاره خوندي ځای شته: ${d}.`,
    how: {
      provider_pickup: 'د هوټل موټر به تاسو ستاسو د ودانۍ له مخې واخلي.',
      volunteer_lift: 'یو رضاکار چلوونکی به تاسو ستاسو د ودانۍ له مخې واخلي.',
      none: 'تاسو پلي تللی شئ، یا د یو باوري کس سره لاړ شئ.',
    },
    arrive: (c) => `کله چې ورسېدئ: ${c}.`,
    close: 'که په خوندي ډول ممکن وي، خپل درمل او اسناد درسره واخلئ.',
    checkin: {
      'Front desk, ask for Aftershock': 'د مخې په مېز کې د Aftershock پوښتنه وکړئ',
      'Main hall entrance, Shoreditch High St': 'د اصلي تالار دروازه، Shoreditch High Street',
      'Reception, show your text message': 'په استقبالیه کې خپل لیکلی پیغام وښایئ',
    },
  },
  sw: {
    intro: (n, d) => `Habari ${n}. Huu ni ujumbe wa kiotomatiki kwa niaba ya msimamizi wa jengo lako. Una mahali salama pa kulala usiku huu: ${d}.`,
    how: {
      provider_pickup: 'Gari kutoka hotelini litakuchukua nje ya jengo lako.',
      volunteer_lift: 'Dereva wa kujitolea atakuchukua nje ya jengo lako.',
      none: 'Unaweza kutembea kwa miguu, au kwenda na mtu unayemwamini.',
    },
    arrive: (c) => `Ukifika: ${c}.`,
    close: 'Chukua dawa na hati zako ikiwa unaweza kufanya hivyo kwa usalama.',
    checkin: {
      'Front desk, ask for Aftershock': 'dawati la mbele, ulizia Aftershock',
      'Main hall entrance, Shoreditch High St': 'mlango wa ukumbi mkuu, Shoreditch High Street',
      'Reception, show your text message': 'mapokezi, onyesha ujumbe wako wa maandishi',
    },
  },
  am: {
    intro: (n, d) => `ሰላም ${n}። ይህ የሕንፃዎን ኃላፊ በመወከል የተላከ አውቶማቲክ መልእክት ነው። ዛሬ ማታ የሚያድሩበት ደህንነቱ የተጠበቀ ቦታ አለ፦ ${d}።`,
    how: {
      provider_pickup: 'ከሆቴሉ መኪና ከሕንፃዎ ውጭ ይወስድዎታል።',
      volunteer_lift: 'በጎ ፈቃደኛ ሹፌር ከሕንፃዎ ውጭ ይወስድዎታል።',
      none: 'በእግር መሄድ ወይም ከሚያምኑት ሰው ጋር መሄድ ይችላሉ።',
    },
    arrive: (c) => `ሲደርሱ: ${c}.`,
    close: 'በደህና ማድረግ ከቻሉ መድኃኒቶችዎንና ሰነዶችዎን ይዘው ይሂዱ።',
    checkin: {
      'Front desk, ask for Aftershock': 'በመግቢያው ዴስክ ስለ Aftershock ይጠይቁ',
      'Main hall entrance, Shoreditch High St': 'የዋናው አዳራሽ መግቢያ፣ Shoreditch High Street',
      'Reception, show your text message': 'በእንግዳ መቀበያ የጽሑፍ መልእክትዎን ያሳዩ',
    },
  },
}

export const SCRIPT_LANGS = Object.keys(T) as ScriptLang[]

export function scriptLang(lang: string | null | undefined): ScriptLang {
  return (SCRIPT_LANGS as string[]).includes(lang ?? '') ? (lang as ScriptLang) : 'en'
}

export function arrivalScript(o: { name: string; destination: string; transport: string; checkin: string; language?: string }) {
  const t = T[scriptLang(o.language)]
  const how = t.how[(o.transport as Transport)] ?? t.how.none
  return [t.intro(o.name, o.destination), how, t.arrive(t.checkin[o.checkin] ?? o.checkin), t.close].join(' ')
}

// t12: what the warden tells a relative once a reunion is confirmed. Fixed sentences per
// language; the resident's own message is passed through as they said it. Languages without
// a template here fall back to English. UNCHECKED by native speakers.
const REUNION: Partial<Record<ScriptLang, (n: string, d: string | null, m: string | null) => string>> = {
  en: (n, d, m) => `This is an automated message on behalf of the building warden. ${n} is safe${d ? ` at ${d}` : ''}.${m ? ` They asked me to tell you: ${m}` : ''}`,
  pl: (n, d, m) => `To automatyczna wiadomość w imieniu opiekuna budynku. ${n} jest w bezpiecznym miejscu${d ? `: ${d}` : ''}.${m ? ` Prosi, aby przekazać: ${m}` : ''}`,
  tr: (n, d, m) => `Bu, bina görevlisi adına gönderilen otomatik bir mesajdır. ${n} güvende${d ? `, şu anda burada: ${d}` : ''}.${m ? ` Size şunu iletmemi istedi: ${m}` : ''}`,
  bn: (n, d, m) => `এটি ভবনের ওয়ার্ডেনের পক্ষ থেকে একটি স্বয়ংক্রিয় বার্তা। ${n} নিরাপদে আছেন${d ? `, এখন আছেন: ${d}` : ''}।${m ? ` তিনি আপনাকে জানাতে বলেছেন: ${m}` : ''}`,
  so: (n, d, m) => `Kani waa fariin toos ah oo laga soo diray magaca ilaaliyaha dhismaha. ${n} waa nabad${d ? `, hadda wuxuu joogaa: ${d}` : ''}.${m ? ` Wuxuu iga codsaday inaan kuu sheego: ${m}` : ''}`,
  es: (n, d, m) => `Este es un mensaje automático en nombre del responsable del edificio. ${n} está a salvo${d ? ` en ${d}` : ''}.${m ? ` Me pidió que le dijera: ${m}` : ''}`,
  ar: (n, d, m) => `هذه رسالة آلية نيابة عن مشرف المبنى. ${n} بأمان${d ? ` في ${d}` : ''}.${m ? ` طلب مني أن أخبركم: ${m}` : ''}`,
}

export function reunionScript(o: { name: string; destination: string | null; message: string | null; language?: string }) {
  const t = REUNION[scriptLang(o.language)] ?? REUNION.en!
  return t(o.name, o.destination, o.message?.trim() || null)
}
