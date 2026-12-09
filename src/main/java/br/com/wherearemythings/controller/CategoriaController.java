
package br.com.wherearemythings.controller;

import br.com.wherearemythings.entity.Categoria;
import br.com.wherearemythings.service.CategoriaService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categorias")
@CrossOrigin(origins = "http://localhost:5173")
public class CategoriaController {

    private final CategoriaService categoriaService;

    public CategoriaController(CategoriaService categoriaService) {
        this.categoriaService = categoriaService;
    }

    @GetMapping
    public List<Categoria> listarTodas() {
        return categoriaService.listarTodas();
    }

    @GetMapping("/ativas")
    public List<Categoria> listarAtivas() {
        return categoriaService.listarAtivas();
    }

    @PostMapping
    public Categoria cadastrar(@RequestBody Categoria categoria) {
        return categoriaService.cadastrar(categoria.getNome());
    }

    @PutMapping("/{id}")
    public Categoria editar(
            @PathVariable Long id,
            @RequestBody Categoria categoria) {
        return categoriaService.editar(id, categoria.getNome());
    }

    @PatchMapping("/{id}/desativar")
    public void desativar(@PathVariable Long id) {
        categoriaService.desativar(id);
    }

    @PatchMapping("/{id}/ativar")
    public void ativar(@PathVariable Long id) {
        categoriaService.ativar(id);
    }

    @DeleteMapping("/{id}")
    public void excluir(@PathVariable Long id) {
        categoriaService.excluir(id);
    }

    @DeleteMapping("/limpar")
    public void limparTodas() {
        categoriaService.limparTodas();
    }
}