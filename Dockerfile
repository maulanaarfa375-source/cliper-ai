FROM node:22-alpine

WORKDIR /usr/src/app

# Copy package manifests and install production Express dependency
COPY package.json package-lock.json* ./
RUN npm install --omit=dev

# Copy backend server and web frontend assets (no Android code or .env secrets)
COPY server ./server
COPY app/src/main/assets/cliper_ai ./public

ENV NODE_ENV=production
ENV PORT=8080
ENV HOST=0.0.0.0
ENV WEB_ROOT=/usr/src/app/public

RUN chown -R node:node /usr/src/app
USER node

EXPOSE 8080

CMD ["npm", "start"]
