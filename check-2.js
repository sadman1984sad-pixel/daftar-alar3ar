

// SHARAF v35 — Arabic / English interface switch
(function(){
  const translations = {
    "نافذتك إلى العالم":"Your Window to the World",
    "مصدر السعر المختار":"Selected Price Source",
    "السوق الموازية":"Parallel Market",
    "سعر الصرف المعتمد":"Approved Exchange Rate",
    "المظهر الساطع":"Light Mode",
    "المظهر الداكن":"Dark Mode",
    "مرحباً بك في عالم شرف":"Welcome to Sharaf",
    "منصة شرف — بوابتك إلى الخدمات والمعلومات":"Sharaf Platform — Your Gateway to Services and Information",
    "اكتشف خدماتنا من مكان واحد، واختر القسم الذي تريد الوصول إليه.":"Discover our services in one place and choose the section you want.",
    "الأسعار والتجارة":"Prices & Commerce",
    "شرف الأسعار السورية":"Sharaf Syrian Prices",
    "سجل الأسعار":"Price History",
    "حاسبة الأرباح":"Profit Calculator",
    "المال والاقتصاد":"Finance & Economy",
    "الأخبار والمعرفة":"News & Knowledge",
    "الخدمات اليومية":"Daily Services",
    "الأخبار":"News",
    "الأسعار":"Prices",
    "المنصة":"Platform",
    "الخدمات":"Services",
    "المزيد":"More",
    "خدمات منصة شرف":"Sharaf Platform Services",
    "اختر الخدمة التي تريد الوصول إليها.":"Choose the service you want to access.",
    "مركز إشعارات شرف":"Sharaf Notifications",
    "لا توجد إشعارات جديدة":"No new notifications",
    "العودة إلى المنصة":"Back to Platform",
    "موسوعة شرف المعرفية":"Sharaf Knowledge Encyclopedia",
    "🧠 هل تعلم؟":"🧠 Did You Know?",
    "اكتشف كل يوم معلومة جديدة من اللغة والعالم والعلوم والتاريخ والحياة.":"Discover a new fact every day about language, the world, science, history and life.",
    "🇬🇧 الإنجليزية":"🇬🇧 English",
    "🌍 نوادر العالم":"🌍 World Curiosities",
    "💎 معلومات نادرة":"💎 Rare Facts",
    "📅 حدث اليوم":"📅 This Day in History",
    "🔬 العلوم":"🔬 Science",
    "🚀 الفضاء":"🚀 Space",
    "🫀 جسم الإنسان":"🫀 Human Body",
    "🏛️ التاريخ":"🏛️ History",
    "🐋 الحيوان والطبيعة":"🐋 Animals & Nature",
    "⚙️ التكنولوجيا":"⚙️ Technology",
    "🧩 ألغاز وذكاء":"🧩 Puzzles & Brain Teasers",
    "💡 أمور حياتية":"💡 Everyday Life",
    "📊 الأرقام القياسية":"📊 Records",
    "🧠 علم النفس":"🧠 Psychology",
    "✨ معلومة اليوم":"✨ Fact of the Day",
    "معلومة أخرى":"Another Fact",
    "إضافة إلى المفضلة":"Add to Favorites",
    "إزالة من المفضلة":"Remove from Favorites",
    "مشاركة ↗":"Share ↗",
    "حدث في مثل هذا اليوم":"This Day in History",
    "إعدادات منصة شرف":"Sharaf Platform Settings",
    "المظهر واللغة":"Appearance & Language",
    "الإعدادات والبيانات":"Settings & Data",
    "الوصول السريع إلى الأقسام":"Quick Access to Sections",
    "المظهر الساطع":"Light Mode",
    "المظهر الداكن":"Dark Mode",
    "مركز الإشعارات":"Notifications Center",
    "النسخ الاحتياطي ونقل البيانات":"Backup & Data Transfer"
  };
  const originals = new WeakMap();
  function setLanguage(lang){
    const english = lang === "en";
    document.documentElement.lang = english ? "en" : "ar";
    document.documentElement.dir = english ? "ltr" : "rtl";
    document.body.dataset.language = lang;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while((node=walker.nextNode())){
      if(!originals.has(node)) originals.set(node,node.nodeValue);
      const original=originals.get(node).trim();
      if(!original) continue;
      let translated=translations[original];
      if(english && translated){
        node.nodeValue=node.nodeValue.replace(original,translated);
      } else if(!english){
        const current=node.nodeValue.trim();
        const reverse=Object.keys(translations).find(k=>translations[k]===current);
        if(reverse) node.nodeValue=node.nodeValue.replace(current,reverse);
        else if(originals.has(node)) node.nodeValue=originals.get(node);
      }
    }
    const b=document.getElementById("languageToggle");
    if(b) b.textContent=english ? "🇸🇦 العربية" : "🇬🇧 English";
    localStorage.setItem("sharaf_language",lang);
  }
  window.sharafSetLanguage=setLanguage;
  const button=document.getElementById("languageToggle");
  if(button) button.addEventListener("click",()=>setLanguage(document.documentElement.lang==="ar"?"en":"ar"));
  setLanguage(localStorage.getItem("sharaf_language")==="en"?"en":"ar");
})();

