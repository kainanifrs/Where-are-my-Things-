package br.com.wherearemythings.service;

import br.com.wherearemythings.entity.Objeto;
import br.com.wherearemythings.repository.ObjetoRepository;
import br.com.wherearemythings.entity.Categoria;
import br.com.wherearemythings.repository.CategoriaRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service

public class ObjetoService {
    private final ObjetoRepository objetoRepository;
    private final CategoriaRepository categoriaRepository;

    public ObjetoService(ObjetoRepository objetorepository, CategoriaRepository categoriaRepository) {
        this.objetoRepository = objetorepository;
        this.categoriaRepository = categoriaRepository;
    }

    public Objeto salvar(Objeto objeto) {
        if (objeto.getCategoria() == null ||
                objeto.getCategoria().getIdCategoria() == null) {
            throw new IllegalArgumentException("Selecione uma categoria.");
        }

        Categoria categoria = categoriaRepository.findById(
                objeto.getCategoria().getIdCategoria()
        ).orElseThrow(() ->
                new IllegalArgumentException("Categoria não encontrada.")
        );

        if (!categoria.isAtiva()) {
            throw new IllegalArgumentException("Esta categoria está inativa.");
        }

        objeto.setCategoria(categoria);

        return objetoRepository.save(objeto);
    }

    public List<Objeto> listarTodos() {
        return objetoRepository.findAll();
    }

    public Objeto buscarPorId(Long id) {
        return objetoRepository.findById(id).orElse(null);
    }

    public void excluir(Long id) {
        objetoRepository.deleteById(id);
    }
}
