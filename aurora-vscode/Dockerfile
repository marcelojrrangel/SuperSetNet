FROM node:lts-alpine

ENV NODE_ENV=development
WORKDIR /usr/src/app

COPY package.json package-lock.json* npm-shrinkwrap.json* ./

# DevDependencies are required here for TypeScript compilation
RUN npm install --silent

COPY . .

RUN npm run compile

# VS Code extensions are hosted inside VS Code; no standalone CMD needed.
