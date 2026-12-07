
package br.com.wherearemythings.service;

import br.com.wherearemythings.entity.LocalOcorrencia;
import br.com.wherearemythings.entity.Objeto;
import br.com.wherearemythings.repository.LocalOcorrenciaRepository;
import br.com.wherearemythings.repository.RegistroRepository;
import br.com.wherearemythings.repository.ObjetoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class LocalOcorrenciaService {

    private final LocalOcorrenciaRepository localRepository;
    private final RegistroRepository registroRepository;
    private final ObjetoRepository objetoRepository;

    public LocalOcorrenciaService(
            LocalOcorrenciaRepository localRepository,
            RegistroRepository registroRepository,
            ObjetoRepository objetoRepository) {
        this.localRepository = localRepository;
        this.registroRepository = registroRepository;
        this.objetoRepository = objetoRepository;
    }

    public LocalOcorrencia salvar(LocalOcorrencia local) {

        if (local.getNome() == null || local.getNome().trim().isEmpty()) {
            throw new IllegalArgumentException("Informe o nome do local.");
        }

        String nome = local.getNome().trim();

        if (nome.length() > 100) {
            throw new IllegalArgumentException("O nome do local deve ter no máximo 100 caracteres.");
        }

        localRepository.findByNomeIgnoreCase(nome).ifPresent(existente -> {
            if (!existente.getIdLocal().equals(local.getIdLocal())) {
                throw new IllegalArgumentException("Já existe um local com esse nome.");
            }
        });

        local.setNome(nome);

        return localRepository.save(local);
    }

    public List<LocalOcorrencia> listarTodos() {
        return localRepository.findAll();
    }

    public List<LocalOcorrencia> listarAtivos() {
        return localRepository.findByAtivoTrueOrderByNomeAsc();
    }

    public LocalOcorrencia buscarPorId(Long id) {
        return localRepository.findById(id).orElse(null);
    }

    public LocalOcorrencia alterarSituacao(Long id, boolean ativo) {
        LocalOcorrencia local = localRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Local não encontrado."));

        local.setAtivo(ativo);

        return localRepository.save(local);
    }

    @Transactional
    public void excluir(Long id) {
        LocalOcorrencia local = localRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Local não encontrado."));

        List<Objeto> objetos = registroRepository
                .findDistinctObjetoByLocalOcorrencia_IdLocal(id);

        if (!objetos.isEmpty()) {
            registroRepository.deleteByObjetoIn(objetos);
            objetoRepository.deleteAll(objetos);
        }

        localRepository.delete(local);
    }
}