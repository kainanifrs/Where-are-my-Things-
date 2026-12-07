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

    @GetMapping
    public List<Usuario> listar(@AuthenticationPrincipal Jwt jwt) {

        verificarAdmin(jwt);

        return usuarioService.listarTodos();
    }

    @GetMapping("/{id}")
    public Usuario buscarPorId(@PathVariable Long id, @AuthenticationPrincipal Jwt jwt) {

        verificarPermissao(id, jwt);

        return usuarioService.buscarPorId(id);
    }

    @PostMapping
    public Usuario salvar(@RequestBody Usuario usuario) {

        if (usuario.getIdUsuario() != null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Não é permitido informar um ID no cadastro.");
        }

        usuario.setTipoUsuario("USUARIO");
        usuario.setAtivo(true);

        try {
            return usuarioService.salvar(usuario);
        } catch (IllegalArgumentException erro) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, erro.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public void excluir(@PathVariable Long id, @AuthenticationPrincipal Jwt jwt) {
        verificarPermissao(id, jwt);

        usuarioService.excluir(id);
    }

    private void verificarAdmin(Jwt jwt) {
        String tipoUsuario = jwt.getClaimAsString("tipoUsuario");

        if (!"ADMIN".equals(tipoUsuario)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Apenas administradores podem realizar esta operação.");
        }
    }

    private void verificarPermissao(Long id, Jwt jwt) {
        String tipoUsuario = jwt.getClaimAsString("tipoUsuario");

        Object idUsuarioToken = jwt.getClaim("idUsuario");

        boolean administrador = "ADMIN".equals(tipoUsuario);

        boolean proprioUsuario = idUsuarioToken != null && id.toString().equals(idUsuarioToken.toString());

        if (!administrador && !proprioUsuario) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Você não tem permissão para acessar esta conta.");
        }
    }
}