
import "./Objetos.css";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

function Objetos() {
    const navigate = useNavigate();

    const idUsuarioLogado = sessionStorage.getItem("idUsuario");
    const tipoUsuarioLogado = sessionStorage.getItem("tipoUsuario");
    const ehAdmin = tipoUsuarioLogado === "ADMIN";

    const [pesquisa, setPesquisa] = useState("");
    const [objetos, setObjetos] = useState([]);
    const [registros, setRegistros] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [locais, setLocais] = useState([]);

    const [categoriaSelecionada, setCategoriaSelecionada] = useState("");
    const [localSelecionado, setLocalSelecionado] = useState("");

    const [carregando, setCarregando] = useState(true);
    const [objetoEditando, setObjetoEditando] = useState(null);
    const [dadosEdicao, setDadosEdicao] = useState({});

    const [registroEncontradoEditando, setRegistroEncontradoEditando] = useState(null);
    const [dadosEncontrado, setDadosEncontrado] = useState({
        idLocal: "",
        dataOcorrencia: "",
        observacao: ""
    });

    const [fotoEncontrado, setFotoEncontrado] = useState(null);

    const [mensagem, setMensagem] = useState("");
    const [limpandoPerdidos, setLimpandoPerdidos] = useState(false);

    useEffect(() => {
        if (!idUsuarioLogado) {
            navigate("/login");
        }
    }, [idUsuarioLogado, navigate]);

    // Busca os objetos
    useEffect(() => {
        async function buscarObjetos() {
            try {
                const token = sessionStorage.getItem("token");

                const resposta = await fetch(
                    "http://localhost:8080/api/objetos",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (!resposta.ok) {
                    throw new Error("Erro ao buscar objetos.");
                }

                setObjetos(await resposta.json());

            } catch (erro) {
                console.error("Erro ao buscar objetos:", erro);
            } finally {
                setCarregando(false);
            }
        }

        buscarObjetos();
    }, []);

    // Busca os registros
    useEffect(() => {
        async function buscarRegistros() {
            try {
                const token = sessionStorage.getItem("token");

                const resposta = await fetch(
                    "http://localhost:8080/api/registros",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (!resposta.ok) {
                    throw new Error("Erro ao buscar registros.");
                }

                setRegistros(await resposta.json());

            } catch (erro) {
                console.error("Erro ao buscar registros:", erro);
            }
        }

        buscarRegistros();
    }, []);

    // Busca categorias ativas
    useEffect(() => {
        async function buscarCategorias() {
            try {
                const token = sessionStorage.getItem("token");

                const resposta = await fetch(
                    "http://localhost:8080/api/categorias/ativas",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (!resposta.ok) {
                    throw new Error("Erro ao buscar categorias.");
                }

                setCategorias(await resposta.json());

            } catch (erro) {
                console.error("Erro ao buscar categorias:", erro);
            }
        }

        buscarCategorias();
    }, []);

    // Busca locais ativos
    useEffect(() => {
        async function buscarLocais() {
            try {
                const token = sessionStorage.getItem("token");

                const resposta = await fetch(
                    "http://localhost:8080/api/locais/ativos",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (!resposta.ok) {
                    throw new Error("Erro ao buscar locais.");
                }

                setLocais(await resposta.json());

            } catch (erro) {
                console.error("Erro ao buscar locais:", erro);
            }
        }

        buscarLocais();
    }, []);

    // Limpa somente objetos que continuam perdidos e ativos
    async function limparObjetosPerdidos() {

        const idsObjetosEncontrados = registros
            .filter(
                (registro) =>
                    registro.tipoRegistro === "ENCONTRADO" &&
                    registro.status === "CONFIRMADO"
            )
            .map((registro) => String(registro.objeto?.idObjeto));

        const idsObjetosExcluidos = [
            ...new Set(
                registros
                    .filter(
                        (registro) =>
                            registro.tipoRegistro === "PERDIDO" &&
                            registro.status === "ATIVO" &&
                            !registro.registroRelacionado &&
                            !idsObjetosEncontrados.includes(
                                String(registro.objeto?.idObjeto)
                            )
                    )
                    .map((registro) => String(registro.objeto?.idObjeto))
            )
        ];

        if (idsObjetosExcluidos.length === 0) {
            setMensagem("Nenhum objeto perdido ativo para excluir.");
            return;
        }

        const confirmar = window.confirm(
            "ATENÇÃO!\n\n" +
            "Esta operação excluirá permanentemente:\n\n" +
            "- Os objetos cujo registro original PERDIDO continua ATIVO;\n" +
            "- Todos os registros relacionados a esses objetos;\n" +
            "- As fotos desses objetos.\n\n" +
            "Objetos encontrados e confirmados serão preservados.\n\n" +
            "Deseja realmente continuar?"
        );

        if (!confirmar) return;

        try {
            setLimpandoPerdidos(true);
            setMensagem("");

            const token = sessionStorage.getItem("token");

            const resposta = await fetch(
                "http://localhost:8080/api/registros/admin/limpar-objetos-perdidos",
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!resposta.ok) {
                throw new Error(
                    "Não foi possível limpar os objetos perdidos."
                );
            }

            const quantidadeExcluida = await resposta.json();

            setObjetos((anteriores) =>
                anteriores.filter(
                    (objeto) =>
                        !idsObjetosExcluidos.includes(
                            String(objeto.idObjeto)
                        )
                )
            );

            setRegistros((anteriores) =>
                anteriores.filter(
                    (registro) =>
                        !idsObjetosExcluidos.includes(
                            String(registro.objeto?.idObjeto)
                        )
                )
            );

            setMensagem(
                quantidadeExcluida === 0
                    ? "Não havia objetos perdidos ativos para excluir."
                    : `${quantidadeExcluida} objeto(s) perdido(s) excluído(s) com sucesso!`
            );

        } catch (erro) {
            console.error("Erro ao limpar objetos perdidos:", erro);
            setMensagem(
                "Erro ao limpar objetos perdidos. Tente novamente."
            );
        } finally {
            setLimpandoPerdidos(false);
        }
    }

    // Abre o formulário de edição
    function iniciarEdicao(objeto) {
        setObjetoEditando(objeto);

        setDadosEdicao({
            nome: objeto.nome || "",
            descricao: objeto.descricao || "",
            marca: objeto.marca || "",
            cor: objeto.cor || "",
            idCategoria: objeto.categoria?.idCategoria || ""
        });

        setMensagem("");
    }

    function alterarCampo(evento) {
        const { name, value } = evento.target;

        setDadosEdicao((anterior) => ({
            ...anterior,
            [name]: value
        }));
    }

    // Salva as alterações do objeto
    async function salvarEdicao(evento) {
        evento.preventDefault();

        try {
            const token = sessionStorage.getItem("token");

            const categoriaSelecionadaEdicao = categorias.find(
                (categoria) =>
                    String(categoria.idCategoria) ===
                    String(dadosEdicao.idCategoria)
            );

            if (!categoriaSelecionadaEdicao) {
                setMensagem("Selecione uma categoria válida.");
                return;
            }

            const resposta = await fetch(
                `http://localhost:8080/api/objetos/${objetoEditando.idObjeto}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        nome: dadosEdicao.nome,
                        descricao: dadosEdicao.descricao,
                        marca: dadosEdicao.marca,
                        cor: dadosEdicao.cor,
                        foto: objetoEditando.foto || null,
                        categoria: {
                            idCategoria: Number(dadosEdicao.idCategoria)
                        }
                    })
                }
            );

            if (!resposta.ok) {
                throw new Error("Não foi possível editar o objeto.");
            }

            setObjetos((anteriores) =>
                anteriores.map((objeto) =>
                    objeto.idObjeto === objetoEditando.idObjeto
                        ? {
                            ...objeto,
                            nome: dadosEdicao.nome,
                            descricao: dadosEdicao.descricao,
                            marca: dadosEdicao.marca,
                            cor: dadosEdicao.cor,
                            categoria: categoriaSelecionadaEdicao
                        }
                        : objeto
                )
            );

            setObjetoEditando(null);
            setMensagem("Objeto atualizado com sucesso!");

        } catch (erro) {
            console.error("Erro ao editar objeto:", erro);
            setMensagem("Erro ao editar objeto. Tente novamente.");
        }
    }

    // Exclui o objeto e seus registros
    async function excluirObjeto(objeto) {
        const confirmar = window.confirm(
            `Deseja realmente excluir o objeto "${objeto.nome}"? Todos os registros relacionados a ele também serão excluídos.`
        );

        if (!confirmar) return;

        try {
            const token = sessionStorage.getItem("token");

            const resposta = await fetch(
                `http://localhost:8080/api/objetos/${objeto.idObjeto}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!resposta.ok) {
                throw new Error("Não foi possível excluir o objeto.");
            }

            setObjetos((anteriores) =>
                anteriores.filter(
                    (item) => item.idObjeto !== objeto.idObjeto
                )
            );

            setRegistros((anteriores) =>
                anteriores.filter(
                    (registro) =>
                        String(registro.objeto?.idObjeto) !==
                        String(objeto.idObjeto)
                )
            );

            if (objetoEditando?.idObjeto === objeto.idObjeto) {
                setObjetoEditando(null);
            }

            setMensagem("Objeto excluído com sucesso!");

        } catch (erro) {
            console.error("Erro ao excluir objeto:", erro);
            setMensagem("Erro ao excluir objeto. Tente novamente.");
        }
    }

    // Abre o formulário para informar que encontrou um objeto
    function iniciarRegistroEncontrado(registro) {
        setRegistroEncontradoEditando(registro);

        setDadosEncontrado({
            idLocal: "",
            dataOcorrencia: "",
            observacao: ""
        });

        setFotoEncontrado(null);
        setMensagem("");
    }

    function alterarCampoEncontrado(evento) {
        const { name, value } = evento.target;

        setDadosEncontrado((anterior) => ({
            ...anterior,
            [name]: value
        }));
    }

    // Envia o relato de objeto encontrado, incluindo a foto opcional
    async function enviarRegistroEncontrado(evento) {
        evento.preventDefault();

        try {
            const token = sessionStorage.getItem("token");

            const formData = new FormData();

            formData.append(
                "dados",
                JSON.stringify({
                    localOcorrencia: {
                        idLocal: Number(dadosEncontrado.idLocal)
                    },
                    dataOcorrencia: dadosEncontrado.dataOcorrencia,
                    observacao: dadosEncontrado.observacao
                })
            );

            if (fotoEncontrado) {
                formData.append("foto", fotoEncontrado);
            }

            const resposta = await fetch(
                `http://localhost:8080/api/registros/${registroEncontradoEditando.idRegistro}/encontrado`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    body: formData
                }
            );

            if (!resposta.ok) {
                const erro = await resposta.text();
                throw new Error(erro || "Não foi possível enviar o relato.");
            }

            const novoRegistro = await resposta.json();

            setRegistros((anteriores) => [
                ...anteriores,
                novoRegistro
            ]);

            setRegistroEncontradoEditando(null);
            setFotoEncontrado(null);

            setMensagem("Relato enviado! O proprietário será avisado para confirmar.");

        } catch (erro) {
            console.error("Erro ao registrar objeto encontrado:", erro);
            setMensagem("Erro ao enviar relato. Verifique os dados e tente novamente.");
        }
    }

    // Proprietário confirma que o objeto é dele
    async function confirmarEncontrado(registroOriginal, registroEncontrado) {
        const confirmar = window.confirm(
            "Você confirma que este é realmente o seu objeto?"
        );

        if (!confirmar) return;

        try {
            const token = sessionStorage.getItem("token");

            const resposta = await fetch(
                `http://localhost:8080/api/registros/${registroEncontrado.idRegistro}/confirmar`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!resposta.ok) {
                throw new Error("Não foi possível confirmar o objeto.");
            }

            setRegistros((anteriores) =>
                anteriores.map((registro) => {
                    if (registro.idRegistro === registroOriginal.idRegistro) {
                        return { ...registro, status: "RESOLVIDO" };
                    }

                    if (registro.idRegistro === registroEncontrado.idRegistro) {
                        return { ...registro, status: "CONFIRMADO" };
                    }

                    return registro;
                })
            );

            setMensagem("Objeto confirmado! O registro foi resolvido.");

        } catch (erro) {
            console.error("Erro ao confirmar objeto:", erro);
            setMensagem("Erro ao confirmar. Tente novamente.");
        }
    }

    // Proprietário recusa o objeto encontrado
    async function recusarEncontrado(registroEncontrado) {
        const confirmar = window.confirm(
            "Você confirma que este objeto NÃO é seu?"
        );

        if (!confirmar) return;

        try {
            const token = sessionStorage.getItem("token");

            const resposta = await fetch(
                `http://localhost:8080/api/registros/${registroEncontrado.idRegistro}/recusar`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!resposta.ok) {
                throw new Error("Não foi possível recusar o relato.");
            }

            setRegistros((anteriores) =>
                anteriores.map((registro) =>
                    registro.idRegistro === registroEncontrado.idRegistro
                        ? { ...registro, status: "RECUSADO" }
                        : registro
                )
            );

            setMensagem("Relato recusado. O objeto continua anunciado como perdido.");

        } catch (erro) {
            console.error("Erro ao recusar relato:", erro);
            setMensagem("Erro ao recusar relato. Tente novamente.");
        }
    }

    // Considera somente os registros originais ATIVOS de objetos perdidos
    const objetosFiltrados = objetos.filter((objeto) => {
        const correspondePesquisa = (objeto.nome || "")
            .toLowerCase()
            .includes(pesquisa.toLowerCase());

        const correspondeCategoria =
            categoriaSelecionada === "" ||
            String(objeto.categoria?.idCategoria) ===
            String(categoriaSelecionada);

        const registrosOriginais = registros.filter(
            (registro) =>
                String(registro.objeto?.idObjeto) === String(objeto.idObjeto) &&
                registro.tipoRegistro === "PERDIDO" &&
                !registro.registroRelacionado &&
                registro.status === "ATIVO"
        );

        const correspondeLocal =
            localSelecionado === "" ||
            registrosOriginais.some(
                (registro) =>
                    String(registro.localOcorrencia?.idLocal) ===
                    String(localSelecionado)
            );

        return correspondePesquisa &&
            correspondeCategoria &&
            correspondeLocal &&
            registrosOriginais.length > 0;
    });

    return (
        <main className="pagina-objetos">
            <Navbar />

            <div className="conteudo-objetos">

                <h1>Mural de objetos perdidos</h1>

                <button
                    className="btn-cadastrar-objeto"
                    onClick={() => navigate("/cadastrar-objeto")}
                >
                    + Cadastrar objeto
                </button>

                <p className="descricao-objetos">
                    Confira os objetos perdidos registrados na plataforma.
                    Se encontrar algum deles, avise o proprietário!
                </p>

                {mensagem && (
                    <p className="mensagem-objetos">{mensagem}</p>
                )}

                <div className="filtros-objetos">

                    <input
                        type="text"
                        placeholder="Pesquisar objeto..."
                        value={pesquisa}
                        onChange={(evento) => setPesquisa(evento.target.value)}
                    />

                    <select
                        value={categoriaSelecionada}
                        onChange={(evento) =>
                            setCategoriaSelecionada(evento.target.value)
                        }
                    >
                        <option value="">Todas as categorias</option>

                        {categorias.map((categoria) => (
                            <option
                                key={categoria.idCategoria}
                                value={categoria.idCategoria}
                            >
                                {categoria.nome}
                            </option>
                        ))}
                    </select>

                    <select
                        value={localSelecionado}
                        onChange={(evento) => setLocalSelecionado(evento.target.value)}
                    >
                        <option value="">Todos os locais</option>

                        {locais.map((local) => (
                            <option key={local.idLocal} value={local.idLocal}>
                                {local.nome}
                            </option>
                        ))}
                    </select>

                </div>

                {ehAdmin && (
                    <div className="area-limpeza-encontrados">
                        <button
                            type="button"
                            className="btn-limpar-encontrados"
                            onClick={limparObjetosPerdidos}
                            disabled={limpandoPerdidos}
                        >
                            {limpandoPerdidos
                                ? "Limpando..."
                                : "Limpar objetos perdidos"}
                        </button>
                    </div>
                )}

                <div className="lista-objetos">

                    {carregando ? (
                        <p>Carregando objetos...</p>
                    ) : objetosFiltrados.length === 0 ? (
                        <p>Nenhum objeto perdido encontrado.</p>
                    ) : (
                        objetosFiltrados.map((objeto) => {

                            const pertenceAoUsuario =
                                String(objeto.usuario?.idUsuario) ===
                                String(idUsuarioLogado);

                            const registrosOriginais = registros.filter(
                                (registro) =>
                                    String(registro.objeto?.idObjeto) ===
                                    String(objeto.idObjeto) &&
                                    registro.tipoRegistro === "PERDIDO" &&
                                    !registro.registroRelacionado &&
                                    registro.status === "ATIVO"
                            );

                            return (
                                <article
                                    className="card-objeto"
                                    key={objeto.idObjeto}
                                >

                                    {objeto.foto && (
                                        <img
                                            className="foto-objeto"
                                            src={`http://localhost:8080${objeto.foto}`}
                                            alt={`Foto de ${objeto.nome}`}
                                            style={{
                                                width: "100%",
                                                maxHeight: "220px",
                                                objectFit: "contain",
                                                marginBottom: "12px"
                                            }}
                                        />
                                    )}

                                    <h2>{objeto.nome}</h2>

                                    <p className="autor-objeto">
                                        <strong>Cadastrado por: </strong>
                                        {objeto.usuario?.nome || "Usuário"}
                                    </p>

                                    <p>
                                        <strong>Categoria: </strong>
                                        {objeto.categoria?.nome}
                                    </p>

                                    <p>
                                        <strong>Cor: </strong>
                                        {objeto.cor}
                                    </p>

                                    <p>
                                        <strong>Marca: </strong>
                                        {objeto.marca}
                                    </p>

                                    <p>
                                        <strong>Descrição: </strong>
                                        {objeto.descricao}
                                    </p>

                                    {registrosOriginais.map((registroOriginal) => {

                                        const relatosEncontrados = registros.filter(
                                            (registro) =>
                                                String(registro.registroRelacionado?.idRegistro) ===
                                                String(registroOriginal.idRegistro)
                                        );

                                        const jaRelatou = relatosEncontrados.some(
                                            (relato) =>
                                                String(relato.usuario?.idUsuario) ===
                                                String(idUsuarioLogado)
                                        );

                                        const podeInformarEncontrado =
                                            !pertenceAoUsuario &&
                                            registroOriginal.status === "ATIVO" &&
                                            !jaRelatou;

                                        return (
                                            <div key={registroOriginal.idRegistro}>

                                                <p>
                                                    <strong>Local onde foi perdido: </strong>
                                                    {registroOriginal.localOcorrencia?.nome}
                                                </p>

                                                <p>
                                                    <strong>Data: </strong>
                                                    {registroOriginal.dataOcorrencia
                                                        ? new Date(registroOriginal.dataOcorrencia).toLocaleString("pt-BR")
                                                        : "Não informada"}
                                                </p>

                                                <div className="area-botao-encontrado">
                                                    {podeInformarEncontrado && (
                                                        <button
                                                            type="button"
                                                            className="btn-encontrado-objeto"
                                                            onClick={() =>
                                                                iniciarRegistroEncontrado(registroOriginal)
                                                            }
                                                        >
                                                            Encontrei este objeto
                                                        </button>
                                                    )}
                                                </div>

                                                {registroEncontradoEditando?.idRegistro === registroOriginal.idRegistro && (
                                                    <form
                                                        className="form-editar-objeto form-encontrado"
                                                        onSubmit={enviarRegistroEncontrado}
                                                    >
                                                        <h3>Informar objeto encontrado</h3>

                                                        <label>Onde você encontrou?</label>
                                                        <select
                                                            name="idLocal"
                                                            value={dadosEncontrado.idLocal}
                                                            onChange={alterarCampoEncontrado}
                                                            required
                                                        >
                                                            <option value="">
                                                                Selecione o local
                                                            </option>

                                                            {locais.map((local) => (
                                                                <option
                                                                    key={local.idLocal}
                                                                    value={local.idLocal}
                                                                >
                                                                    {local.nome}
                                                                </option>
                                                            ))}
                                                        </select>

                                                        <label>Quando encontrou?</label>
                                                        <input
                                                            type="datetime-local"
                                                            name="dataOcorrencia"
                                                            value={dadosEncontrado.dataOcorrencia}
                                                            onChange={alterarCampoEncontrado}
                                                            required
                                                        />

                                                        <label>Descrição ou observação:</label>
                                                        <textarea
                                                            name="observacao"
                                                            value={dadosEncontrado.observacao}
                                                            onChange={alterarCampoEncontrado}
                                                            placeholder="Conte algum detalhe sobre o objeto encontrado..."
                                                        />

                                                        <label>Foto do objeto encontrado (opcional):</label>
                                                        <input
                                                            type="file"
                                                            accept="image/jpeg,image/png,image/webp"
                                                            onChange={(evento) =>
                                                                setFotoEncontrado(
                                                                    evento.target.files?.[0] || null
                                                                )
                                                            }
                                                        />

                                                        <p>
                                                            A foto deve ter no máximo 5 MB.
                                                        </p>

                                                        <button type="submit">
                                                            Enviar relato
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setRegistroEncontradoEditando(null);
                                                                setFotoEncontrado(null);
                                                            }}
                                                        >
                                                            Cancelar
                                                        </button>
                                                    </form>
                                                )}

                                                {relatosEncontrados.map((relato) => {

                                                    const proprietario =
                                                        String(registroOriginal.usuario?.idUsuario) ===
                                                        String(idUsuarioLogado);

                                                    const aguardando =
                                                        relato.status === "AGUARDANDO";

                                                    return (
                                                        <div
                                                            className="relato-encontrado"
                                                            key={relato.idRegistro}
                                                        >
                                                            <h3>Relato de objeto encontrado</h3>

                                                            {relato.fotoEncontrado && (
                                                                <img
                                                                    src={`http://localhost:8080${relato.fotoEncontrado}`}
                                                                    alt="Foto enviada no relato de objeto encontrado"
                                                                    style={{
                                                                        width: "100%",
                                                                        maxWidth: "300px",
                                                                        maxHeight: "220px",
                                                                        objectFit: "contain",
                                                                        marginBottom: "12px"
                                                                    }}
                                                                />
                                                            )}

                                                            <p>
                                                                <strong>Quem encontrou: </strong>
                                                                {relato.usuario?.nome || "Usuário"}
                                                            </p>

                                                            <p>
                                                                <strong>Local: </strong>
                                                                {relato.localOcorrencia?.nome}
                                                            </p>

                                                            <p>
                                                                <strong>Data: </strong>
                                                                {relato.dataOcorrencia
                                                                    ? new Date(relato.dataOcorrencia).toLocaleString("pt-BR")
                                                                    : "Não informada"}
                                                            </p>

                                                            <p>
                                                                <strong>Observação: </strong>
                                                                {relato.observacao || "Nenhuma observação."}
                                                            </p>

                                                            <p>
                                                                <strong>Status: </strong>
                                                                {relato.status}
                                                            </p>

                                                            {proprietario && aguardando && (
                                                                <div className="acoes-objeto">

                                                                    <button
                                                                        type="button"
                                                                        className="btn-editar-objeto"
                                                                        onClick={() =>
                                                                            confirmarEncontrado(
                                                                                registroOriginal,
                                                                                relato
                                                                            )
                                                                        }
                                                                    >
                                                                        Sim, é meu
                                                                    </button>

                                                                    <button
                                                                        type="button"
                                                                        className="btn-excluir-objeto"
                                                                        onClick={() =>
                                                                            recusarEncontrado(relato)
                                                                        }
                                                                    >
                                                                        Não é meu
                                                                    </button>

                                                                </div>
                                                            )}

                                                        </div>
                                                    );
                                                })}

                                            </div>
                                        );
                                    })}

                                    {pertenceAoUsuario && (
                                        <div className="acoes-objeto">

                                            <button
                                                type="button"
                                                className="btn-editar-objeto"
                                                onClick={() => iniciarEdicao(objeto)}
                                            >
                                                Editar
                                            </button>

                                            <button
                                                type="button"
                                                className="btn-excluir-objeto"
                                                onClick={() => excluirObjeto(objeto)}
                                            >
                                                Excluir
                                            </button>

                                        </div>
                                    )}

                                    {objetoEditando?.idObjeto === objeto.idObjeto && (
                                        <form
                                            className="form-editar-objeto"
                                            onSubmit={salvarEdicao}
                                        >
                                            <h3>Editar objeto</h3>

                                            <label>Nome:</label>
                                            <input
                                                type="text"
                                                name="nome"
                                                value={dadosEdicao.nome}
                                                onChange={alterarCampo}
                                                required
                                            />

                                            <label>Descrição:</label>
                                            <textarea
                                                name="descricao"
                                                value={dadosEdicao.descricao}
                                                onChange={alterarCampo}
                                            />

                                            <label>Marca:</label>
                                            <input
                                                type="text"
                                                name="marca"
                                                value={dadosEdicao.marca}
                                                onChange={alterarCampo}
                                            />

                                            <label>Cor:</label>
                                            <input
                                                type="text"
                                                name="cor"
                                                value={dadosEdicao.cor}
                                                onChange={alterarCampo}
                                            />

                                            <label>Categoria:</label>
                                            <select
                                                name="idCategoria"
                                                value={dadosEdicao.idCategoria}
                                                onChange={alterarCampo}
                                                required
                                            >
                                                <option value="">
                                                    Selecione uma categoria
                                                </option>

                                                {categorias.map((categoria) => (
                                                    <option
                                                        key={categoria.idCategoria}
                                                        value={categoria.idCategoria}
                                                    >
                                                        {categoria.nome}
                                                    </option>
                                                ))}
                                            </select>

                                            <button type="submit">
                                                Salvar alterações
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => setObjetoEditando(null)}
                                            >
                                                Cancelar
                                            </button>

                                        </form>
                                    )}

                                </article>
                            );
                        })
                    )}

                </div>
            </div>
        </main>
    );
}

export default Objetos;
