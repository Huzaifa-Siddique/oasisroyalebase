export type TranslationDictionary = {
  [key: string]: {
    en: string;
    ar: string;
  };
};

export const translations: TranslationDictionary = {
  // Navigation
  "nav.home": { en: "Home", ar: "الرئيسية" },
  "nav.menu": { en: "Menu", ar: "القائمة" },
  "nav.admin": { en: "Admin Panel", ar: "لوحة الإدارة" },
  "nav.profile": { en: "Profile", ar: "الملف الشخصي" },
  "nav.logout": { en: "Logout", ar: "تسجيل الخروج" },
  "nav.signin": { en: "Sign In", ar: "تسجيل الدخول" },

  // Hero Section
  "hero.badge": { en: "The Future of Dining", ar: "مستقبل تناول الطعام" },
  "hero.title1": { en: "Elevating", ar: "الارتقاء" },
  "hero.title2": { en: "Culinary Art.", ar: "بفن الطهي." },
  "hero.desc": { 
    en: "See exactly what you're ordering in stunning 3D. A new dimension of fine dining, right on your table.", 
    ar: "شاهد بدقة ما تطلبه بتقنية ثلاثية الأبعاد المذهلة. بُعد جديد لتجربة الطعام الفاخر، مباشرة على طاولتك." 
  },
  "hero.cta": { en: "Explore The Menu", ar: "استكشف القائمة" },

  // Philosophy Section
  "phil.title1": { en: "A feast for", ar: "وليمة" },
  "phil.title2": { en: "the eyes.", ar: "للعيون." },
  "phil.desc": { 
    en: "Great food is meant to be seen. Before you even place your order, explore our dishes in interactive 3D and project them onto your table to see exactly what you'll be served.", 
    ar: "الطعام الاستثنائي خُلق ليُرى ويُتأمل. قبل أن تضع طلبك، استكشف أطباقنا بتقنية تفاعلية ثلاثية الأبعاد واعكسها على طاولتك لترى بالضبط ما سيُقدم لك." 
  },
  "phil.stat1.val": { en: "100%", ar: "٪١٠٠" },
  "phil.stat1.label": { en: "Visual Clarity", ar: "وضوح بصري" },
  "phil.stat2.val": { en: "Zero", ar: "صفر" },
  "phil.stat2.label": { en: "App Downloads", ar: "تنزيل للتطبيقات" },

  // Featured Section
  "feat.title1": { en: "Signature", ar: "أطباقنا" },
  "feat.title2": { en: "Dishes", ar: "المميزة" },
  "feat.desc": { en: "Swipe to preview our most beloved creations.", ar: "اسحب لمعاينة إبداعاتنا الأكثر شعبية وتفضيلاً." },
  "feat.viewall": { en: "View All", ar: "عرض الكل" },
  "feat.exploreall": { en: "Explore All", ar: "استكشف الكل" },
  "feat.empty": { en: "No dishes featured currently.", ar: "لا توجد أطباق مميزة في الوقت الحالي." },

  // Bento Box Section
  "bento.title1": { en: "How to", ar: "كيفية" },
  "bento.title2": { en: "Experience It", ar: "التجربة" },
  "bento.desc": { en: "A seamless digital journey from exploring the menu to projecting it on your table.", ar: "رحلة رقمية سلسة من استكشاف القائمة إلى عرضها مباشرة على طاولتك." },
  
  "bento.step1.num": { en: "Step 01", ar: "الخطوة ٠١" },
  "bento.step1.title": { en: "Explore", ar: "استكشف" },
  "bento.step1.desc": { en: "Browse our hand-crafted digital menu to discover your next favorite dish.", ar: "تصفح قائمتنا الرقمية المصممة بعناية لتكتشف طبقك المفضل القادم." },

  "bento.step2.num": { en: "Step 02", ar: "الخطوة ٠٢" },
  "bento.step2.title": { en: "Interact", ar: "تفاعل" },
  "bento.step2.desc": { en: "Tap any dish to load its 3D model. Rotate and zoom to see every delicious detail.", ar: "انقر على أي طبق لتحميل نموذجه ثلاثي الأبعاد. قم بالتدوير والتكبير لرؤية كل تفصيلة شهية." },

  "bento.step3.num": { en: "Step 03", ar: "الخطوة ٠٣" },
  "bento.step3.title": { en: "Visualize", ar: "تصور" },
  "bento.step3.desc": { en: "Project the dish directly onto your table using AR to see the exact portion size.", ar: "اعرض الطبق مباشرة على طاولتك باستخدام الواقع المعزز لرؤية حجم الحصة بدقة متناهية." },

  // Menu Page
  "menu.badge": { en: "The Collection", ar: "المجموعة" },
  "menu.cat.all": { en: "All", ar: "الكل" },
  "menu.title1": { en: "Culinary", ar: "تحف" },
  "menu.title2": { en: "Masterpieces", ar: "الطهي" },
  "menu.desc": { 
    en: "Explore our carefully curated selection of dishes. Tap any masterpiece to view it in stunning 3D and project it onto your table.", 
    ar: "استكشف تشكيلتنا المنتقاة بعناية من الأطباق. انقر على أي تحفة لعرضها بتقنية ثلاثية الأبعاد مذهلة وإسقاطها على طاولتك." 
  },
  "menu.fav.btn": { en: "Favorites", ar: "المفضلة" },
  "menu.details": { en: "View Detail", ar: "التفاصيل" },
  "menu.ar": { en: "View in AR", ar: "عرض بالواقع المعزز" },
  "menu.tap_orbit": { en: "Tap to Orbit 3D", ar: "المس لتدوير المجسم 3D" },
  "menu.description": { en: "Description", ar: "الوصف" },
  "menu.prep_time": { en: "Prep Time", ar: "مدة التحضير" },
  "menu.allergens": { en: "Allergens", ar: "مسببات الحساسية" },
  "menu.error": { en: "Something went wrong", ar: "حدث خطأ ما" },
  "menu.retry": { en: "Retry", ar: "إعادة المحاولة" },
  "menu.empty.fav": { en: "No favorite dishes yet", ar: "لا توجد أطباق مفضلة بعد" },
  "menu.empty.all": { en: "No dishes available", ar: "لا توجد أطباق متاحة" },
  "menu.empty.hint": { en: "Tap the heart icon on any dish to add it to your favorites list.", ar: "انقر على أيقونة القلب في أي طبق لإضافته إلى قائمة مفضلاتك." },

  // Footer
  "footer.desc": { en: "Digital menu & ordering system for upscale restaurants. View dishes in AR, order from your phone, and experience dining reimagined.", ar: "نظام طلب وقائمة رقمية للمطاعم الراقية. شاهد الأطباق بالواقع المعزز، اطلب من هاتفك، وعش تجربة طعام بأسلوب جديد." },
  "footer.nav": { en: "Navigate", ar: "تصفح" },
  "footer.access": { en: "Access", ar: "الوصول" },
  "footer.contact": { en: "Contact", ar: "تواصل معنا" },
  "footer.rights": { en: "All rights reserved.", ar: "جميع الحقوق محفوظة." },
  "footer.privacy": { en: "Privacy Policy", ar: "سياسة الخصوصية" },
  "footer.terms": { en: "Terms of Service", ar: "شروط الخدمة" },
  // Admin Panel
  "admin.title": { en: "Menu Management", ar: "إدارة القائمة" },
  "admin.subtitle": { en: "Manage your restaurant menu items, categories, and 3D/AR models.", ar: "قم بإدارة عناصر قائمة مطعمك، والفئات، والنماذج ثلاثية الأبعاد." },
  "admin.stats.total": { en: "Total Dishes", ar: "إجمالي الأطباق" },
  "admin.stats.active": { en: "Active Dishes", ar: "الأطباق النشطة" },
  "admin.stats.cats": { en: "Categories", ar: "الفئات" },
  "admin.search": { en: "Search dish, category...", ar: "ابحث عن طبق، فئة..." },
  "admin.add": { en: "Add New Dish", ar: "إضافة طبق جديد" },
  "admin.empty": { en: "No dishes found.", ar: "لم يتم العثور على أطباق." },
};
