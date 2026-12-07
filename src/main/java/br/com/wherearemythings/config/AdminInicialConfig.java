package br.com.wherearemythings.config;

import br.com.wherearemythings.entity.Usuario;
import br.com.wherearemythings.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class AdminInicialConfig {
    @Value("${app.admin.nome}")
    private String nome;

    @Value("${app.admin.email}")
    private String email;

    @Value("${app.admin.senha}")
    private String senha;

    @Bean
    public CommandLineRunner criarAdminInicial(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            if (usuarioRepository.findByEmail(email).isEmpty()) {

                Usuario admin = new Usuario();

                admin.setNome(nome);
                admin.setEmail(email);
                admin.setSenha(passwordEncoder.encode(senha));
                admin.setTipoUsuario("ADMIN");
                admin.setAtivo(true);

                usuarioRepository.save(admin);

                System.out.println("Conta ADMIN inicial criada com sucesso!");
            }
        };
    }
}

