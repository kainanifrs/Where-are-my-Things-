
package br.com.wherearemythings.controller;

import br.com.wherearemythings.entity.Registro;
import br.com.wherearemythings.service.RegistroService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/registros")
@CrossOrigin(origins = "http://localhost:5173")
public class RegistroController {

    private final RegistroService registroService;

    public RegistroController(RegistroService registroService) {
        this.registroService = registroService;
    }

    @GetMapping
    public List<Registro> listar() {
        return registroService.listarTodos();
    }

    @GetMapping("/{id}")
    public Registro buscarPorId(@PathVariable Long id) {
        return registroService.buscarPorId(id);
    }

    @PostMapping
    public Registro salvar(@RequestBody Registro registro) {
        return registroService.salvar(registro);
    }

    // Usuário informa que encontrou um objeto perdido
    @PostMapping("/{idRegistroOriginal}/encontrado")
    public Registro registrarEncontrado(
            @PathVariable Long idRegistroOriginal,
            @RequestBody Registro dados,
            @AuthenticationPrincipal Jwt jwt) {

        Long idUsuario = jwt.getClaim("idUsuario");

        return registroService.registrarEncontrado(
                idRegistroOriginal,
                dados,
                idUsuario
        );
    }

    // Proprietário confirma que o objeto é dele
    @PatchMapping("/{id}/confirmar")
    public Registro confirmarEncontrado(
            @PathVariable Long id,
            @AuthenticationPrincipal Jwt jwt) {

        Long idUsuario = jwt.getClaim("idUsuario");

        return registroService.confirmarEncontrado(id, idUsuario);
    }

    // Proprietário recusa o objeto encontrado
    @PatchMapping("/{id}/recusar")
    public Registro recusarEncontrado(
            @PathVariable Long id,
            @AuthenticationPrincipal Jwt jwt) {

        Long idUsuario = jwt.getClaim("idUsuario");

        return registroService.recusarEncontrado(id, idUsuario);
    }

    @DeleteMapping("/{id}")
    public void remover(@PathVariable Long id) {
        registroService.excluir(id);
    }
}