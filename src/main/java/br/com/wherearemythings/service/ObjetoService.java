
package br.com.wherearemythings.service;

import br.com.wherearemythings.entity.Objeto;
import br.com.wherearemythings.entity.Categoria;
import br.com.wherearemythings.entity.Usuario;
import br.com.wherearemythings.repository.ObjetoRepository;
import br.com.wherearemythings.repository.CategoriaRepository;
import br.com.wherearemythings.repository.RegistroRepository;
import br.com.wherearemythings.repository.UsuarioRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
public class ObjetoService {

    private final ObjetoRepository objetoRepository;
    private final CategoriaRepository categoriaRepository;
    private final RegistroRepository registroRepository;
    private final UsuarioRepository usuarioRepository;
    private final ArquivoService arquivoService;

    public ObjetoService(
            ObjetoRepository objetoRepository,
            CategoriaRepository categoriaRepository,
            RegistroRepository registroRepository,
            UsuarioRepository usuarioRepository,
            ArquivoService arquivoService) {

        this.objetoRepository = objetoRepository;
        this.categoriaRepository = categoriaRepository;
        this.registroRepository = registroRepository;
        this.usuarioRepository = usuarioRepository;
        this.arquivoService = arquivoService;
    }

    public Objeto salvar(Objeto objeto, Long idUsuario) {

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

        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() ->
                        new IllegalArgumentException("Usuário não encontrado.")
                );

        objeto.setCategoria(categoria);
        objeto.setUsuario(usuario);

        return objetoRepository.save(objeto);
    }

    public Objeto editar(Long id, Objeto dados, Long idUsuario) {

        Objeto objeto = objetoRepository
                .findByIdObjetoAndUsuario_IdUsuario(id, idUsuario)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Objeto não encontrado ou você não tem permissão para editá-lo."
                        )
                );

        if (dados.getNome() == null || dados.getNome().isBlank()) {
            throw new IllegalArgumentException("Informe o nome do objeto.");
        }

        if (dados.getCategoria() == null ||
                dados.getCategoria().getIdCategoria() == null) {
            throw new IllegalArgumentException("Selecione uma categoria.");
        }

        Categoria categoria = categoriaRepository.findById(
                dados.getCategoria().getIdCategoria()
        ).orElseThrow(() ->
                new IllegalArgumentException("Categoria não encontrada.")
        );

        if (!categoria.isAtiva()) {
            throw new IllegalArgumentException("Esta categoria está inativa.");
        }

        objeto.setNome(dados.getNome());
        objeto.setDescricao(dados.getDescricao());
        objeto.setMarca(dados.getMarca());
        objeto.setCor(dados.getCor());

        if (dados.getFoto() != null && !dados.getFoto().isBlank()) {
            objeto.setFoto(dados.getFoto());
        }

        objeto.setCategoria(categoria);

        return objetoRepository.save(objeto);
    }

    public Objeto salvarFoto(
            Long id,
            Long idUsuario,
            MultipartFile arquivo) {

        Objeto objeto = objetoRepository
                .findByIdObjetoAndUsuario_IdUsuario(id, idUsuario)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Objeto não encontrado ou você não tem permissão para alterar sua foto."
                        )
                );

        String caminhoFoto = arquivoService.salvar(arquivo);

        objeto.setFoto(caminhoFoto);

        return objetoRepository.save(objeto);
    }

    public List<Objeto> listarTodos() {
        return objetoRepository.findAll();
    }

    public List<Objeto> listarPorUsuario(Long idUsuario) {
        return objetoRepository.findByUsuario_IdUsuario(idUsuario);
    }

    public Objeto buscarPorId(Long id) {
        return objetoRepository.findById(id).orElse(null);
    }

    @Transactional
    public void excluir(Long id, Long idUsuario) {

        Objeto objeto = objetoRepository
                .findByIdObjetoAndUsuario_IdUsuario(id, idUsuario)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Objeto não encontrado ou você não tem permissão para excluí-lo."
                        )
                );

        registroRepository.deleteByObjeto_IdObjeto(id);

        objetoRepository.delete(objeto);
    }
}