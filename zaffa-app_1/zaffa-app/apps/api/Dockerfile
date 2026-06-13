FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY prisma ./prisma
RUN npx prisma generate
COPY src ./src
ENV DATABASE_URL="file:./prod.db"
EXPOSE 4000
# applique les migrations, sème si vide, puis démarre
CMD ["sh","-c","npx prisma migrate deploy && node prisma/seed.js || true; node src/server.js"]
