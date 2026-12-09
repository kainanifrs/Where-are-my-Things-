
package br.com.wherearemythings.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.web.SecurityFilterChain;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Value("${app.jwt.secret}")
    private String segredo;

    @Bean
    public JwtDecoder jwtDecoder() {
        SecretKey chave = new SecretKeySpec(
                segredo.getBytes(StandardCharsets.UTF_8),
                "HmacSHA256"
        );

        return NimbusJwtDecoder
                .withSecretKey(chave)
                .macAlgorithm(MacAlgorithm.HS256)
                .build();
    }

    @Bean
    public JwtAuthenticationConverter jwtAuthenticationConverter() {
        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();

        converter.setJwtGrantedAuthoritiesConverter(jwt -> {
            String tipoUsuario = jwt.getClaimAsString("tipoUsuario");

            if (tipoUsuario == null ||
                    (!tipoUsuario.equals("ADMIN") && !tipoUsuario.equals("USUARIO"))) {
                return List.of();
            }

            return List.of(
                    new SimpleGrantedAuthority("ROLE_" + tipoUsuario)
            );
        });

        return converter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http
                .csrf(csrf -> csrf.disable())
                .cors(cors -> {})
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )
                .oauth2ResourceServer(oauth2 ->
                        oauth2.jwt(jwt ->
                                jwt.jwtAuthenticationConverter(jwtAuthenticationConverter())
                        )
                )
                .authorizeHttpRequests(auth -> auth

                        // Requisições de preparação do navegador
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                        // Login e recuperação de senha
                        .requestMatchers("/api/auth/**").permitAll()

                        // Cadastro de novos usuários
                        .requestMatchers(HttpMethod.POST, "/api/usuarios").permitAll()

                        // Visualização pública das imagens
                        .requestMatchers(HttpMethod.GET, "/uploads/**").permitAll()

                        // Consulta de categorias ativas
                        .requestMatchers(HttpMethod.GET, "/api/categorias/ativas").authenticated()

                        // Gerenciamento de categorias: somente ADMIN
                        .requestMatchers("/api/categorias/**").hasRole("ADMIN")

                        // Consulta, cadastro, edição e exclusão de objetos
                        .requestMatchers(HttpMethod.GET, "/api/objetos/**").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/objetos/**").authenticated()
                        .requestMatchers(HttpMethod.PUT, "/api/objetos/**").authenticated()
                        .requestMatchers(HttpMethod.DELETE, "/api/objetos/**").authenticated()

                        // Consulta e cadastro de registros
                        .requestMatchers(HttpMethod.GET, "/api/registros/**").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/registros/**").authenticated()

                        // Exclusão de registros: somente ADMIN
                        .requestMatchers(HttpMethod.DELETE, "/api/registros/**").hasRole("ADMIN")

                        // Consulta de usuários: autenticado
                        .requestMatchers(HttpMethod.GET, "/api/usuarios/**").authenticated()

                        // Exclusão de usuários: autenticado
                        .requestMatchers(HttpMethod.DELETE, "/api/usuarios/**").authenticated()

                        // Demais requisições exigem autenticação
                        .anyRequest().authenticated()
                );

        return http.build();
    }
}