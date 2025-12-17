# === Stage 1: Builder (ห้องครัว) ===
# หมายเหตุ: golang:1.24 ยังไม่ออก (ณ ตอนนี้ล่าสุดคือ 1.23) ขอปรับเป็นตัวล่าสุดที่มีนะครับ
FROM golang:1.25-alpine AS builder

# ติดตั้ง dependencies ที่จำเป็นสำหรับ CGO (เพราะ SQLite ต้องใช้ C Compiler)
RUN apk add --no-cache gcc musl-dev

WORKDIR /app

# Copy dependency files และ download เก็บไว้ (Cache Layer)
COPY go.mod go.sum ./

ENV GOPROXY=https://proxy.golang.org,direct

RUN go mod download

# Copy source code
COPY . .

# === จุดสำคัญที่ทำให้ไฟล์เบาลง (Magic Flag) ===
# -ldflags="-s -w" : สั่งลบ Debug information และ DWARF table ออกจากไฟล์ exe
# ทำให้ขนาดไฟล์ลดลงไปได้อีก 20-30% โดยที่โปรแกรมยังทำงานได้ปกติ
RUN go build -ldflags="-s -w" -o main .


# === Stage 2: Runner (จานเสิร์ฟ) ===
FROM alpine:latest

# ติดตั้ง ca-certificates (จำเป็นถ้าแอปมีการยิง HTTPS ออกไปข้างนอก)
# และ tzdata (ถ้าเกี่ยวกับเรื่องเวลา/Timezone)
# หมายเหตุ: ไม่ต้องลง sqlite ในนี้แล้ว เพราะ Driver มันฝังไปกับไฟล์ main แล้ว (ยกเว้นคุณจะใช้คำสั่ง sqlite3 ผ่าน shell)
RUN apk add --no-cache ca-certificates tzdata

WORKDIR /app

# Copy ไฟล์ exe ที่ build แบบรีดไขมันแล้วมาจาก builder
COPY --from=builder /app/main .

# Expose port
EXPOSE 8000

# Start App
CMD ["./main"]