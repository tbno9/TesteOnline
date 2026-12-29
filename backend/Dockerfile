# etapa 1: compilam jar-ul (imagine mare, cu JDK + Maven)
FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
COPY . .
# mvnw nu are bitul de executie in git, deci il rulam prin sh
RUN sh mvnw -B package -DskipTests

# etapa 2: imaginea finala are doar Java runtime + jar-ul
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
