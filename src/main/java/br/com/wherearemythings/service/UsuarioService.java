
package br.com.wherearemythings.service;

import br.com.wherearemythings.entity.Usuario;
import br.com.wherearemythings.entity.Objeto;
import br.com.wherearemythings.entity.Registro;

import br.com.wherearemythings.repository.UsuarioRepository;
import br.com.wherearemythings.repository.ObjetoRepository;
import br.com.wherearemythings.repository.RegistroRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class UsuarioService {

    private static final Logger log =
            LoggerFactory.getLogger(UsuarioService.class);

    private final UsuarioRepository usuarioRepository;
    private final ObjetoRepository objetoRepository;
    private final RegistroRepository registroRepository;
    private final PasswordEncoder passwordEncoder;
    private final ArquivoService arquivoService;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            ObjetoRepository objetoRepository,
            RegistroRepository registroRepository,
            PasswordEncoder passwordEncoder,
            ArquivoService arquivoService) {

        this.usuarioRepository = usuarioRepository;
        this.objetoRepository = objetoRepository;
        this.registroRepository = registroRepository;
        this.passwordEncoder = passwordEncoder;
        this.arquivoService = arquivoService;
    }

    private boolean senhaValida(String senha) {
        return senha != null &&
                senha.matches("^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,16}$");
    }

    public Usuario salvar(Usuario usuario) {

        if (usuario.getIdUsuario() == null) {

            if (!senhaValida(usuario.getSenha())) {
                throw new IllegalArgumentException(
                        "A senha deve ter entre 8 e 16 caracteres, incluindo letra maiúscula, minúscula, número e caractere especial."
                );
            }

            usuario.setSenha(passwordEncoder.encode(usuario.getSenha()));
        }

        return usuarioRepository.save(usuario);
    }

    public List<Usuario> listarTodos() {
        return usuarioRepository.findAll();
    }

    public Usuario buscarPorId(Long id) {
        return usuarioRepository.findById(id).orElse(null);
    }

    public Usuario buscarPorEmail(String email) {
        return usuarioRepository.findByEmail(email).orElse(null);
    }

    @Transactional
    public Usuario atualizarDados(Long id, Usuario dados) {

        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Usuário não encontrado.")
                );

        if (dados.getNome() == null || dados.getNome().isBlank()) {
            throw new IllegalArgumentException("Informe o nome.");
        }

        if (dados.getEmail() == null || dados.getEmail().isBlank()) {
            throw new IllegalArgumentException("Informe o email.");
        }

        String email = dados.getEmail().trim();

        Usuario usuarioComEmail = usuarioRepository
                .findByEmail(email)
                .orElse(null);

        if (usuarioComEmail != null &&
                !usuarioComEmail.getIdUsuario().equals(id)) {
            throw new IllegalArgumentException(
                    "Este email já está sendo utilizado por outra conta."
            );
        }

        usuario.setNome(dados.getNome().trim());
        usuario.setEmail(email);
        usuario.setTelefone(dados.getTelefone());

        return usuarioRepository.save(usuario);
    }

    @Transactional
    public void alterarSenha(
            Long id,
            String senhaAtual,
            String novaSenha) {

        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Usuário não encontrado.")
                );

        if (senhaAtual == null || senhaAtual.isBlank()) {
            throw new IllegalArgumentException(
                    "Informe sua senha atual."
            );
        }

        if (!passwordEncoder.matches(senhaAtual, usuario.getSenha())) {
            throw new IllegalArgumentException(
                    "A senha atual está incorreta."
            );
        }

        if (!senhaValida(novaSenha)) {
            throw new IllegalArgumentException(
                    "A nova senha deve ter entre 8 e 16 caracteres, incluindo letra maiúscula, minúscula, número e caractere especial."
            );
        }

        usuario.setSenha(passwordEncoder.encode(novaSenha));

        usuarioRepository.save(usuario);
    }

    public boolean validarLogin(String email, String senha) {

        Usuario usuario = buscarPorEmail(email);

        if (usuario == null ||
                !Boolean.TRUE.equals(usuario.getAtivo())) {
            throw new IllegalStateException("Usuário inativo");
        }

        return passwordEncoder.matches(senha, usuario.getSenha());
    }

    @Transactional
    public void excluir(Long id) {

        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Usuário não encontrado.")
                );

        List<Objeto> objetos =
                objetoRepository.findByUsuario_IdUsuario(id);

        List<String> fotosParaExcluir = new ArrayList<>();

        for (Objeto objeto : objetos) {
            if (objeto.getFoto() != null &&
                    !objeto.getFoto().isBlank()) {
                fotosParaExcluir.add(objeto.getFoto());
            }
        }

        List<Registro> registrosDoUsuario =
                registroRepository.findByUsuario_IdUsuario(id);

        List<Registro> registrosDosObjetos = new ArrayList<>();

        if (!objetos.isEmpty()) {

            List<Long> idsObjetos = objetos.stream()
                    .map(Objeto::getIdObjeto)
                    .toList();

            registrosDosObjetos =
                    registroRepository.findByObjeto_IdObjetoIn(idsObjetos);
        }

        Map<Long, Registro> registrosUnicos = new LinkedHashMap<>();

        for (Registro registro : registrosDoUsuario) {
            registrosUnicos.put(registro.getIdRegistro(), registro);
        }

        for (Registro registro : registrosDosObjetos) {
            registrosUnicos.put(registro.getIdRegistro(), registro);
        }

        List<Registro> registrosParaExcluir =
                new ArrayList<>(registrosUnicos.values());

        if (!registrosParaExcluir.isEmpty()) {

            List<Long> idsRegistros = registrosParaExcluir.stream()
                    .map(Registro::getIdRegistro)
                    .toList();

            registroRepository.desvincularReferenciasARegistros(
                    idsRegistros
            );

            registroRepository.deleteAll(registrosParaExcluir);
            registroRepository.flush();
        }

        if (!objetos.isEmpty()) {
            objetoRepository.deleteAll(objetos);
            objetoRepository.flush();
        }

        usuarioRepository.delete(usuario);

        if (!fotosParaExcluir.isEmpty()) {

            TransactionSynchronizationManager.registerSynchronization(
                    new TransactionSynchronization() {

                        @Override
                        public void afterCommit() {

                            for (String caminhoFoto : fotosParaExcluir) {
                                try {
                                    arquivoService.excluir(caminhoFoto);
                                } catch (RuntimeException erro) {
                                    log.error(
                                            "Não foi possível excluir uma foto após a exclusão da conta.",
                                            erro
                                    );
                                }
                            }
                        }
                    }
            );
        }
    }
}