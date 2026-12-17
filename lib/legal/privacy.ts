import type { Locale } from "@/lib/i18n/config";

/**
 * The privacy policy text, kept out of the UI dictionaries because it's long
 * prose. Update PRIVACY_UPDATED whenever the content changes.
 *
 * Keep it true to the code: if a new service starts receiving personal data
 * (analytics, crash reporting, a payment provider...), add it to "services".
 */
export const PRIVACY_UPDATED = "2026-12-17";

export type PrivacySection = {
  heading: string;
  /** Shown before the list. */
  paragraphs?: string[];
  items?: string[];
  /** Shown after the list. */
  note?: string;
};

const CONTACT = "almrzoq.academy@gmail.com";

const en: PrivacySection[] = [
  {
    heading: "Who we are",
    paragraphs: [
      `Almrzoq Academy ("we", "the academy") runs the website almrzoq.academy and the Almrzoq Academy mobile app. This policy explains what personal data we collect when you use them, why, and the choices you have. Questions: ${CONTACT}.`,
    ],
  },
  {
    heading: "Data we collect",
    items: [
      "Account details: your name, email address and, if you sign up with a password, a securely hashed version of it (we never store the password itself).",
      "Google sign-in: if you continue with Google, we receive your Google account ID, name, email address and profile photo.",
      "Profile details you choose to add: photo, phone number, date of birth, gender and bio.",
      "Learning activity: the courses you're enrolled in, the lessons you complete, and your class group membership.",
      "Payment records: the course, amount, date and status of payments. We do not receive or store your card details.",
      "Journal views: to count article views without tracking you, we store a one-way hash of your IP address and browser, which changes every day and can't be turned back into either.",
      "Basic technical logs kept by our hosting provider (such as IP address and request time) for security and troubleshooting.",
    ],
  },
  {
    heading: "How we use it",
    items: [
      "To create and secure your account and sign you in.",
      "To give you access to your courses, save your progress and show it on the website and in the app.",
      "To send emails you need, such as verifying your email address or resetting your password.",
      "To answer your messages and enrollment requests.",
      "To keep the service working, secure and free of abuse.",
    ],
    note: "We do not sell your personal data, we do not show ads, and we do not use your data for advertising or profiling.",
  },
  {
    heading: "Services that process data for us",
    paragraphs: ["We rely on these providers to run the academy. They process data only to provide their service to us:"],
    items: [
      "Vercel: hosting of the website and its servers.",
      "Supabase: our database, hosted in the European Union (Frankfurt).",
      "Mux: video hosting and streaming of course lessons.",
      "UploadThing: storage of uploaded files such as profile photos and course materials.",
      "Google: sign-in with Google.",
      "Resend: delivery of account emails.",
      "Expo: delivery of mobile app updates.",
    ],
  },
  {
    heading: "Cookies and storage on your device",
    items: [
      "Website: a sign-in cookie that keeps you signed in, and a cookie that remembers your language. We don't use advertising or analytics cookies.",
      "Mobile app: your sign-in token is kept in your device's secure storage. The app also saves recently loaded content on your device so it opens faster (removed when you sign out), and remembers where you stopped in each lesson.",
    ],
  },
  {
    heading: "How long we keep it",
    paragraphs: [
      "We keep your account data for as long as your account exists. When you delete your account, your profile, sign-in details, progress, enrollments and group memberships are deleted right away, and your uploaded profile photo is removed. Payment records are kept for the academy's accounts without your name or email. Hosting logs are kept for a short period by our provider.",
    ],
  },
  {
    heading: "Your choices and rights",
    items: [
      "View and update your details at any time from your profile, on the website or in the app.",
      "Delete your account from your profile (website or app) or at almrzoq.academy/delete-account.",
      `Ask us for a copy of your data or to correct or delete it by emailing ${CONTACT} from your account's email address.`,
    ],
  },
  {
    heading: "Security",
    paragraphs: [
      "Data is sent over encrypted connections (HTTPS), passwords are hashed, and access to our systems is restricted. No service is perfectly secure, so please use a strong password and keep your sign-in details private.",
    ],
  },
  {
    heading: "Children",
    paragraphs: [
      "The academy is not intended for children under 13. If you believe a child has given us personal data, contact us and we will delete it.",
    ],
  },
  {
    heading: "Changes to this policy",
    paragraphs: [
      "If we change how we handle personal data, we'll update this page and the date at the top. For significant changes we'll let you know on the website or in the app.",
    ],
  },
  {
    heading: "Contact",
    paragraphs: [`For any privacy question or request, email ${CONTACT}.`],
  },
];

