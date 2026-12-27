FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000 GALLERY_DB=/app/data/gallery.sqlite
RUN mkdir -p /app/data && chown node:node /app/data && chmod 700 /app/data
COPY server.mjs ./
COPY core/ ./core/
COPY public/ ./public/
COPY server/ ./server/
VOLUME ["/app/data"]
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + process.env.PORT + '/api/gallery').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"
CMD ["node", "server.mjs"]
