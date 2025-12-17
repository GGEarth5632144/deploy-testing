# === ขั้นตอนที่ 1: Build stage ===
FROM node:18-alpine AS build

WORKDIR /app

COPY package*.json ./

# 🟢 แนะนำให้เปลี่ยนจาก npm install เป็น npm ci
# npm ci (Clean Install) ออกแบบมาเพื่อการ Build บน Docker/Server โดยเฉพาะ
# มันจะลงตาม package-lock.json เป๊ะๆ และเร็วกว่า install ปกติ
RUN npm ci

COPY . .

RUN npm run build

# === ขั้นตอนที่ 2: Production stage ===
FROM nginx:alpine

# Copy ไฟล์ที่ Build เสร็จแล้ว
COPY --from=build /app/dist /usr/share/nginx/html

# Copy Config
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]