const ar: PrivacySection[] = [
  {
    heading: "من نحن",
    paragraphs: [
      `تدير أكاديمية المرزوق ("نحن"، "الأكاديمية") موقع almrzoq.academy وتطبيق أكاديمية المرزوق للهاتف. توضّح هذه السياسة البيانات الشخصية التي نجمعها عند استخدامك لهما، وسبب جمعها، والخيارات المتاحة لك. للاستفسار: ${CONTACT}.`,
    ],
  },
  {
    heading: "البيانات التي نجمعها",
    items: [
      "بيانات الحساب: اسمك وبريدك الإلكتروني، وإذا سجّلت بكلمة مرور فنحتفظ بنسخة مشفّرة منها بطريقة لا يمكن عكسها (لا نخزّن كلمة المرور نفسها أبدًا).",
      "تسجيل الدخول بحساب Google: إذا اخترت المتابعة بحساب Google نتلقى معرّف حسابك واسمك وبريدك الإلكتروني وصورتك الشخصية.",
      "بيانات الملف الشخصي التي تختار إضافتها: الصورة ورقم الهاتف وتاريخ الميلاد والجنس والنبذة.",
      "نشاط التعلّم: الدورات المشترك فيها، والدروس التي تكملها، وعضويتك في مجموعات الصف.",
      "سجلات الدفع: الدورة والمبلغ والتاريخ وحالة الدفع. لا نتلقى بيانات بطاقتك ولا نخزّنها.",
      "مشاهدات المجلة: لعدّ مشاهدات المقالات دون تتبّعك، نخزّن بصمة أحادية الاتجاه لعنوان IP والمتصفح، تتغيّر يوميًا ولا يمكن استرجاع أيٍّ منهما منها.",
      "سجلات تقنية أساسية يحتفظ بها مزوّد الاستضافة (مثل عنوان IP ووقت الطلب) لأغراض الأمان وحل المشكلات.",
    ],
  },
  {
    heading: "كيف نستخدمها",
    items: [
      "لإنشاء حسابك وحمايته وتسجيل دخولك.",
      "لمنحك الوصول إلى دوراتك وحفظ تقدّمك وعرضه على الموقع وفي التطبيق.",
      "لإرسال الرسائل الضرورية، مثل تأكيد بريدك الإلكتروني أو إعادة تعيين كلمة المرور.",
      "للرد على رسائلك وطلبات الاشتراك.",
      "للحفاظ على عمل الخدمة وأمانها ومنع إساءة استخدامها.",
    ],
    note: "لا نبيع بياناتك الشخصية، ولا نعرض إعلانات، ولا نستخدم بياناتك لأغراض إعلانية أو لبناء ملفات تعريفية عنك.",
  },
  {
    heading: "خدمات تعالج البيانات لصالحنا",
    paragraphs: ["نعتمد على هؤلاء المزوّدين لتشغيل الأكاديمية، ولا يعالجون البيانات إلا لتقديم خدماتهم لنا:"],
    items: [
      "Vercel: استضافة الموقع وخوادمه.",
      "Supabase: قاعدة بياناتنا، مستضافة في الاتحاد الأوروبي (فرانكفورت).",
      "Mux: استضافة فيديوهات الدروس وبثّها.",
      "UploadThing: تخزين الملفات المرفوعة مثل الصور الشخصية ومواد الدورات.",
      "Google: تسجيل الدخول بحساب Google.",
      "Resend: إرسال رسائل الحساب عبر البريد الإلكتروني.",
      "Expo: توصيل تحديثات تطبيق الهاتف.",
    ],
  },
  {
    heading: "ملفات تعريف الارتباط والتخزين على جهازك",
    items: [
      "الموقع: ملف تعريف ارتباط لإبقائك مسجّل الدخول، وآخر لتذكّر لغتك. لا نستخدم ملفات تعريف ارتباط إعلانية أو تحليلية.",
      "تطبيق الهاتف: يُحفظ رمز تسجيل الدخول في التخزين الآمن لجهازك. ويحفظ التطبيق أيضًا المحتوى المحمّل مؤخرًا على جهازك ليفتح أسرع (ويُحذف عند تسجيل الخروج)، ويتذكّر أين توقفت في كل درس.",
    ],
  },
  {
    heading: "مدة الاحتفاظ بالبيانات",
    paragraphs: [
      "نحتفظ ببيانات حسابك ما دام حسابك موجودًا. عند حذف حسابك، يُحذف فورًا ملفك الشخصي وبيانات تسجيل الدخول والتقدّم والاشتراكات وعضوية المجموعات، وتُزال صورتك الشخصية المرفوعة. نحتفظ بسجلات الدفع لحسابات الأكاديمية دون اسمك أو بريدك الإلكتروني. ويحتفظ مزوّد الاستضافة بسجلاته لفترة قصيرة.",
    ],
  },
  {
    heading: "خياراتك وحقوقك",
    items: [
      "عرض بياناتك وتحديثها في أي وقت من ملفك الشخصي، على الموقع أو في التطبيق.",
      "حذف حسابك من ملفك الشخصي (على الموقع أو في التطبيق) أو عبر almrzoq.academy/delete-account.",
      `طلب نسخة من بياناتك أو تصحيحها أو حذفها بمراسلتنا على ${CONTACT} من البريد الإلكتروني المرتبط بحسابك.`,
    ],
  },
  {
    heading: "الأمان",
    paragraphs: [
      "تُرسل البيانات عبر اتصالات مشفّرة (HTTPS)، وتُشفّر كلمات المرور بطريقة لا يمكن عكسها، ويقتصر الوصول إلى أنظمتنا على المخوّلين. لا توجد خدمة آمنة تمامًا، لذا استخدم كلمة مرور قوية وحافظ على سرية بيانات دخولك.",
    ],
  },
  {
    heading: "الأطفال",
    paragraphs: [
      "الأكاديمية غير موجّهة للأطفال دون 13 عامًا. إذا كنت تعتقد أن طفلًا قدّم لنا بيانات شخصية، فراسلنا وسنحذفها.",
    ],
  },
  {
    heading: "التغييرات على هذه السياسة",
    paragraphs: [
      "إذا غيّرنا طريقة تعاملنا مع البيانات الشخصية، فسنحدّث هذه الصفحة والتاريخ في أعلاها، وسنبلغك بالتغييرات المهمة على الموقع أو في التطبيق.",
    ],
  },
  {
    heading: "التواصل",
    paragraphs: [`لأي سؤال أو طلب يتعلق بالخصوصية، راسلنا على ${CONTACT}.`],
  },
];

export function privacySections(locale: Locale): PrivacySection[] {
  return locale === "ar" ? ar : en;
}
