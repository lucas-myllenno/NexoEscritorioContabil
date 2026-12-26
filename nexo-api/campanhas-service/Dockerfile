# syntax=docker/dockerfile:1

FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /workspace
COPY pom.xml ./
COPY campanhas-service/pom.xml campanhas-service/
RUN mvn -q -pl campanhas-service -am dependency:go-offline
COPY campanhas-service/src campanhas-service/src
RUN mvn -q -pl campanhas-service -am package -DskipTests

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /workspace/campanhas-service/target/campanhas-service-*.jar app.jar
EXPOSE 8082
ENTRYPOINT ["java", "-jar", "app.jar"]
