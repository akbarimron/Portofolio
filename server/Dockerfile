# Build from the repository root: docker build -f server/Dockerfile .
FROM node:22-alpine
WORKDIR /app
RUN npm init -y >/dev/null && npm pkg set type=module && npm install --no-audit --no-fund --omit=dev nodemailer@^10.6.1
COPY api/contact.js api/contact.js
COPY server/contact-server.mjs server/contact-server.mjs
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s CMD wget -qO- http://127.0.0.1:3000/healthz || exit 1
CMD ["node", "server/contact-server.mjs"]
