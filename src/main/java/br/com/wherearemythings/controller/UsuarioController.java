
package br.com.wherearemythings.controller;

import br.com.wherearemythings.entity.Usuario;
import br.com.wherearemythings.service.UsuarioService;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "http://localhost:5173")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    public record AlteracaoSenhaRequest(
            String senhaAtual,
            String novaSenha
    ) {}

    @GetMapping
    public List<Usuario> listar(@AuthenticationPrincipal Jwt jwt) {

        verificarAdmin(jwt);

        return usuarioService.listarTodos();
    }

    @GetMapping("/{id}")
    public Usuario buscarPorId(
            @PathVariable Long id,
            @AuthenticationPrincipal Jwt jwt) {

        verificarPermissao(id, jwt);

        Usuario usuario = usuarioService.buscarPorId(id);

        if (usuario == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Usuário não encontrado."
            );
        }

        return usuario;
    }

    @PostMapping
    public Usuario salvar(@RequestBody Usuario usuario) {

        if (usuario.getIdUsuario() != null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Não é permitido informar um ID no cadastro."
            );
        }

        usuario.setTipoUsuario("USUARIO");
        usuario.setAtivo(true);

        try {
            return usuarioService.salvar(usuario);
        } catch (IllegalArgumentException erro) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    erro.getMessage()
            );
        }
    }

    @PutMapping("/{id}")
    public Usuario atualizarDados(
            @PathVariable Long id,
            @RequestBody Usuario dados,
            @AuthenticationPrincipal Jwt jwt) {

        verificarPermissao(id, jwt);

        try {
            return usuarioService.atualizarDados(id, dados);
        } catch (IllegalArgumentException erro) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    erro.getMessage()
            );
        }
    }

    @PatchMapping("/{id}/senha")
    public void alterarSenha(
            @PathVariable Long id,
            @RequestBody AlteracaoSenhaRequest dados,
            @AuthenticationPrincipal Jwt jwt) {

        verificarPermissao(id, jwt);

        try {
            usuarioService.alterarSenha(
                    id,
                    dados.senhaAtual(),
                    dados.novaSenha()
            );
        } catch (IllegalArgumentException erro) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    erro.getMessage()
            );
        }
    }

    @DeleteMapping("/{id}")
    public void excluir(
            @PathVariable Long id,
            @AuthenticationPrincipal Jwt jwt) {

        verificarPermissao(id, jwt);

        try {
            usuarioService.excluir(id);
        } catch (IllegalArgumentException erro) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    erro.getMessage()
            );
        }
    }

    private void verificarAdmin(Jwt jwt) {

        String tipoUsuario = jwt.getClaimAsString("tipoUsuario");

        if (!"ADMIN".equals(tipoUsuario)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Apenas administradores podem realizar esta operação."
            );
        }
    }

    private void verificarPermissao(Long id, Jwt jwt) {

        String tipoUsuario = jwt.getClaimAsString("tipoUsuario");

        Object idUsuarioToken = jwt.getClaim("idUsuario");

        boolean administrador = "ADMIN".equals(tipoUsuario);

        boolean proprioUsuario =
                idUsuarioToken != null &&
                        id.toString().equals(idUsuarioToken.toString());

        if (!administrador && !proprioUsuario) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Você não tem permissão para acessar esta conta."
            );
        }
    }
}