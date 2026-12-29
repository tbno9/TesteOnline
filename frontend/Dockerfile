# etapa 1: construim fisierele statice React (npm run build -> dist/)
FROM node:24-alpine AS build
WORKDIR /app
# intai doar package*.json: daca nu s-au schimbat, Docker refoloseste npm ci din cache
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# etapa 2: nginx serveste dist/ si trimite /api la backend
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
