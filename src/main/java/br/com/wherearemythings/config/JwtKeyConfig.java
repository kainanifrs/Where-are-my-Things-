package br.com.wherearemythings.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

@Configuration
public class JwtKeyConfig {

    @Bean
    public SecretKey jwtSecretKey(
            @Value("${app.jwt.secret:}") String segredo
    ) {

        if (segredo != null && !segredo.isBlank()) {
            return new SecretKeySpec(
                    segredo.getBytes(java.nio.charset.StandardCharsets.UTF_8),
                    "HmacSHA256"
            );
        }

        try {
            KeyGenerator keyGenerator = KeyGenerator.getInstance("HmacSHA256");
            keyGenerator.init(256);

            System.out.println("Chave JWT temporária gerada automaticamente.");

            return keyGenerator.generateKey();

        } catch (Exception e) {
            throw new IllegalStateException(
                    "Não foi possível gerar a chave JWT.", e
            );
        }
    }
}