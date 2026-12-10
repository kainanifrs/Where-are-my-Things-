package br.com.wherearemythings;

import java.io.IOException;
import java.io.InputStream;
import java.util.Properties;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import br.com.wherearemythings.config.DatabaseInitializer;

@SpringBootApplication
public class WherearemythingsApplication {

	public static void main(String[] args) {

		Properties properties = new Properties();

		try (InputStream input = WherearemythingsApplication.class
				.getClassLoader()
				.getResourceAsStream("application.properties")) {

			if (input == null) {
				throw new IllegalStateException(
						"O arquivo application.properties não foi encontrado."
				);
			}

			properties.load(input);

		} catch (IOException e) {
			throw new IllegalStateException(
					"Não foi possível carregar o application.properties.", e
			);
		}

		String datasourceUrl = properties.getProperty("spring.datasource.url");
		String username = properties.getProperty("spring.datasource.username");
		String password = properties.getProperty("spring.datasource.password");

		DatabaseInitializer.initialize(datasourceUrl, username, password);

		SpringApplication.run(WherearemythingsApplication.class, args);
	}
}
