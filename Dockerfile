# ---------- Stage 1: build the Vite app ----------
FROM node:20-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# VITE_* variables are inlined at BUILD time.
# Railway passes service variables with matching names as build args.
ARG VITE_TMDB_TOKEN
ARG VITE_TMDB_API_KEY
ARG VITE_OMDB_API_KEY
ENV VITE_TMDB_TOKEN=$VITE_TMDB_TOKEN \
    VITE_TMDB_API_KEY=$VITE_TMDB_API_KEY \
    VITE_OMDB_API_KEY=$VITE_OMDB_API_KEY

RUN npm run build

# ---------- Stage 2: serve with nginx ----------
FROM nginx:1.27-alpine

# The official image runs envsubst on /etc/nginx/templates/*.template
# at startup, so ${PORT} (injected by Railway) is filled in.
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

ENV PORT=8080
EXPOSE 8080
