# Backend - Spring Boot Trades API

A reactive Spring Boot application providing a REST API for trade data.

## Prerequisites
- Java 17 or higher
- Gradle (or use the wrapper)

## Running the Application

```bash
# From the backend directory
./gradlew bootRun
```

The server will start on `http://localhost:8080`

## API Endpoints

- `GET /trades` - Returns a list of sample trades

## Building

```bash
./gradlew build
```

## Project Structure

```
backend/
├── src/
│   └── main/
│       ├── java/com/example/trades/
│       │   ├── TradesApplication.java
│       │   ├── TradeController.java
│       │   └── Trade.java
│       └── resources/
│           └── application.properties
├── build.gradle
└── settings.gradle
```
