FROM golang:1.21-alpine AS builder
WORKDIR /app
COPY . .
RUN go build -mod=vendor -o supplychain .

FROM alpine:latest
WORKDIR /app
COPY --from=builder /app/supplychain .
EXPOSE 7052
CMD ["./supplychain"]
