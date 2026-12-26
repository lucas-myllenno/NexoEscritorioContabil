# syntax=docker/dockerfile:1

FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /workspace
COPY pom.xml ./
COPY emails-service/pom.xml emails-service/
RUN mvn -q -pl emails-service -am dependency:go-offline
COPY emails-service/src emails-service/src
RUN mvn -q -pl emails-service -am package -DskipTests

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /workspace/emails-service/target/emails-service-*.jar app.jar
EXPOSE 8083
ENTRYPOINT ["java", "-jar", "app.jar"]
