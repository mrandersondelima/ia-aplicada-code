# Dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
USER node                      # não rodar como root
EXPOSE 3000
HEALTHCHECK CMD wget -qO- http://localhost:3000/saude || exit 1
CMD ["node", "server.js"]
