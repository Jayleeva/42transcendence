FROM node:22-alpine AS builder
RUN apk add --no-cache openssl
WORKDIR /app
COPY package*.json ./
RUN npm install
RUN npm install lucide-react
RUN npm install date-fns react-day-picker
RUN npm install next-intl
RUN npm install socket.io-client

COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "start"]
# remplacer dev par start quand prêt