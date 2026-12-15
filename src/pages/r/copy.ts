// All visible copy of the resident check-in page (/r/:residentId). `Record<Lang, Copy>` makes tsc
// fail if a language or a string is missing. Translations are NOT checked by native speakers yet.
import type { Lang } from '@contracts/types'

export interface Copy {
  language: string
  flat: string // {n} is the flat code, e.g. 1C
  question: string
  safe: string
  hurt: string
  trapped: string
  howMany: string
  fewer: string
  more: string
  sendTrapped: string
  danger: string // shown for injured and trapped
  needs: string
  chooseAll: string
  wheelchair: string
  medicine: string
  pets: string
  transport: string
  water: string
  send: string
  sending: string
  saved: string
  failed: string
  retry: string
  emergency: string
  unknownLink: string
  demo: string // shown when no backend is connected, in place of `saved`
  placeReady: string
  seePlace: string
  talkTitle: string // {who} is the warden's name
  talkIntro: string
  startCall: string
  endCall: string
  typeAnswer: string
  cueConnecting: string
  cueSpeaking: string // {who}
  cueListening: string
  micBlocked: string
}

// Each language's own name, shown in the picker.
export const NATIVE_NAME: Record<Lang, string> = {
  en: 'English', bn: 'বাংলা', tr: 'Türkçe', pl: 'Polski', so: 'Soomaali', es: 'Español', ar: 'العربية', pt: 'Português',
  fr: 'Français', zh: '中文', ja: '日本語', hi: 'हिन्दी', ur: 'اردو', ne: 'नेपाली', id: 'Bahasa Indonesia', fil: 'Filipino',
  vi: 'Tiếng Việt', th: 'ไทย', my: 'မြန်မာ', ms: 'Bahasa Melayu', ta: 'தமிழ்', fa: 'فارسی', ps: 'پښتو', sw: 'Kiswahili', am: 'አማርኛ',
}

