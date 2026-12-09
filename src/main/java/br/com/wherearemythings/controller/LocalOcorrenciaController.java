
package br.com.wherearemythings.controller;

import br.com.wherearemythings.entity.LocalOcorrencia;
import br.com.wherearemythings.service.LocalOcorrenciaService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/locais")
@CrossOrigin(origins = "http://localhost:5173")
public class LocalOcorrenciaController {

    private final LocalOcorrenciaService localService;

    public LocalOcorrenciaController(LocalOcorrenciaService localService) {
        this.localService = localService;
    }

    @GetMapping
    public List<LocalOcorrencia> listarTodos() {
        return localService.listarTodos();
    }

    @GetMapping("/ativos")
    public List<LocalOcorrencia> listarAtivos() {
        return localService.listarAtivos();
    }

    @GetMapping("/{id}")
    public LocalOcorrencia buscarPorId(@PathVariable Long id) {
        return localService.buscarPorId(id);
    }

    @PostMapping
    public LocalOcorrencia salvar(@RequestBody LocalOcorrencia local) {
        return localService.salvar(local);
    }

    @PutMapping("/{id}")
    public LocalOcorrencia editar(@PathVariable Long id, @RequestBody LocalOcorrencia local) {
        local.setIdLocal(id);

        return localService.salvar(local);
    }

    @PatchMapping("/{id}/situacao")
    public LocalOcorrencia alterarSituacao(@PathVariable Long id, @RequestParam boolean ativo) {
        return localService.alterarSituacao(id, ativo);
    }

    @DeleteMapping("/{id}")
    public void excluir(@PathVariable Long id) {
        localService.excluir(id);
    }

    @DeleteMapping("/limpar")
    public void limparTodos() {
        localService.limparTodos();
    }
}