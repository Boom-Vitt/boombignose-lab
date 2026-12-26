# BoomBigNose Lab

[ดูพอร์ต](https://boombignose.org/lab/) · [Hugging Face](https://huggingface.co/BoomBigNoseLab) · [ประวัติการซิงก์](https://github.com/Boom-Vitt/boombignose-lab/actions/workflows/pages.yml)

**Lab ย้ายไปที่ [boombignose.org/lab](https://boombignose.org/lab/) แล้ว** ซอร์สที่ใช้งานอยู่ใน `lab-src/` ของ repo `boombignose.org` ส่วน repo นี้เหลือไว้พาลิงก์เดิมไปหน้าเดียวกันที่ใหม่ (`scripts/redirect.mjs` แปลงทุกหน้าหลัง build)

GitHub Actions ตรวจข้อมูลสาธารณะของ BoomBigNoseLab ทุกชั่วโมงที่นาที 17 รวมถึงเมื่อ push เข้า main หรือสั่ง Run workflow ระบบอ่านรายชื่อโมเดล ข้อมูลการดาวน์โหลดและการกดถูกใจ ตารางงานเสียงของแล็บ และผลประเมินจาก README ของ Thai OCR LoRA ที่ revision เดียวกับ API

เมื่อข้อมูลหรือโค้ดเปลี่ยน ระบบจะสร้างเว็บใหม่ ตรวจลิงก์ แล้วส่งเฉพาะ out ขึ้น GitHub Pages หากข้อมูลเดิมยังตรงกับ sync.json บนเว็บ ระบบจะข้ามการเผยแพร่ ถ้าอ่านข้อมูลหรือสร้างเว็บไม่สำเร็จ เว็บเดิมยังให้บริการได้ เลือก force เพื่อสร้างใหม่ได้ด้วยตนเอง เวลาที่แสดงบนหน้าเว็บคือเวลาที่ดึงข้อมูลของเวอร์ชันที่เผยแพร่ ดูเวลาตรวจล่าสุดใน Actions

ใช้ Node.js 24 แล้วรัน npm ci, npm test, npm run sync และ npm run build ตามลำดับ ข้อมูลบรรณาธิการ เช่น ชื่อไทย รูปปก และข้อความแนะนำอยู่ใน curated.json และ public/media ส่วนข้อมูลจาก Hugging Face สร้างใหม่ในแต่ละรอบโดยไม่ต้องใช้ token หรือดาวน์โหลดไฟล์น้ำหนักโมเดล
