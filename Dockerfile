FROM node:24-bookworm-slim
WORKDIR /app
COPY package.json .
RUN npm install --omit=dev
COPY . .
ENV NODE_ENV=production DATA_DIR=/data
CMD ["npm","start"]
