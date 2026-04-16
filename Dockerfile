# Etapa 1: Construcción (Build)
FROM node:20-alpine AS builder

# Establecer directorio de trabajo
WORKDIR /app

# Instalar pnpm globalmente
RUN npm install -g pnpm

# Copiar archivos de dependencias
COPY package.json pnpm-lock.yaml ./
COPY tsconfig.json ./

# Instalar TODAS las dependencias (necesarias para compilar TypeScript)
RUN pnpm install --frozen-lockfile

# Copiar el resto del código
COPY src ./src
COPY public ./public

# Compilar el código TypeScript (.ts a .js)
RUN pnpm run build

# Etapa 2: Producción (Ejecución)
FROM node:20-alpine AS runner

WORKDIR /app

# Instalar pnpm nuevamente para la imagen ligera
RUN npm install -g pnpm

# Copiar los resultados del builder y archivos esenciales
COPY --from=builder /app/package.json /app/pnpm-lock.yaml ./
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/public ./public
# Copiaremos un .env genérico en caso de que no se inyecte uno (opcional)
COPY .env.example .env

# Instalar SÓLO las dependencias de producción para mantener el contenedor liviano
RUN pnpm install --prod --frozen-lockfile

# Exponer el puerto de Node (que tienes configurado en PORT=3000)
EXPOSE 3000

# Comando para arrancar el ecosistema
CMD ["npm", "start"]
