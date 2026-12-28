# syntax=docker/dockerfile:1

# Builds one image holding the BrewCtrl server and its web UI.
#
#   docker build -t brewctrl .
#   docker run --rm -p 8080:80 brewctrl --mock --port 80
#
# The two build stages run on the build machine and cross-compile, so building
# for a Raspberry Pi from a desktop needs no emulation:
#
#   docker buildx build --platform linux/arm/v6,linux/arm/v7,linux/arm64 -t brewctrl .

# ---- Web UI ----
FROM --platform=$BUILDPLATFORM node:24-alpine AS ui
WORKDIR /src

# No lock file is committed, so this resolves versions from package.json.
COPY package.json ./
RUN --mount=type=cache,target=/root/.npm npm install --no-audit --no-fund

COPY public ./public
COPY src ./src

# `npm run build` reads these from git, which is not available in the image.
# VERSION is the tag the build was made from; the UI shows it on its About page.
ARG VERSION=untagged
ARG VERSION_HASH=unknown
ARG BUILD_TIME=
RUN REACT_APP_VERSION="$VERSION" \
    REACT_APP_VERSION_HASH="$VERSION_HASH" \
    REACT_APP_BUILD_TIME="${BUILD_TIME:-$(date -Iseconds)}" \
    BUILD_PATH=/out/web \
    npx react-scripts build

# ---- Server ----
FROM --platform=$BUILDPLATFORM golang:1.27-alpine AS server
WORKDIR /src

COPY go.mod go.sum ./
RUN --mount=type=cache,target=/go/pkg/mod go mod download

COPY brewctrl.go ./
COPY gpio ./gpio
COPY id ./id
COPY onewire ./onewire
COPY pid ./pid
COPY service ./service

ARG TARGETOS
ARG TARGETARCH
ARG TARGETVARIANT
# TARGETVARIANT is v6 or v7 on 32-bit ARM and sets the matching GOARM.
RUN --mount=type=cache,target=/go/pkg/mod --mount=type=cache,target=/root/.cache/go-build \
    CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH GOARM=${TARGETVARIANT#v} \
    go build -trimpath -ldflags="-s -w" -o /out/brewctrl ./brewctrl.go

# ---- Runtime ----
FROM alpine:3.22

COPY --from=server /out/brewctrl /opt/brewctrl/brewctrl
COPY --from=ui /out/web /opt/brewctrl/web
COPY cfg.json.dist /opt/brewctrl/cfg.json.dist
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh

# The server keeps cfg.json in its working directory; mount a volume here to keep it.
WORKDIR /data
VOLUME /data

EXPOSE 80
ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["--port", "80"]
