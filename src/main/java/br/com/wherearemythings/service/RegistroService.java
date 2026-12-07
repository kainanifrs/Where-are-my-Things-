
package br.com.wherearemythings.service;

import br.com.wherearemythings.entity.Registro;
import br.com.wherearemythings.entity.LocalOcorrencia;
import br.com.wherearemythings.repository.RegistroRepository;
import br.com.wherearemythings.repository.LocalOcorrenciaRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;

@Service
public class RegistroService {

    private final RegistroRepository registroRepository;
    private final LocalOcorrenciaRepository localRepository;

    public RegistroService(RegistroRepository registroRepository, LocalOcorrenciaRepository localRepository) {
        this.registroRepository = registroRepository;
        this.localRepository = localRepository;
    }

    public Registro salvar(Registro registro) {
        if (registro.getLocalOcorrencia() == null ||
                registro.getLocalOcorrencia().getIdLocal() == null) {
            throw new IllegalArgumentException("Selecione um local.");
        }

        LocalOcorrencia local = localRepository.findById(
                registro.getLocalOcorrencia().getIdLocal()
        ).orElseThrow(() ->
                new IllegalArgumentException("Local não encontrado.")
        );

        if (!local.isAtivo()) {
            throw new IllegalArgumentException("Este local está inativo.");
        }

        registro.setLocalOcorrencia(local);

        return registroRepository.save(registro);
    }

    public List<Registro> listarTodos() {
        return registroRepository.findAll();
    }

    public Registro buscarPorId(Long id) {
        return registroRepository.findById(id).orElse(null);
    }

    public void excluir(Long id) {
        registroRepository.deleteById(id);
    }

    public Registro marcarComoEncontrado(Long idRegistro, Long idUsuario) {

        Registro registro = registroRepository.findById(idRegistro)
                .orElseThrow(() ->
                        new IllegalArgumentException("Registro não encontrado.")
                );

        if (!Objects.equals(registro.getUsuario().getIdUsuario(), idUsuario)) {
            throw new IllegalArgumentException("Você não pode alterar este registro.");
        }

        if (!"PERDIDO".equalsIgnoreCase(registro.getTipoRegistro())) {
            throw new IllegalArgumentException("Somente registros de objetos perdidos podem ser resolvidos.");
        }

        if (!"ATIVO".equalsIgnoreCase(registro.getStatus())) {
            throw new IllegalArgumentException("Este registro já foi resolvido.");
        }

        registro.setStatus("RESOLVIDO");

        return registroRepository.save(registro);
    }
}