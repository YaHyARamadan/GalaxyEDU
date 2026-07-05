# 🚀 Coding Universe — Space Portal

> **مشروع تعليمي تفاعلي** لتعليم البرمجة للأطفال بأسلوب خيال علمي ممتع!
> الطفل يسافر في الفضاء، يكتشف الكواكب، ويتعلم Python خطوة بخطوة.

---

## ⚙️ متطلبات التشغيل (Requirements)

قبل أي حاجة، لازم يكون عندك:

| البرنامج | الإصدار المطلوب | رابط التحميل |
|---|---|---|
| **Node.js** | v18 أو أحدث | [nodejs.org](https://nodejs.org) |
| **npm** | بييجي مع Node.js تلقائياً | — |

تأكد من التثبيت بكتابة في الـ Terminal:
```bash
node -v
npm -v
```

---

## 📦 طريقة التثبيت (Installation)

### الخطوة 1: فتح المجلد
افتح الـ Terminal (Command Prompt أو PowerShell) وروح للمجلد:
```bash
cd cinematic-sci-fi-portal-scene
```

### الخطوة 2: تثبيت الـ Packages
```bash
npm install
```
> ⏳ دي بتاخد دقيقة أو اتنين، انتظر لحد ما تخلص.

---

## ▶️ تشغيل المشروع (Running)

```bash
npm run dev
```

بعدها افتح المتصفح (Chrome/Edge) وروح على:
```
http://localhost:5173
```

> **ملاحظة:** لو الـ port 5173 مشغول، Vite بياخد تاني تلقائياً (5174، 5175...). هتشوف العنوان الصح في الـ Terminal.

---

## 🗂️ هيكل المشروع (Project Structure)

```
cinematic-sci-fi-portal-scene/
│
├── public/                  # الصور والـ assets
│   ├── spaceship-cockpit.jpg
│   └── planets/
│
├── src/
│   ├── App.tsx              # 🧠 الملف الرئيسي (كل الـ scenes هنا)
│   ├── Level1Python.tsx     # 🪐 مهمة تعلم Python (كوكب 1)
│   ├── HistoryMode.tsx      # 📚 تاريخ البرمجة (قبل المهمة)
│   ├── index.css            # 🎨 الـ styles والـ animations
│   └── main.tsx             # نقطة البداية
│
├── package.json             # الـ dependencies
└── index.html               # الـ HTML الرئيسي
```

---

## 🎮 كيف تلعب (How to Play)

1. **الشاشة الرئيسية** → اضغط **TAP TO ENTER** للدخول
2. **داخل المركبة** → انتظر النظام يكتمل، ثم اضغط على الـ cockpit للانطلاق بسرعة الضوء
3. **خريطة الكواكب** → اختر كوكب Python (الكوكب المضيء) وابدأ المهمة
4. **المهمة** → اقرأ الشرح، اكتب الكود، واضغط **RUN** لتشغيله
5. **بعد إنهاء المهمة** → يُفتح كوكب جديد وينضاف Achievement! 🏆

---

## 🏆 نظام Leaderboard

- افتح الـ Leaderboard من الشاشة الرئيسية أو من خريطة الكواكب (زرار 🏆)
- أدخل اسم الطالب والنقاط
- **لو الطالب موجود** → النقاط بتتضاف على اللي عنده
- **لو طالب جديد** → بيتضاف للقائمة تلقائياً
- **أول 3 مراكز** بياخدوا أوسمة ذهب 🥇 فضة 🥈 برونز 🥉

> 📌 **كل البيانات بتتحفظ في المتصفح (localStorage)** يعني مش بتتمسح حتى لو أغلقت المتصفح!

---

## 🔧 أوامر مفيدة (Useful Commands)

```bash
# تشغيل للتطوير (مع Live Reload)
npm run dev

# بناء نسخة للنشر (Production)
npm run build

# معاينة النسخة المبنية
npm run preview
```

---

## ❓ مشاكل شائعة (Troubleshooting)

**مشكلة: `npm install` بتفشل**
```bash
# امسح الـ cache وجرب تاني
npm cache clean --force
npm install
```

**مشكلة: الصفحة مش بتفتح**
- تأكد إن الـ Terminal بيعرض `Local: http://localhost:XXXX/`
- افتح العنوان ده في المتصفح بالضبط

**مشكلة: أخطاء في الكود (TypeScript errors)**
```bash
npx tsc --noEmit --skipLibCheck
```

---

## 📞 ملاحظة للمطور

المشروع مبني بـ:
- ⚛️ **React 19** + **TypeScript**
- 🎬 **Framer Motion** (للـ animations)
- 🎨 **TailwindCSS v4**
- ⚡ **Vite** (للـ build tool)
