# syntax=docker/dockerfile:1

FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /workspace
COPY pom.xml ./
COPY clientes-service/pom.xml clientes-service/
RUN mvn -q -pl clientes-service -am dependency:go-offline
COPY clientes-service/src clientes-service/src
RUN mvn -q -pl clientes-service -am package -DskipTests

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /workspace/clientes-service/target/clientes-service-*.jar app.jar
EXPOSE 8081
ENTRYPOINT ["java", "-jar", "app.jar"]
