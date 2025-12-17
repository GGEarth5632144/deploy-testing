# Team 13

| No. | Student ID | Name |
| :-: | :--- | :--- |
| 1 | B6514822 | นางสาวกนกพร จำปาหอม |
| 2 | B6618452 | นายณัฐนันท์ วงษ์หาญ |
| 3 | B6630447 | นายจตุรวิชญ์ รวีวงศาวัฒน์ |
| 4 | B6618643 | นายกิตินันท์ ปัจจัยโคถา |
| 5 | B6641054 | นายณัฐนันท์ จันทร์สุริยา |

---

# How to merge code from Branch --> Main

1. **ตรวจสอบ branch ปัจจุบัน**
   ```bash
   git branch
   ```
2. **บันทึกการเปลี่ยนแปลงใน issue-11**
   ```bash
   git add .
   git commit -m "finish feature for issue #11"
   ```
3. **สลับไป branch main**
   ```bash
   git checkout main
   ```
4. **ดึงโค้ดล่าสุดจาก remote**
   ```bash
   git pull origin main
   ```
5. **รวมโค้ดจาก issue-11 เข้ากับ main**
   ```bash
   git merge issue-11
   ```
6. **อัปโหลดโค้ดขึ้น GitHub**
   ```bash
   git push origin main
   ```

---

# Path with URL

1. ถ้าหากว่า รัน `npm run dev` สามารถเข้าผ่าน URL ได้เลย เช่น `http://localhost:5173/report`
2. ถ้าหากว่า รัน `npm run build` และ `npm run preview` จะไม่สามารถเข้าผ่าน URL ได้ และต้องเข้าผ่าน UI เท่านั้น
3. อ่านเพิ่มเติมที่ `src/hooks/usePageGuard.ts`

---

# Step to write Backend

1. เริ่มเขียน entity ของคุณก่อน
2. เริ่มเขียน controll ของ ที่จะเรียกใช้ database ของคุณ
3. เขียน `config/db` ที่ function `AutoMigrate`
4. และเขียน route ที่ `main.go`

---

# Step to write Frontend

1. เขียน `src/interface` เพื่อเป็นพิพม์เขียนของข้อมูลที่เราจะรวมรวมแล้วส่งไปให้ backend
2. เขียน `src/ervices/https` เขียนเส้นทางการติดต่อไปยัง backend
3. เขียน `src/pages` ของคุณที่ต้องการ
4. จัดการ `src/layout/Fulllayout` ซึ้งเป็นหน้าหลักของเรานำ page ของคุณมาสร้างเป็น menu ที่จะกดไปยังหน้าของคุณ

---

# Post Man Testing

* `%40` คือการ URL encode ของตัว `@`

---

# Role

| ID | Role |
| :-: | :--- |
| 1 | Staff |
| 2 | User |
| 3 | Admin |
| 4 | Clubmember |
| 5 | Clubadmin |

---

# Admin Accout

* **email:** `admin@gmail.com`
* **password:** `admin`

---

# User Accout

* **email:** `kitichot@gmail.com`
* **password:** `123456`

---

# Staff Accout

* **email:** `Nattanant563214@gmail.com`
* **password:** `123456`

---

> **Note:**
> * `# any problem` ไม่ต้อง drama ค่อยเขียน type รับที่หลังเอา
> * ถ้าแก้ entity ต้องแก้ test and validate
> * เวลาเขียน controller ต้องนำ validate ไปใช้ด้วย

# Status

| ID | Status   |
|----|----------|
| 1  | Pending  |
| 2  | Approved |
| 3  | Rejected |