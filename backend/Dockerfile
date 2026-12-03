# Imagem da API do Lanche da Madruga
FROM node:24-alpine

WORKDIR /app
ENV NODE_ENV=production

# Instala só as dependências de produção (camada separada = build mais rápido)
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY src ./src

# O banco SQLite fica em /app/data (volume no docker-compose)
RUN mkdir -p /app/data && chown -R node:node /app
USER node

EXPOSE 3333
HEALTHCHECK --interval=15s --timeout=3s --retries=5 \
  CMD wget -qO- http://localhost:3333/api/health || exit 1

CMD ["node", "src/server.js"]
