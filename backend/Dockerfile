FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN mkdir -p orders_output images_articles
EXPOSE 3001
CMD ["node", "server.js"]
