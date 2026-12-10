package br.com.wherearemythings.config;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;

public class DatabaseInitializer {

    private static final String DATABASE_NAME = "where_are_my_things";

    public static void initialize(String datasourceUrl, String username, String password) {

        if (datasourceUrl == null || datasourceUrl.isBlank()) {
            throw new IllegalStateException(
                    "A URL do banco de dados não foi configurada no application.properties."
            );
        }

        if (username == null || username.isBlank()) {
            throw new IllegalStateException(
                    "O usuário do PostgreSQL não foi configurado no application.properties."
            );
        }

        if (password == null || password.isBlank()) {
            throw new IllegalStateException(
                    "A senha do PostgreSQL não foi configurada no application.properties."
            );
        }

        String urlPostgres = criarUrlBancoPostgres(datasourceUrl);

        try (Connection connection = DriverManager.getConnection(
                urlPostgres, username, password)) {

            String sql = "SELECT EXISTS (SELECT 1 FROM pg_database WHERE datname = ?)";

            boolean databaseExists;

            try (PreparedStatement statement = connection.prepareStatement(sql)) {
                statement.setString(1, DATABASE_NAME);

                try (ResultSet result = statement.executeQuery()) {
                    result.next();
                    databaseExists = result.getBoolean(1);
                }
            }

            if (!databaseExists) {
                try (Statement statement = connection.createStatement()) {
                    statement.execute("CREATE DATABASE " + DATABASE_NAME);
                }

                System.out.println("Banco de dados criado com sucesso!");
            } else {
                System.out.println("Banco de dados já existe.");
            }

        } catch (SQLException e) {
            throw new IllegalStateException(
                    "Não foi possível verificar ou criar o banco de dados.", e
            );
        }
    }

    private static String criarUrlBancoPostgres(String datasourceUrl) {

        int queryIndex = datasourceUrl.indexOf('?');

        String urlBase = queryIndex >= 0
                ? datasourceUrl.substring(0, queryIndex)
                : datasourceUrl;

        String parametros = queryIndex >= 0
                ? datasourceUrl.substring(queryIndex)
                : "";

        int ultimaBarra = urlBase.lastIndexOf('/');

        if (ultimaBarra < "jdbc:postgresql://".length()) {
            throw new IllegalArgumentException(
                    "A URL do PostgreSQL está em formato inválido."
            );
        }

        return urlBase.substring(0, ultimaBarra + 1)
                + "postgres"
                + parametros;
    }
}