export const COPY: Record<Lang, Copy> = {
  en: {
    language: 'Language', flat: 'Flat {n}', question: 'Are you safe?',
    safe: "I'm safe", hurt: "I'm hurt", trapped: "I'm trapped or someone is",
    howMany: 'How many people are trapped?', fewer: 'Fewer', more: 'More', sendTrapped: 'Send',
    danger: 'Call 999 if it gets worse. If it is safe where you are, stay there.',
    needs: 'What do you need?', chooseAll: 'Choose all that apply.',
    wheelchair: 'I use a wheelchair', medicine: 'Medicine', pets: 'I have a pet', transport: 'Transport', water: 'Water',
    send: 'Send', sending: 'Sending', saved: 'Saved', failed: 'Not sent.', retry: 'Try again',
    demo: 'Demo only. Nothing you send here reaches anyone.',
    emergency: 'If you are in danger, call 999.', unknownLink: 'We do not recognise this link.',
    placeReady: 'A place to stay is ready for you.', seePlace: 'See where to go',
    talkTitle: "Talk to {who}", talkIntro: "An automated call in your language. You can speak or type.", startCall: "Start call", endCall: "End call", typeAnswer: "Type your answer", cueConnecting: "Connecting the call", cueSpeaking: "{who} is speaking. Listen.", cueListening: "Your turn. Speak now.", micBlocked: "The microphone is blocked. Allow it in your browser, then press Start call again.",
  },
  bn: {
    language: 'ভাষা', flat: 'ফ্ল্যাট {n}', question: 'আপনি কি নিরাপদ?',
    safe: 'আমি নিরাপদ', hurt: 'আমি আহত', trapped: 'আমি বা অন্য কেউ আটকা পড়েছে',
    howMany: 'কতজন আটকা পড়েছেন?', fewer: 'কমান', more: 'বাড়ান', sendTrapped: 'পাঠান',
    danger: 'অবস্থা খারাপ হলে 999 নম্বরে ফোন করুন। যেখানে আছেন সেটি নিরাপদ হলে সেখানেই থাকুন।',
    needs: 'আপনার কী দরকার?', chooseAll: 'যেগুলো প্রযোজ্য সবগুলো বেছে নিন।',
    wheelchair: 'আমি হুইলচেয়ার ব্যবহার করি', medicine: 'ওষুধ', pets: 'আমার পোষা প্রাণী আছে', transport: 'যাতায়াত', water: 'পানি',
    send: 'পাঠান', sending: 'পাঠানো হচ্ছে', saved: 'সংরক্ষিত হয়েছে', failed: 'পাঠানো যায়নি।', retry: 'আবার চেষ্টা করুন',
    demo: 'এটি শুধু একটি ডেমো। আপনি এখানে যা পাঠাবেন তা কারও কাছে পৌঁছাবে না।',
    emergency: 'বিপদে থাকলে 999 নম্বরে ফোন করুন।', unknownLink: 'এই লিংকটি আমরা চিনতে পারছি না।',
    placeReady: 'আপনার থাকার জায়গা প্রস্তুত।', seePlace: 'কোথায় যাবেন দেখুন',
    talkTitle: "{who}-এর সাথে কথা বলুন", talkIntro: "আপনার ভাষায় স্বয়ংক্রিয় কল। আপনি বলতে বা লিখতে পারেন।", startCall: "কল শুরু করুন", endCall: "কল শেষ করুন", typeAnswer: "আপনার উত্তর লিখুন", cueConnecting: "কল সংযুক্ত হচ্ছে", cueSpeaking: "{who} কথা বলছেন। শুনুন।", cueListening: "এবার আপনার পালা। এখন বলুন।", micBlocked: "মাইক্রোফোন ব্লক করা আছে। ব্রাউজারে অনুমতি দিন, তারপর আবার কল শুরু করুন চাপুন।",
  },
  tr: {
    language: 'Dil', flat: 'Daire {n}', question: 'Güvende misiniz?',
    safe: 'Güvendeyim', hurt: 'Yaralıyım', trapped: 'Ben veya başka biri mahsur kaldı',
    howMany: 'Kaç kişi mahsur?', fewer: 'Azalt', more: 'Artır', sendTrapped: 'Gönder',
    danger: 'Durum kötüleşirse 999’u arayın. Bulunduğunuz yer güvenliyse orada kalın.',
    needs: 'Neye ihtiyacınız var?', chooseAll: 'Uyanların hepsini seçin.',
    wheelchair: 'Tekerlekli sandalye kullanıyorum', medicine: 'İlaç', pets: 'Evcil hayvanım var', transport: 'Ulaşım', water: 'Su',
    send: 'Gönder', sending: 'Gönderiliyor', saved: 'Kaydedildi', failed: 'Gönderilemedi.', retry: 'Tekrar deneyin',
    demo: 'Yalnızca demo. Buradan gönderdiğiniz hiçbir şey kimseye ulaşmaz.',
    emergency: 'Tehlikedeyseniz 999’u arayın.', unknownLink: 'Bu bağlantıyı tanımıyoruz.',
    placeReady: 'Kalacağınız yer hazır.', seePlace: 'Nereye gideceğinizi görün',
    talkTitle: "{who} ile konuşun", talkIntro: "Dilinizde otomatik bir arama. Konuşabilir veya yazabilirsiniz.", startCall: "Aramayı başlat", endCall: "Aramayı bitir", typeAnswer: "Yanıtınızı yazın", cueConnecting: "Arama bağlanıyor", cueSpeaking: "{who} konuşuyor. Dinleyin.", cueListening: "Sıra sizde. Şimdi konuşun.", micBlocked: "Mikrofon engellenmiş. Tarayıcıdan izin verin, sonra Aramayı başlat düğmesine tekrar basın.",
  },
  pl: {
    language: 'Język', flat: 'Mieszkanie {n}', question: 'Czy nic Ci nie grozi?',
    safe: 'Nic mi nie grozi', hurt: 'Mam obrażenia', trapped: 'Ja lub ktoś inny nie może się wydostać',
    howMany: 'Ile osób nie może się wydostać?', fewer: 'Mniej', more: 'Więcej', sendTrapped: 'Wyślij',
    danger: 'Jeśli sytuacja się pogorszy, zadzwoń pod 999. Jeśli tam, gdzie jesteś, jest bezpiecznie, zostań na miejscu.',
    needs: 'Czego potrzebujesz?', chooseAll: 'Zaznacz wszystko, co pasuje.',
    wheelchair: 'Poruszam się na wózku', medicine: 'Leki', pets: 'Mam zwierzę', transport: 'Transport', water: 'Woda',
    send: 'Wyślij', sending: 'Wysyłanie', saved: 'Zapisano', failed: 'Nie wysłano.', retry: 'Spróbuj ponownie',
    demo: 'Tylko demo. Nic, co tu wyślesz, do nikogo nie dotrze.',
    emergency: 'Jeśli grozi Ci niebezpieczeństwo, zadzwoń pod 999.', unknownLink: 'Nie rozpoznajemy tego linku.',
    placeReady: 'Miejsce noclegu jest gotowe.', seePlace: 'Zobacz, dokąd iść',
    talkTitle: "Porozmawiaj z {who}", talkIntro: "Automatyczna rozmowa w Twoim języku. Możesz mówić lub pisać.", startCall: "Rozpocznij rozmowę", endCall: "Zakończ rozmowę", typeAnswer: "Wpisz odpowiedź", cueConnecting: "Łączenie rozmowy", cueSpeaking: "{who} mówi. Słuchaj.", cueListening: "Twoja kolej. Mów teraz.", micBlocked: "Mikrofon jest zablokowany. Zezwól na niego w przeglądarce, potem naciśnij Rozpocznij rozmowę ponownie.",
  },
  so: {
    language: 'Luqadda', flat: 'Guriga {n}', question: 'Ma nabad baad tahay?',
    safe: 'Nabad baan ahay', hurt: 'Waan dhaawacanahay', trapped: 'Aniga ama qof kale ayaa go’doonsan',
    howMany: 'Immisa qof ayaa go’doonsan?', fewer: 'Yaree', more: 'Kordhi', sendTrapped: 'Dir',
    danger: 'Haddii xaaladdu ka sii darto wac 999. Haddii meesha aad joogto ay ammaan tahay, halkaas joog.',
    needs: 'Maxaad u baahan tahay?', chooseAll: 'Dooro dhammaan kuwa ku khuseeya.',
    wheelchair: 'Waxaan isticmaalaa kursiga curyaanka', medicine: 'Daawo', pets: 'Waxaan leeyahay xayawaan guri', transport: 'Gaadiid', water: 'Biyo',
    send: 'Dir', sending: 'Waa la dirayaa', saved: 'Waa la kaydiyey', failed: 'Lama dirin.', retry: 'Mar kale isku day',
    demo: 'Waa tijaabo oo keliya. Waxba aad halkan ka dirtaa cidna ma gaarayaan.',
    emergency: 'Haddii aad khatar ku jirto, wac 999.', unknownLink: 'Linkigan ma aqoonsanno.',
    placeReady: 'Meel aad ku nagaato ayaa diyaar ah.', seePlace: 'Arag meesha aad aadayso',
    talkTitle: "La hadal {who}", talkIntro: "Wicitaan toos ah oo luqaddaada ku jira. Waad hadli kartaa ama qori kartaa.", startCall: "Bilow wicitaanka", endCall: "Soo gaba wicitaanka", typeAnswer: "Qor jawaabtaada", cueConnecting: "Wicitaanka ayaa la xirayaa", cueSpeaking: "{who} ayaa hadlaya. Dhegayso.", cueListening: "Waa markaagii. Hadda hadal.", micBlocked: "Makarafoonka waa la xannibay. Ogolow browser-kaaga, kadibna mar kale taabo Bilow wicitaanka.",
  },
  es: {
    language: 'Idioma', flat: 'Piso {n}', question: '¿Está a salvo?',
    safe: 'Estoy a salvo', hurt: 'Tengo heridas', trapped: 'No puedo salir, o alguien no puede salir',
    howMany: '¿Cuántas personas están atrapadas?', fewer: 'Menos', more: 'Más', sendTrapped: 'Enviar',
    danger: 'Llame al 999 si la situación empeora. Si el lugar donde está es seguro, quédese allí.',
    needs: '¿Qué necesita?', chooseAll: 'Elija todo lo que corresponda.',
    wheelchair: 'Uso silla de ruedas', medicine: 'Medicamentos', pets: 'Tengo una mascota', transport: 'Transporte', water: 'Agua',
    send: 'Enviar', sending: 'Enviando', saved: 'Guardado', failed: 'No se ha enviado.', retry: 'Intentar de nuevo',
    demo: 'Solo es una demostración. Nada de lo que envíes aquí le llega a nadie.',
    emergency: 'Si está en peligro, llame al 999.', unknownLink: 'No reconocemos este enlace.',
    placeReady: 'Ya hay un lugar donde puede alojarse.', seePlace: 'Ver adónde ir',
    talkTitle: "Habla con {who}", talkIntro: "Una llamada automática en tu idioma. Puedes hablar o escribir.", startCall: "Iniciar llamada", endCall: "Terminar llamada", typeAnswer: "Escribe tu respuesta", cueConnecting: "Conectando la llamada", cueSpeaking: "{who} está hablando. Escucha.", cueListening: "Es tu turno. Habla ahora.", micBlocked: "El micrófono está bloqueado. Permítelo en tu navegador y vuelve a pulsar Iniciar llamada.",
  },
  ar: {
    language: 'اللغة', flat: 'الشقة {n}', question: 'هل أنت بأمان؟',
    safe: 'أنا بأمان', hurt: 'لدي إصابة', trapped: 'أنا عالق أو هناك شخص عالق',
    howMany: 'كم عدد العالقين؟', fewer: 'أقل', more: 'أكثر', sendTrapped: 'إرسال',
    danger: 'اتصل بالرقم 999 إذا ساءت الحالة. إذا كان مكانك آمنًا فابقَ فيه.',
    needs: 'ماذا تحتاج؟', chooseAll: 'اختر كل ما ينطبق.',
    wheelchair: 'أستخدم كرسيًا متحركًا', medicine: 'دواء', pets: 'لدي حيوان أليف', transport: 'وسيلة نقل', water: 'ماء',
    send: 'إرسال', sending: 'جارٍ الإرسال', saved: 'تم الحفظ', failed: 'لم يتم الإرسال.', retry: 'حاول مرة أخرى',
    demo: 'هذا عرض تجريبي فقط. لا يصل أي شيء ترسله هنا إلى أي شخص.',
    emergency: 'إذا كنت في خطر، اتصل بالرقم 999.', unknownLink: 'لا نتعرف على هذا الرابط.',
    placeReady: 'تم تجهيز مكان لإقامتك.', seePlace: 'اعرف إلى أين تذهب',
    talkTitle: "تحدّث مع {who}", talkIntro: "مكالمة آلية بلغتك. يمكنك التحدث أو الكتابة.", startCall: "ابدأ المكالمة", endCall: "أنهِ المكالمة", typeAnswer: "اكتب إجابتك", cueConnecting: "جارٍ توصيل المكالمة", cueSpeaking: "{who} يتحدث. استمع.", cueListening: "دورك الآن. تحدّث.", micBlocked: "الميكروفون محظور. اسمح به في المتصفح ثم اضغط «ابدأ المكالمة» مرة أخرى.",
  },
  pt: {
    language: 'Idioma', flat: 'Apartamento {n}', question: 'Você está em segurança?',
    safe: 'Estou em segurança', hurt: 'Tenho ferimentos', trapped: 'Não consigo sair, ou alguém não consegue',
    howMany: 'Quantas pessoas estão presas?', fewer: 'Menos', more: 'Mais', sendTrapped: 'Enviar',
    danger: 'Ligue 999 se a situação piorar. Se o lugar onde você está for seguro, fique aí.',
    needs: 'Do que você precisa?', chooseAll: 'Escolha tudo o que se aplica.',
    wheelchair: 'Uso cadeira de rodas', medicine: 'Remédios', pets: 'Tenho um animal de estimação', transport: 'Transporte', water: 'Água',
    send: 'Enviar', sending: 'Enviando', saved: 'Salvo', failed: 'Não foi enviado.', retry: 'Tentar novamente',
    demo: 'Apenas demonstração. Nada do que você enviar aqui chega a alguém.',
    emergency: 'Se estiver em perigo, ligue 999.', unknownLink: 'Não reconhecemos este link.',
    placeReady: 'Há um lugar pronto para você ficar.', seePlace: 'Ver para onde ir',
    talkTitle: "Fale com {who}", talkIntro: "Uma chamada automática no seu idioma. Pode falar ou escrever.", startCall: "Iniciar chamada", endCall: "Terminar chamada", typeAnswer: "Escreva a sua resposta", cueConnecting: "A ligar a chamada", cueSpeaking: "{who} está a falar. Ouça.", cueListening: "É a sua vez. Fale agora.", micBlocked: "O microfone está bloqueado. Permita-o no navegador e volte a carregar em Iniciar chamada.",
  },
  fr: {
    language: 'Langue', flat: 'Appartement {n}', question: 'Êtes-vous en sécurité ?',
    safe: 'Je suis en sécurité', hurt: 'J’ai une blessure', trapped: 'Je ne peux pas sortir, ou quelqu’un ne peut pas',
    howMany: 'Combien de personnes sont coincées ?', fewer: 'Moins', more: 'Plus', sendTrapped: 'Envoyer',
    danger: 'Appelez le 999 si la situation s’aggrave. Si l’endroit où vous êtes est sûr, restez-y.',
    needs: 'De quoi avez-vous besoin ?', chooseAll: 'Choisissez tout ce qui vous concerne.',
    wheelchair: 'J’utilise un fauteuil roulant', medicine: 'Médicaments', pets: 'J’ai un animal', transport: 'Transport', water: 'Eau',
    send: 'Envoyer', sending: 'Envoi en cours', saved: 'Enregistré', failed: 'Non envoyé.', retry: 'Réessayer',
    demo: "Démo uniquement. Rien de ce que vous envoyez ici n'arrive à qui que ce soit.",
    emergency: 'Si vous êtes en danger, appelez le 999.', unknownLink: 'Nous ne reconnaissons pas ce lien.',
    placeReady: 'Un hébergement est prêt pour vous.', seePlace: 'Voir où aller',
    talkTitle: "Parlez à {who}", talkIntro: "Un appel automatique dans votre langue. Vous pouvez parler ou écrire.", startCall: "Démarrer l'appel", endCall: "Terminer l'appel", typeAnswer: "Écrivez votre réponse", cueConnecting: "Connexion de l'appel", cueSpeaking: "{who} parle. Écoutez.", cueListening: "À vous. Parlez maintenant.", micBlocked: "Le micro est bloqué. Autorisez-le dans votre navigateur, puis appuyez de nouveau sur Démarrer l'appel.",
  },
  zh: {
    language: '语言', flat: '{n} 室', question: '您现在安全吗？',
    safe: '我很安全', hurt: '我受伤了', trapped: '我或其他人被困住了',
    howMany: '有多少人被困？', fewer: '减少', more: '增加', sendTrapped: '发送',
    danger: '如果情况恶化，请拨打 999。如果您所在的地方安全，请留在原地。',
    needs: '您需要什么？', chooseAll: '请选择所有符合的选项。',
    wheelchair: '我使用轮椅', medicine: '药物', pets: '我有宠物', transport: '交通接送', water: '饮用水',
    send: '发送', sending: '正在发送', saved: '已保存', failed: '未发送成功。', retry: '重试',
    demo: '仅为演示。您在此发送的任何内容都不会送达任何人。',
    emergency: '如果您处于危险中，请拨打 999。', unknownLink: '无法识别此链接。',
    placeReady: '您的住处已安排好。', seePlace: '查看要去哪里',
    talkTitle: "与{who}通话", talkIntro: "用您的语言进行的自动通话。您可以说话或打字。", startCall: "开始通话", endCall: "结束通话", typeAnswer: "输入您的回答", cueConnecting: "正在接通", cueSpeaking: "{who}正在说话，请听。", cueListening: "轮到您了，请现在说话。", micBlocked: "麦克风已被阻止。请在浏览器中允许，然后再次点击“开始通话”。",
  },
  ja: {
    language: '言語', flat: '{n}号室', question: 'ご無事ですか。',
    safe: '無事です', hurt: 'けがをしています', trapped: '自分か誰かが閉じ込められています',
    howMany: '何人が閉じ込められていますか。', fewer: '減らす', more: '増やす', sendTrapped: '送信',
    danger: '状況が悪くなったら999に電話してください。今いる場所が安全なら、そこにいてください。',
    needs: '何が必要ですか。', chooseAll: '当てはまるものをすべて選んでください。',
    wheelchair: '車いすを使っています', medicine: '薬', pets: 'ペットがいます', transport: '移動手段', water: '水',
    send: '送信', sending: '送信しています', saved: '保存しました', failed: '送信できませんでした。', retry: 'もう一度試す',
    demo: 'これはデモです。ここから送信した内容は誰にも届きません。',
    emergency: '危険な場合は999に電話してください。', unknownLink: 'このリンクは確認できません。',
    placeReady: '滞在先の準備ができました。', seePlace: '行き先を見る',
    talkTitle: "{who}と話す", talkIntro: "お客様の言語での自動通話です。話すか、入力してください。", startCall: "通話を開始", endCall: "通話を終了", typeAnswer: "回答を入力", cueConnecting: "接続中", cueSpeaking: "{who}が話しています。お聞きください。", cueListening: "あなたの番です。今すぐ話してください。", micBlocked: "マイクがブロックされています。ブラウザーで許可してから、もう一度「通話を開始」を押してください。",
  },
  hi: {
    language: 'भाषा', flat: 'फ़्लैट {n}', question: 'क्या आप सुरक्षित हैं?',
    safe: 'मैं सुरक्षित हूँ', hurt: 'मुझे चोट लगी है', trapped: 'मैं या कोई और फँसा है',
    howMany: 'कितने लोग फँसे हैं?', fewer: 'घटाएँ', more: 'बढ़ाएँ', sendTrapped: 'भेजें',
    danger: 'हालत बिगड़े तो 999 पर फ़ोन करें। अगर आप जहाँ हैं वह जगह सुरक्षित है, तो वहीं रहें।',
    needs: 'आपको क्या चाहिए?', chooseAll: 'जो भी लागू हो, सब चुनें।',
    wheelchair: 'मैं व्हीलचेयर इस्तेमाल करता/करती हूँ', medicine: 'दवा', pets: 'मेरे पास पालतू जानवर है', transport: 'आने-जाने का साधन', water: 'पानी',
    send: 'भेजें', sending: 'भेजा जा रहा है', saved: 'सहेज लिया गया', failed: 'नहीं भेजा गया।', retry: 'फिर कोशिश करें',
    demo: 'यह सिर्फ़ डेमो है। आप यहाँ से जो भी भेजेंगे, वह किसी तक नहीं पहुँचेगा।',
    emergency: 'अगर आप खतरे में हैं, तो 999 पर फ़ोन करें।', unknownLink: 'हम इस लिंक को नहीं पहचानते।',
    placeReady: 'आपके ठहरने की जगह तैयार है।', seePlace: 'देखें कहाँ जाना है',
    talkTitle: "{who} से बात करें", talkIntro: "आपकी भाषा में एक स्वचालित कॉल। आप बोल सकते हैं या लिख सकते हैं।", startCall: "कॉल शुरू करें", endCall: "कॉल समाप्त करें", typeAnswer: "अपना उत्तर लिखें", cueConnecting: "कॉल जुड़ रही है", cueSpeaking: "{who} बोल रहे हैं। सुनिए।", cueListening: "अब आपकी बारी है। अभी बोलिए।", micBlocked: "माइक्रोफ़ोन ब्लॉक है। ब्राउज़र में अनुमति दें, फिर \"कॉल शुरू करें\" फिर से दबाएँ।",
  },
  ur: {
    language: 'زبان', flat: 'فلیٹ {n}', question: 'کیا آپ محفوظ ہیں؟',
    safe: 'میں محفوظ ہوں', hurt: 'مجھے چوٹ لگی ہے', trapped: 'میں یا کوئی اور پھنسا ہوا ہے',
    howMany: 'کتنے لوگ پھنسے ہوئے ہیں؟', fewer: 'کم کریں', more: 'زیادہ کریں', sendTrapped: 'بھیجیں',
    danger: 'حالت بگڑے تو 999 پر فون کریں۔ اگر آپ جہاں ہیں وہ جگہ محفوظ ہے تو وہیں رہیں۔',
    needs: 'آپ کو کیا چاہیے؟', chooseAll: 'جو بھی لاگو ہو سب منتخب کریں۔',
    wheelchair: 'میں وہیل چیئر استعمال کرتا/کرتی ہوں', medicine: 'دوا', pets: 'میرے پاس پالتو جانور ہے', transport: 'سواری', water: 'پانی',
    send: 'بھیجیں', sending: 'بھیجا جا رہا ہے', saved: 'محفوظ ہو گیا', failed: 'نہیں بھیجا گیا۔', retry: 'دوبارہ کوشش کریں',
    demo: 'یہ صرف ڈیمو ہے۔ آپ یہاں سے جو بھیجیں گے وہ کسی تک نہیں پہنچے گا۔',
    emergency: 'اگر آپ خطرے میں ہیں تو 999 پر فون کریں۔', unknownLink: 'ہم اس لنک کو نہیں پہچانتے۔',
    placeReady: 'آپ کے ٹھہرنے کی جگہ تیار ہے۔', seePlace: 'دیکھیں کہاں جانا ہے',
    talkTitle: "{who} سے بات کریں", talkIntro: "آپ کی زبان میں ایک خودکار کال۔ آپ بول سکتے ہیں یا لکھ سکتے ہیں۔", startCall: "کال شروع کریں", endCall: "کال ختم کریں", typeAnswer: "اپنا جواب لکھیں", cueConnecting: "کال جوڑی جا رہی ہے", cueSpeaking: "{who} بول رہے ہیں۔ سنیں۔", cueListening: "اب آپ کی باری ہے۔ ابھی بولیں۔", micBlocked: "مائیکروفون بلاک ہے۔ براؤزر میں اجازت دیں، پھر دوبارہ \"کال شروع کریں\" دبائیں۔",
  },
  ne: {
    language: 'भाषा', flat: 'फ्ल्याट {n}', question: 'के तपाईं सुरक्षित हुनुहुन्छ?',
    safe: 'म सुरक्षित छु', hurt: 'मलाई चोट लागेको छ', trapped: 'म वा अरू कोही फसेको छ',
    howMany: 'कति जना फसेका छन्?', fewer: 'घटाउनुहोस्', more: 'बढाउनुहोस्', sendTrapped: 'पठाउनुहोस्',
    danger: 'अवस्था बिग्रिए 999 मा फोन गर्नुहोस्। तपाईं भएको ठाउँ सुरक्षित छ भने त्यहीँ बस्नुहोस्।',
    needs: 'तपाईंलाई के चाहिन्छ?', chooseAll: 'लागू हुने सबै छान्नुहोस्।',
    wheelchair: 'म ह्वीलचेयर प्रयोग गर्छु', medicine: 'औषधि', pets: 'मसँग घरपालुवा जनावर छ', transport: 'यातायात', water: 'पानी',
    send: 'पठाउनुहोस्', sending: 'पठाइँदै छ', saved: 'सुरक्षित गरियो', failed: 'पठाइएन।', retry: 'फेरि प्रयास गर्नुहोस्',
    demo: 'यो डेमो मात्र हो। तपाईंले यहाँबाट पठाएको कुरा कसैसम्म पुग्दैन।',
    emergency: 'तपाईं खतरामा हुनुहुन्छ भने 999 मा फोन गर्नुहोस्।', unknownLink: 'हामी यो लिङ्क चिन्दैनौँ।',
    placeReady: 'तपाईं बस्ने ठाउँ तयार छ।', seePlace: 'कहाँ जाने हेर्नुहोस्',
    talkTitle: "{who} सँग कुरा गर्नुहोस्", talkIntro: "तपाईंको भाषामा स्वचालित कल। तपाईं बोल्न वा टाइप गर्न सक्नुहुन्छ।", startCall: "कल सुरु गर्नुहोस्", endCall: "कल समाप्त गर्नुहोस्", typeAnswer: "आफ्नो जवाफ टाइप गर्नुहोस्", cueConnecting: "कल जोडिँदैछ", cueSpeaking: "{who} बोल्दै हुनुहुन्छ। सुन्नुहोस्।", cueListening: "अब तपाईंको पालो। अहिले बोल्नुहोस्।", micBlocked: "माइक्रोफोन रोकिएको छ। ब्राउजरमा अनुमति दिनुहोस्, त्यसपछि फेरि \"कल सुरु गर्नुहोस्\" थिच्नुहोस्।",
  },
  id: {
    language: 'Bahasa', flat: 'Unit {n}', question: 'Apakah Anda aman?',
    safe: 'Saya aman', hurt: 'Saya terluka', trapped: 'Saya atau orang lain terjebak',
    howMany: 'Berapa orang yang terjebak?', fewer: 'Kurangi', more: 'Tambah', sendTrapped: 'Kirim',
    danger: 'Hubungi 999 jika keadaan memburuk. Jika tempat Anda aman, tetaplah di sana.',
    needs: 'Apa yang Anda butuhkan?', chooseAll: 'Pilih semua yang sesuai.',
    wheelchair: 'Saya memakai kursi roda', medicine: 'Obat', pets: 'Saya punya hewan peliharaan', transport: 'Transportasi', water: 'Air',
    send: 'Kirim', sending: 'Mengirim', saved: 'Tersimpan', failed: 'Tidak terkirim.', retry: 'Coba lagi',
    demo: 'Hanya demo. Apa pun yang Anda kirim di sini tidak sampai ke siapa pun.',
    emergency: 'Jika Anda dalam bahaya, hubungi 999.', unknownLink: 'Kami tidak mengenali tautan ini.',
    placeReady: 'Tempat menginap sudah siap untuk Anda.', seePlace: 'Lihat tujuan Anda',
    talkTitle: "Bicara dengan {who}", talkIntro: "Panggilan otomatis dalam bahasa Anda. Anda bisa berbicara atau mengetik.", startCall: "Mulai panggilan", endCall: "Akhiri panggilan", typeAnswer: "Ketik jawaban Anda", cueConnecting: "Menyambungkan panggilan", cueSpeaking: "{who} sedang berbicara. Dengarkan.", cueListening: "Giliran Anda. Bicaralah sekarang.", micBlocked: "Mikrofon diblokir. Izinkan di browser Anda, lalu tekan Mulai panggilan lagi.",
  },
  fil: {
    language: 'Wika', flat: 'Flat {n}', question: 'Ligtas ka ba?',
    safe: 'Ligtas ako', hurt: 'Nasaktan ako', trapped: 'Ako o may ibang naipit',
    howMany: 'Ilang tao ang naipit?', fewer: 'Bawasan', more: 'Dagdagan', sendTrapped: 'Ipadala',
    danger: 'Tumawag sa 999 kung lumala. Kung ligtas ang kinaroroonan mo, manatili roon.',
    needs: 'Ano ang kailangan mo?', chooseAll: 'Piliin ang lahat ng naaangkop.',
    wheelchair: 'Gumagamit ako ng wheelchair', medicine: 'Gamot', pets: 'May alaga akong hayop', transport: 'Sasakyan', water: 'Tubig',
    send: 'Ipadala', sending: 'Ipinapadala', saved: 'Na-save', failed: 'Hindi naipadala.', retry: 'Subukan muli',
    demo: 'Demo lang ito. Walang makakatanggap ng anumang ipadala mo rito.',
    emergency: 'Kung nasa panganib ka, tumawag sa 999.', unknownLink: 'Hindi namin kilala ang link na ito.',
    placeReady: 'May handa nang matutuluyan para sa iyo.', seePlace: 'Tingnan kung saan pupunta',
    talkTitle: "Makipag-usap kay {who}", talkIntro: "Awtomatikong tawag sa iyong wika. Maaari kang magsalita o mag-type.", startCall: "Simulan ang tawag", endCall: "Tapusin ang tawag", typeAnswer: "I-type ang sagot mo", cueConnecting: "Kumokonekta ang tawag", cueSpeaking: "Nagsasalita si {who}. Makinig.", cueListening: "Ikaw naman. Magsalita ka na.", micBlocked: "Naka-block ang mikropono. Payagan ito sa browser mo, pagkatapos pindutin ulit ang Simulan ang tawag.",
  },
  vi: {
    language: 'Ngôn ngữ', flat: 'Căn hộ {n}', question: 'Bạn có an toàn không?',
    safe: 'Tôi an toàn', hurt: 'Tôi bị thương', trapped: 'Tôi hoặc ai đó bị mắc kẹt',
    howMany: 'Có bao nhiêu người bị mắc kẹt?', fewer: 'Giảm', more: 'Tăng', sendTrapped: 'Gửi',
    danger: 'Gọi 999 nếu tình hình xấu đi. Nếu nơi bạn đang ở an toàn, hãy ở lại đó.',
    needs: 'Bạn cần gì?', chooseAll: 'Chọn tất cả mục phù hợp.',
    wheelchair: 'Tôi dùng xe lăn', medicine: 'Thuốc', pets: 'Tôi có thú nuôi', transport: 'Phương tiện đi lại', water: 'Nước',
    send: 'Gửi', sending: 'Đang gửi', saved: 'Đã lưu', failed: 'Chưa gửi được.', retry: 'Thử lại',
    demo: 'Chỉ là bản demo. Những gì bạn gửi ở đây sẽ không đến được với ai.',
    emergency: 'Nếu bạn đang gặp nguy hiểm, hãy gọi 999.', unknownLink: 'Chúng tôi không nhận ra liên kết này.',
    placeReady: 'Đã có chỗ ở cho bạn.', seePlace: 'Xem nơi cần đến',
    talkTitle: "Nói chuyện với {who}", talkIntro: "Cuộc gọi tự động bằng ngôn ngữ của bạn. Bạn có thể nói hoặc gõ.", startCall: "Bắt đầu cuộc gọi", endCall: "Kết thúc cuộc gọi", typeAnswer: "Gõ câu trả lời của bạn", cueConnecting: "Đang kết nối cuộc gọi", cueSpeaking: "{who} đang nói. Hãy lắng nghe.", cueListening: "Đến lượt bạn. Hãy nói ngay.", micBlocked: "Micrô đang bị chặn. Hãy cho phép trong trình duyệt, rồi nhấn Bắt đầu cuộc gọi lại.",
  },
  th: {
    language: 'ภาษา', flat: 'ห้อง {n}', question: 'คุณปลอดภัยไหม',
    safe: 'ฉันปลอดภัย', hurt: 'ฉันบาดเจ็บ', trapped: 'ฉันหรือคนอื่นติดอยู่',
    howMany: 'มีคนติดอยู่กี่คน', fewer: 'ลด', more: 'เพิ่ม', sendTrapped: 'ส่ง',
    danger: 'โทร 999 หากอาการหรือสถานการณ์แย่ลง ถ้าจุดที่คุณอยู่ปลอดภัย ให้อยู่ที่นั่น',
    needs: 'คุณต้องการอะไร', chooseAll: 'เลือกทุกข้อที่ตรงกับคุณ',
    wheelchair: 'ฉันใช้รถเข็น', medicine: 'ยา', pets: 'ฉันมีสัตว์เลี้ยง', transport: 'การเดินทาง', water: 'น้ำ',
    send: 'ส่ง', sending: 'กำลังส่ง', saved: 'บันทึกแล้ว', failed: 'ส่งไม่สำเร็จ', retry: 'ลองอีกครั้ง',
    demo: 'นี่เป็นเพียงการสาธิต สิ่งที่คุณส่งที่นี่จะไม่ไปถึงใคร',
    emergency: 'หากคุณตกอยู่ในอันตราย โทร 999', unknownLink: 'เราไม่รู้จักลิงก์นี้',
    placeReady: 'ที่พักของคุณพร้อมแล้ว', seePlace: 'ดูว่าต้องไปที่ไหน',
    talkTitle: "คุยกับ {who}", talkIntro: "สายอัตโนมัติในภาษาของคุณ คุณพูดหรือพิมพ์ก็ได้", startCall: "เริ่มการโทร", endCall: "จบการโทร", typeAnswer: "พิมพ์คำตอบของคุณ", cueConnecting: "กำลังเชื่อมต่อสาย", cueSpeaking: "{who} กำลังพูด โปรดฟัง", cueListening: "ถึงตาคุณแล้ว พูดได้เลย", micBlocked: "ไมโครโฟนถูกบล็อก โปรดอนุญาตในเบราว์เซอร์ แล้วกด เริ่มการโทร อีกครั้ง",
  },
  my: {
    language: 'ဘာသာစကား', flat: 'အခန်း {n}', question: 'ဘေးကင်းရဲ့လား။',
    safe: 'ကျွန်ုပ် ဘေးကင်းပါတယ်', hurt: 'ကျွန်ုပ် ဒဏ်ရာရထားပါတယ်', trapped: 'ကျွန်ုပ် သို့မဟုတ် တစ်စုံတစ်ဦး ပိတ်မိနေပါတယ်',
    howMany: 'လူဘယ်နှစ်ယောက် ပိတ်မိနေသလဲ။', fewer: 'လျှော့ရန်', more: 'တိုးရန်', sendTrapped: 'ပို့ရန်',
    danger: 'အခြေအနေ ပိုဆိုးလာရင် 999 ကို ခေါ်ပါ။ သင်ရှိနေတဲ့ နေရာ ဘေးကင်းရင် အဲဒီမှာပဲ နေပါ။',
    needs: 'ဘာလိုအပ်ပါသလဲ။', chooseAll: 'သက်ဆိုင်သမျှ အားလုံးကို ရွေးပါ။',
    wheelchair: 'ဘီးတပ်ကုလားထိုင် သုံးပါတယ်', medicine: 'ဆေးဝါး', pets: 'အိမ်မွေးတိရစ္ဆာန် ရှိပါတယ်', transport: 'သွားလာရေး', water: 'ရေ',
    send: 'ပို့ရန်', sending: 'ပို့နေပါတယ်', saved: 'သိမ်းပြီးပါပြီ', failed: 'မပို့နိုင်ခဲ့ပါ။', retry: 'ထပ်ကြိုးစားရန်',
    demo: 'ဒါ သရုပ်ပြမှုသာ ဖြစ်ပါတယ်။ ဒီကနေ ပို့သမျှ ဘယ်သူ့ဆီမှ မရောက်ပါ။',
    emergency: 'အန္တရာယ်ရှိနေရင် 999 ကို ခေါ်ပါ။', unknownLink: 'ဒီလင့်ခ်ကို ကျွန်ုပ်တို့ မသိရှိပါ။',
    placeReady: 'သင်နေရန် နေရာ အဆင်သင့်ဖြစ်ပါပြီ။', seePlace: 'ဘယ်သွားရမလဲ ကြည့်ရန်',
    talkTitle: "{who} နှင့် ပြောပါ", talkIntro: "သင့်ဘာသာစကားဖြင့် အလိုအလျောက်ခေါ်ဆိုမှု။ ပြောနိုင်သည် သို့မဟုတ် ရိုက်နိုင်သည်။", startCall: "ခေါ်ဆိုမှု စတင်ပါ", endCall: "ခေါ်ဆိုမှု ပြီးဆုံးပါ", typeAnswer: "သင့်အဖြေကို ရိုက်ပါ", cueConnecting: "ခေါ်ဆိုမှု ချိတ်ဆက်နေသည်", cueSpeaking: "{who} ပြောနေသည်။ နားထောင်ပါ။", cueListening: "သင့်အလှည့်ပါ။ ယခု ပြောပါ။", micBlocked: "မိုက်ခရိုဖုန်း ပိတ်ထားသည်။ ဘရောက်ဇာတွင် ခွင့်ပြုပြီး \"ခေါ်ဆိုမှု စတင်ပါ\" ကို ထပ်နှိပ်ပါ။",
  },
  ms: {
    language: 'Bahasa', flat: 'Unit {n}', question: 'Adakah anda selamat?',
    safe: 'Saya selamat', hurt: 'Saya cedera', trapped: 'Saya atau orang lain terperangkap',
    howMany: 'Berapa orang yang terperangkap?', fewer: 'Kurangkan', more: 'Tambah', sendTrapped: 'Hantar',
    danger: 'Hubungi 999 jika keadaan bertambah teruk. Jika tempat anda selamat, kekal di situ.',
    needs: 'Apa yang anda perlukan?', chooseAll: 'Pilih semua yang berkenaan.',
    wheelchair: 'Saya menggunakan kerusi roda', medicine: 'Ubat', pets: 'Saya ada haiwan peliharaan', transport: 'Pengangkutan', water: 'Air',
    send: 'Hantar', sending: 'Menghantar', saved: 'Disimpan', failed: 'Tidak dihantar.', retry: 'Cuba lagi',
    demo: 'Demo sahaja. Apa-apa yang anda hantar di sini tidak akan sampai kepada sesiapa.',
    emergency: 'Jika anda dalam bahaya, hubungi 999.', unknownLink: 'Kami tidak mengenali pautan ini.',
    placeReady: 'Tempat tinggal sudah sedia untuk anda.', seePlace: 'Lihat tempat yang perlu dituju',
    talkTitle: "Bercakap dengan {who}", talkIntro: "Panggilan automatik dalam bahasa anda. Anda boleh bercakap atau menaip.", startCall: "Mulakan panggilan", endCall: "Tamatkan panggilan", typeAnswer: "Taip jawapan anda", cueConnecting: "Menyambungkan panggilan", cueSpeaking: "{who} sedang bercakap. Dengar.", cueListening: "Giliran anda. Cakap sekarang.", micBlocked: "Mikrofon disekat. Benarkan dalam pelayar anda, kemudian tekan Mulakan panggilan sekali lagi.",
  },
  ta: {
    language: 'மொழி', flat: 'வீடு {n}', question: 'நீங்கள் பாதுகாப்பாக இருக்கிறீர்களா?',
    safe: 'நான் பாதுகாப்பாக இருக்கிறேன்', hurt: 'எனக்குக் காயம் ஏற்பட்டுள்ளது', trapped: 'நான் அல்லது வேறொருவர் சிக்கியுள்ளார்',
    howMany: 'எத்தனை பேர் சிக்கியுள்ளனர்?', fewer: 'குறை', more: 'கூட்டு', sendTrapped: 'அனுப்பு',
    danger: 'நிலைமை மோசமானால் 999 ஐ அழைக்கவும். நீங்கள் இருக்கும் இடம் பாதுகாப்பாக இருந்தால் அங்கேயே இருங்கள்.',
    needs: 'உங்களுக்கு என்ன தேவை?', chooseAll: 'பொருந்தும் அனைத்தையும் தேர்ந்தெடுக்கவும்.',
    wheelchair: 'நான் சக்கர நாற்காலி பயன்படுத்துகிறேன்', medicine: 'மருந்து', pets: 'என்னிடம் செல்லப்பிராணி உள்ளது', transport: 'போக்குவரத்து', water: 'தண்ணீர்',
    send: 'அனுப்பு', sending: 'அனுப்பப்படுகிறது', saved: 'சேமிக்கப்பட்டது', failed: 'அனுப்பப்படவில்லை.', retry: 'மீண்டும் முயலவும்',
    demo: 'இது டெமோ மட்டுமே. நீங்கள் இங்கே அனுப்புவது யாருக்கும் சென்றடையாது.',
    emergency: 'நீங்கள் ஆபத்தில் இருந்தால் 999 ஐ அழைக்கவும்.', unknownLink: 'இந்த இணைப்பை எங்களால் அடையாளம் காண முடியவில்லை.',
    placeReady: 'நீங்கள் தங்குவதற்கான இடம் தயாராக உள்ளது.', seePlace: 'எங்கு செல்ல வேண்டும் என்று பாருங்கள்',
    talkTitle: "{who} உடன் பேசுங்கள்", talkIntro: "உங்கள் மொழியில் தானியங்கி அழைப்பு. நீங்கள் பேசலாம் அல்லது தட்டச்சு செய்யலாம்.", startCall: "அழைப்பைத் தொடங்கு", endCall: "அழைப்பை முடி", typeAnswer: "உங்கள் பதிலைத் தட்டச்சு செய்யுங்கள்", cueConnecting: "அழைப்பு இணைகிறது", cueSpeaking: "{who} பேசுகிறார். கேளுங்கள்.", cueListening: "இப்போது உங்கள் முறை. பேசுங்கள்.", micBlocked: "மைக்ரோஃபோன் தடுக்கப்பட்டுள்ளது. உலாவியில் அனுமதித்து, மீண்டும் \"அழைப்பைத் தொடங்கு\" அழுத்துங்கள்.",
  },
  fa: {
    language: 'زبان', flat: 'واحد {n}', question: 'آیا در امان هستید؟',
    safe: 'در امان هستم', hurt: 'آسیب دیده‌ام', trapped: 'من یا کس دیگری گیر افتاده است',
    howMany: 'چند نفر گیر افتاده‌اند؟', fewer: 'کمتر', more: 'بیشتر', sendTrapped: 'ارسال',
    danger: 'اگر وضعیت بدتر شد با 999 تماس بگیرید. اگر جایی که هستید امن است، همان‌جا بمانید.',
    needs: 'به چه چیزی نیاز دارید؟', chooseAll: 'همه موارد مرتبط را انتخاب کنید.',
    wheelchair: 'از ویلچر استفاده می‌کنم', medicine: 'دارو', pets: 'حیوان خانگی دارم', transport: 'وسیله رفت‌وآمد', water: 'آب',
    send: 'ارسال', sending: 'در حال ارسال', saved: 'ذخیره شد', failed: 'ارسال نشد.', retry: 'دوباره تلاش کنید',
    demo: 'فقط نسخه نمایشی است. هر چه اینجا بفرستید به دست هیچ‌کس نمی‌رسد.',
    emergency: 'اگر در خطر هستید، با 999 تماس بگیرید.', unknownLink: 'این پیوند را نمی‌شناسیم.',
    placeReady: 'محلی برای اقامت شما آماده است.', seePlace: 'ببینید کجا بروید',
    talkTitle: "با {who} صحبت کنید", talkIntro: "یک تماس خودکار به زبان شما. می‌توانید صحبت کنید یا تایپ کنید.", startCall: "شروع تماس", endCall: "پایان تماس", typeAnswer: "پاسخ خود را تایپ کنید", cueConnecting: "در حال برقراری تماس", cueSpeaking: "{who} صحبت می‌کند. گوش دهید.", cueListening: "نوبت شماست. حالا صحبت کنید.", micBlocked: "میکروفون مسدود است. در مرورگر اجازه دهید، سپس دوباره «شروع تماس» را بزنید.",
  },
  ps: {
    language: 'ژبه', flat: 'اپارتمان {n}', question: 'ایا تاسو خوندي یاست؟',
    safe: 'زه خوندي یم', hurt: 'زه ټپي یم', trapped: 'زه یا بل څوک بند پاتې دی',
    howMany: 'څو کسان بند پاتې دي؟', fewer: 'کم', more: 'زیات', sendTrapped: 'ولېږئ',
    danger: 'که حالت خراب شي 999 ته زنګ ووهئ. که هغه ځای چې تاسو پکې یاست خوندي وي، هلته پاتې شئ.',
    needs: 'تاسو څه ته اړتیا لرئ؟', chooseAll: 'ټول هغه څه وټاکئ چې پر تاسو تطبیقېږي.',
    wheelchair: 'زه ویلچېر کاروم', medicine: 'درمل', pets: 'زه کورنی ځناور لرم', transport: 'ترانسپورت', water: 'اوبه',
    send: 'ولېږئ', sending: 'لېږل کېږي', saved: 'خوندي شو', failed: 'ونه لېږل شو.', retry: 'بیا هڅه وکړئ',
    demo: 'دا یوازې ډیمو ده. هر څه چې دلته ولېږئ، هیچا ته نه رسېږي.',
    emergency: 'که په خطر کې یاست، 999 ته زنګ ووهئ.', unknownLink: 'موږ دا لینک نه پېژنو.',
    placeReady: 'ستاسو د اوسېدو ځای تیار دی.', seePlace: 'وګورئ چې چېرته لاړ شئ',
    talkTitle: "له {who} سره خبرې وکړئ", talkIntro: "ستاسو په ژبه یو اتوماتیک تلیفون. تاسو کولی شئ خبرې وکړئ یا ولیکئ.", startCall: "تلیفون پیل کړئ", endCall: "تلیفون پای ته ورسوئ", typeAnswer: "خپل ځواب ولیکئ", cueConnecting: "تلیفون نښلول کیږي", cueSpeaking: "{who} خبرې کوي. غوږ ونیسئ.", cueListening: "ستاسو وار دی. اوس خبرې وکړئ.", micBlocked: "مایکروفون بند دی. په براوزر کې اجازه ورکړئ، بیا یو ځل بیا «تلیفون پیل کړئ» کېکاږئ.",
  },
  sw: {
    language: 'Lugha', flat: 'Fleti {n}', question: 'Je, uko salama?',
    safe: 'Niko salama', hurt: 'Nimeumia', trapped: 'Mimi au mtu mwingine amekwama',
    howMany: 'Ni watu wangapi wamekwama?', fewer: 'Punguza', more: 'Ongeza', sendTrapped: 'Tuma',
    danger: 'Piga 999 hali ikizidi kuwa mbaya. Ikiwa mahali ulipo ni salama, kaa hapo.',
    needs: 'Unahitaji nini?', chooseAll: 'Chagua yote yanayokuhusu.',
    wheelchair: 'Ninatumia kiti cha magurudumu', medicine: 'Dawa', pets: 'Nina mnyama wa kufugwa', transport: 'Usafiri', water: 'Maji',
    send: 'Tuma', sending: 'Inatuma', saved: 'Imehifadhiwa', failed: 'Haikutumwa.', retry: 'Jaribu tena',
    demo: 'Hii ni onyesho tu. Chochote unachotuma hapa hakimfikii mtu yeyote.',
    emergency: 'Ukiwa hatarini, piga 999.', unknownLink: 'Hatutambui kiungo hiki.',
    placeReady: 'Mahali pa wewe kukaa pako tayari.', seePlace: 'Ona pa kwenda',
    talkTitle: "Zungumza na {who}", talkIntro: "Simu ya kiotomatiki kwa lugha yako. Unaweza kuzungumza au kuandika.", startCall: "Anza simu", endCall: "Maliza simu", typeAnswer: "Andika jibu lako", cueConnecting: "Inaunganisha simu", cueSpeaking: "{who} anazungumza. Sikiliza.", cueListening: "Zamu yako. Zungumza sasa.", micBlocked: "Maikrofoni imezuiwa. Iruhusu kwenye kivinjari chako, kisha bonyeza Anza simu tena.",
  },
  am: {
    language: 'ቋንቋ', flat: 'አፓርታማ {n}', question: 'ደህና ነዎት?',
    safe: 'ደህና ነኝ', hurt: 'ተጎድቻለሁ', trapped: 'እኔ ወይም ሌላ ሰው መውጣት አልቻልንም',
    howMany: 'ስንት ሰዎች መውጣት አልቻሉም?', fewer: 'ቀንስ', more: 'ጨምር', sendTrapped: 'ላክ',
    danger: 'ሁኔታው ከተባባሰ ወደ 999 ይደውሉ። ያሉበት ቦታ ደህና ከሆነ እዚያው ይቆዩ።',
    needs: 'ምን ያስፈልግዎታል?', chooseAll: 'የሚመለከትዎትን ሁሉ ይምረጡ።',
    wheelchair: 'ተሽከርካሪ ወንበር እጠቀማለሁ', medicine: 'መድኃኒት', pets: 'የቤት እንስሳ አለኝ', transport: 'መጓጓዣ', water: 'ውሃ',
    send: 'ላክ', sending: 'በመላክ ላይ', saved: 'ተቀምጧል', failed: 'አልተላከም።', retry: 'እንደገና ይሞክሩ',
    demo: 'ይህ ማሳያ ብቻ ነው። እዚህ የሚልኩት ምንም ነገር ለማንም አይደርስም።',
    emergency: 'አደጋ ላይ ከሆኑ ወደ 999 ይደውሉ።', unknownLink: 'ይህን ማገናኛ አናውቀውም።',
    placeReady: 'የሚያርፉበት ቦታ ተዘጋጅቷል።', seePlace: 'የት እንደሚሄዱ ይመልከቱ',
    talkTitle: "ከ{who} ጋር ይነጋገሩ", talkIntro: "በቋንቋዎ አውቶማቲክ ጥሪ። መናገር ወይም መጻፍ ይችላሉ።", startCall: "ጥሪ ይጀምሩ", endCall: "ጥሪ ያብቁ", typeAnswer: "መልስዎን ይጻፉ", cueConnecting: "ጥሪው እየተገናኘ ነው", cueSpeaking: "{who} እየተናገረ ነው። ያዳምጡ።", cueListening: "የእርስዎ ተራ ነው። አሁን ይናገሩ።", micBlocked: "ማይክሮፎኑ ታግዷል። በአሳሽዎ ውስጥ ይፍቀዱ፣ ከዚያ \"ጥሪ ይጀምሩ\" እንደገና ይጫኑ።",
  },
}
