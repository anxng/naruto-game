FROM golang:1.23-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -o /game-server .

FROM alpine:3.20
RUN apk add --no-cache wget
COPY --from=build /game-server /game-server
ENV PORT=8080
EXPOSE 8080
ENTRYPOINT ["/game-server"]
