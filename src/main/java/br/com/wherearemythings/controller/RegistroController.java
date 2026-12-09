
package br.com.wherearemythings.controller;

import br.com.wherearemythings.entity.Registro;
import br.com.wherearemythings.service.RegistroService;
import tools.jackson.databind.ObjectMapper;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/registros")
@CrossOrigin(origins = "http://localhost:5173")
public class RegistroController {

    private final RegistroService registroService;
    private final ObjectMapper objectMapper;

    public RegistroController(
            RegistroService registroService,
            ObjectMapper objectMapper) {

        this.registroService = registroService;
        this.objectMapper = objectMapper;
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
    @PostMapping(
            value = "/{idRegistroOriginal}/encontrado",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public Registro registrarEncontrado(
            @PathVariable Long idRegistroOriginal,
            @RequestPart("dados") String dadosJson,
            @RequestPart(value = "foto", required = false) MultipartFile foto,
            @AuthenticationPrincipal Jwt jwt) throws IOException {

        Long idUsuario = jwt.getClaim("idUsuario");

        Registro dados = objectMapper.readValue(
                dadosJson,
                Registro.class
        );

        return registroService.registrarEncontrado(
                idRegistroOriginal,
                dados,
                idUsuario,
                foto
        );
    }

    // Proprietário confirma que o objeto encontrado é dele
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

    // Limpeza de objetos encontrados e confirmados: somente ADMIN
    @DeleteMapping("/admin/limpar-encontrados-confirmados")
    public int limparObjetosEncontradosConfirmados() {
        return registroService.limparObjetosEncontradosConfirmados();
    }

    // Limpeza de objetos que continuam perdidos: somente ADMIN
    @DeleteMapping("/admin/limpar-objetos-perdidos")
    public int limparObjetosPerdidos() {
        return registroService.limparObjetosPerdidos();
    }

    @DeleteMapping("/{id}")
    public void remover(@PathVariable Long id) {
        registroService.excluir(id);
    }
}