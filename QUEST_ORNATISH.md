# Virtual History: Registon. Meta Quest 3S uchun o'rnatish

Bu to'plam internetsiz ishlaydi: 3D kutubxona, shriftlar, model va ovoz ichida bor.
Ochkida ishlashi uchun brauzer xavfsiz manzilni talab qiladi: **HTTPS** yoki **localhost**.

| Fayl | Nima |
|---|---|
| `index.html` | dastur |
| `model_yengil.glb` | yengil model (17 MB), odatda shu ochiladi |
| `model_orta.glb` | aniqroq model (25 MB): manzil oxiriga `?sifat=yuqori` qo'shilsa ochiladi |
| `audio/sayohat.mp3` | Sayohat diktori |
| `video/registon.mp4` | **keyin qo'shiladi** (intro video). Hozir u yerda "tez orada" yozuvi chiqadi |
| `manifest.json`, `sw.js`, `icons/` | ilova sifatida o'rnatish va oflayn ishlash uchun |
| `server.py` | Mac'da sinash uchun server |

---

## 1-VARIANT: Brauzerda (eng tez)

### 1A. Internetdagi manzil orqali (tavsiya qilinadi)
1. Papkani HTTPS hostingga joylaymiz: **GitHub Pages** yoki **Netlify** (ikkalasi ham bepul).
   GitHub'ni ulasangiz, bu qadamni Claude o'zi qilib beradi.
2. Ochkida **Meta Quest Browser**'ni oching va manzilni yozing (masalan `https://...github.io/VirtualHistory/`).
3. Menyu chiqadi. Pastdagi **ENTER VR** tugmasini bosing.
4. Brauzer menyusidagi **"Install"** yoki **"Add to library"** orqali ilovalar ro'yxatiga qo'shish ham mumkin.
   Birinchi ochilgandan keyin internetsiz ham ishlaydi.

### 1B. Internetsiz, Mac'dan USB kabel orqali
Bu yo'l uchun ochkida **Developer mode** yoqilgan bo'lishi kerak (pastdagi 2-variant, 1-qadam).
1. Mac'da `adb` o'rnating: `brew install android-platform-tools`
   (yoki Meta Quest Developer Hub dasturi).
2. Ochkini USB-C kabel bilan Mac'ga ulang. Ochkida "Allow USB debugging" chiqsa, **Allow** bosing.
3. Mac Terminal'ida:
   ```
   cd ~/Downloads/VirtualHistory && python3 server.py
   ```
   Yangi Terminal oynasida (Cmd+N):
   ```
   adb reverse tcp:8000 tcp:8000
   ```
4. Ochkidagi brauzerda `http://localhost:8000` ni oching, keyin **ENTER VR**.

---

## 2-VARIANT: APK (alohida ilova)

APK ilovasi xuddi shu dasturni ochkida alohida ikonka bilan ochadi. Uning uchun 1A dagi **HTTPS manzil** kerak.

1. **Developer mode** (bir martalik):
   - developer.oculus.com saytida bepul tashkilot (organization) yarating.
   - Telefoningizdagi **Meta Horizon** ilovasida: Qurilmalar → Quest 3S → Headset settings → **Developer mode** → yoqing.
   - Ochkini qayta yoqing.
2. **APK yasash:** kompyuterda **pwabuilder.com** saytiga kiring → HTTPS manzilni kiriting →
   **Package for stores** → **Meta Quest** → Generate → zip yuklab olinadi, ichida `.apk` fayli bor.
3. **O'rnatish:** **SideQuest** yoki **Meta Quest Developer Hub** dasturi orqali `.apk` ni ochkiga torting.
   Yoki Terminal'da: `adb install fayl_nomi.apk`
4. Ochkida: Ilovalar → yuqoridagi filtrda **"Unknown sources"** → **Registon VR**.

---

## Ochkida boshqaruv
- **Menyu:** qo'l nurini kartaga qarating va tetikni bosing. Orqaga o'girilsangiz, panel o'zi oldingizga qaytadi.
- **Video:** video tugagach, oq o'tish bo'ladi va Sayohat o'zi boshlanadi.
- **Sayohat:** har bo'limda qisqa oq parda bilan joy almashadi. Yozuvlar oldingizdagi panelda chiqadi. Ajratilgan joyni oltin strelka ko'rsatadi.
  **Yon tugma (grip):** keyingi bo'limga o'tish.
- **Sayohatdan keyin erkin yurish:** tetik bilan teleport qilasiz.

## Muhim
- Ochkida hali sinalmagan. Birinchi ishga tushirishda Claude bilan birga tekshiring.
- 3D model: Global Digital Heritage va GDH-Afrika (CC BY-NC). Faqat notijorat namoyish uchun, muallif yozuvi turishi shart.
