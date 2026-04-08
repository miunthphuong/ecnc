FROM maven:3.9.9-eclipse-temurin-17 AS builder
WORKDIR /app
COPY pom.xml .
RUN mvn -q -DskipTests dependency:go-offline
COPY src ./src
RUN mvn -q -DskipTests package

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=builder /app/target/*.jar app.jar
ENV APP_PROFILE=dev
ENV BACKEND_PORT=8080
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
