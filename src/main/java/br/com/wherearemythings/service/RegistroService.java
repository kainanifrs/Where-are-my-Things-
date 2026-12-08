
package br.com.wherearemythings.service;

import br.com.wherearemythings.entity.Registro;
import br.com.wherearemythings.entity.LocalOcorrencia;
import br.com.wherearemythings.entity.Usuario;
import br.com.wherearemythings.repository.RegistroRepository;
import br.com.wherearemythings.repository.LocalOcorrenciaRepository;
import br.com.wherearemythings.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;

@Service
public class RegistroService {

    private final RegistroRepository registroRepository;
    private final LocalOcorrenciaRepository localRepository;
    private final UsuarioRepository usuarioRepository;

    public RegistroService(
            RegistroRepository registroRepository,
            LocalOcorrenciaRepository localRepository,
            UsuarioRepository usuarioRepository) {

        this.registroRepository = registroRepository;
        this.localRepository = localRepository;
        this.usuarioRepository = usuarioRepository;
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

    // Registra que outro usuário encontrou um objeto perdido
    public Registro registrarEncontrado(
            Long idRegistroOriginal,
            Registro dados,
            Long idUsuario) {

        Registro original = registroRepository.findById(idRegistroOriginal)
                .orElseThrow(() ->
                        new IllegalArgumentException("Registro original não encontrado.")
                );

        if (!"PERDIDO".equalsIgnoreCase(original.getTipoRegistro())) {
            throw new IllegalArgumentException(
                    "Este registro não é de um objeto perdido."
            );
        }

        if (!"ATIVO".equalsIgnoreCase(original.getStatus())) {
            throw new IllegalArgumentException(
                    "Este objeto não está mais disponível."
            );
        }

        if (Objects.equals(
                original.getUsuario().getIdUsuario(),
                idUsuario)) {
            throw new IllegalArgumentException("O próprio dono não pode registrar que encontrou seu objeto.");
        }

        if (dados.getLocalOcorrencia() == null || dados.getLocalOcorrencia().getIdLocal() == null) {
            throw new IllegalArgumentException("Informe o local onde encontrou o objeto.");
        }

        LocalOcorrencia local = localRepository.findById(
                dados.getLocalOcorrencia().getIdLocal()
        ).orElseThrow(() ->
                new IllegalArgumentException("Local não encontrado.")
        );

        if (!local.isAtivo()) {
            throw new IllegalArgumentException("Este local está inativo.");
        }

        if (dados.getDataOcorrencia() == null) {
            throw new IllegalArgumentException("Informe a data em que encontrou o objeto.");
        }

        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() ->
                        new IllegalArgumentException("Usuário não encontrado.")
                );

        Registro novoRegistro = new Registro();

        novoRegistro.setObjeto(original.getObjeto());
        novoRegistro.setUsuario(usuario);
        novoRegistro.setTipoRegistro("ENCONTRADO");
        novoRegistro.setLocalOcorrencia(local);
        novoRegistro.setDataOcorrencia(dados.getDataOcorrencia());
        novoRegistro.setObservacao(dados.getObservacao());
        novoRegistro.setStatus("AGUARDANDO");
        novoRegistro.setRegistroRelacionado(original);

        return registroRepository.save(novoRegistro);
    }

    // Proprietário confirma que o objeto encontrado é dele
    @Transactional
    public Registro confirmarEncontrado(Long idRegistroEncontrado, Long idUsuario) {

        Registro encontrado = registroRepository.findById(idRegistroEncontrado)
                .orElseThrow(() ->
                        new IllegalArgumentException("Registro encontrado não localizado.")
                );

        Registro original = encontrado.getRegistroRelacionado();

        validarProprietarioEStatus(encontrado, original, idUsuario);

        original.setStatus("RESOLVIDO");
        encontrado.setStatus("CONFIRMADO");

        registroRepository.save(original);

        return registroRepository.save(encontrado);
    }

    // Proprietário informa que o objeto encontrado não é dele
    @Transactional
    public Registro recusarEncontrado(Long idRegistroEncontrado, Long idUsuario) {

        Registro encontrado = registroRepository.findById(idRegistroEncontrado)
                .orElseThrow(() ->
                        new IllegalArgumentException("Registro encontrado não localizado.")
                );

        Registro original = encontrado.getRegistroRelacionado();

        validarProprietarioEStatus(encontrado, original, idUsuario);

        encontrado.setStatus("RECUSADO");

        return registroRepository.save(encontrado);
    }

    // Verifica se quem está respondendo é realmente o proprietário
    private void validarProprietarioEStatus(Registro encontrado, Registro original, Long idUsuario) {
        if (!"ENCONTRADO".equalsIgnoreCase(encontrado.getTipoRegistro())) {
            throw new IllegalArgumentException("Este registro não é uma comunicação de objeto encontrado.");
        }

        if (original == null) {
            throw new IllegalArgumentException("Este registro não está vinculado a um registro original.");
        }

        if (!Objects.equals(original.getUsuario().getIdUsuario(), idUsuario)) {
            throw new IllegalArgumentException("Somente o proprietário pode responder.");
        }

        if (!"AGUARDANDO".equalsIgnoreCase(encontrado.getStatus())) {
            throw new IllegalArgumentException("Este registro já recebeu uma resposta.");
        }

        if (!"ATIVO".equalsIgnoreCase(original.getStatus())) {
            throw new IllegalArgumentException("O registro original não está mais ativo.");
        }
    }

    public void excluir(Long id) {
        registroRepository.deleteById(id);
    }
}