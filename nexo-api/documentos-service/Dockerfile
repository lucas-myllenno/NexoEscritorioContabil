# syntax=docker/dockerfile:1

FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /workspace
COPY pom.xml ./
COPY documentos-service/pom.xml documentos-service/
RUN mvn -q -pl documentos-service -am dependency:go-offline
COPY documentos-service/src documentos-service/src
RUN mvn -q -pl documentos-service -am package -DskipTests

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /workspace/documentos-service/target/documentos-service-*.jar app.jar
EXPOSE 8084
ENTRYPOINT ["java", "-jar", "app.jar"]
