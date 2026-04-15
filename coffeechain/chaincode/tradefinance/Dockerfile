FROM golang:1.21-alpine AS builder
WORKDIR /app
COPY . .
RUN go build -mod=vendor -o tradefinance .

FROM alpine:latest
WORKDIR /app
COPY --from=builder /app/tradefinance .
EXPOSE 7053
CMD ["./tradefinance"]
