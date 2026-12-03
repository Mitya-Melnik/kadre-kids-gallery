FROM node:22-alpine
WORKDIR /app
COPY index.mjs family-offers.mjs ./
USER node
EXPOSE 8787
CMD ["node", "index.mjs"]
