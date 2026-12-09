package br.com.wherearemythings.controller;

import br.com.wherearemythings.entity.Objeto;
import br.com.wherearemythings.service.ObjetoService;

import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/objetos")
@CrossOrigin(origins = "http://localhost:5173")
public class ObjetoController {

    private final ObjetoService objetoService;

    public ObjetoController(ObjetoService objetoService) {
        this.objetoService = objetoService;
    }

    @GetMapping
    public List<Objeto> listar() {
        return objetoService.listarTodos();
    }

    @GetMapping("/{id}")
    public Objeto buscarPorId(@PathVariable Long id) {
        return objetoService.buscarPorId(id);
    }

    @PostMapping
    public Objeto salvar(
            @RequestBody Objeto objeto,
            @AuthenticationPrincipal Jwt jwt) {

        Long idUsuario = jwt.getClaim("idUsuario");

        return objetoService.salvar(objeto, idUsuario);
    }

    @PostMapping(
            value = "/{id}/foto",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public Objeto salvarFoto(
            @PathVariable Long id,
            @RequestParam("arquivo") MultipartFile arquivo,
            @AuthenticationPrincipal Jwt jwt) {

        Long idUsuario = jwt.getClaim("idUsuario");

        return objetoService.salvarFoto(id, idUsuario, arquivo);
    }

    @PutMapping("/{id}")
    public Objeto editar(
            @PathVariable Long id,
            @RequestBody Objeto objeto,
            @AuthenticationPrincipal Jwt jwt) {

        Long idUsuario = jwt.getClaim("idUsuario");

        return objetoService.editar(id, objeto, idUsuario);
    }

    @DeleteMapping("/{id}")
    public void excluir(
            @PathVariable Long id,
            @AuthenticationPrincipal Jwt jwt) {

        Long idUsuario = jwt.getClaim("idUsuario");

        objetoService.excluir(id, idUsuario);
    }
}