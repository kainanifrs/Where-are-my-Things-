
import "./Objetos.css";
import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";

function Objetos() {
    const navigate = useNavigate();
    const nomeUsuario = sessionStorage.getItem("nomeUsuario");
    const tipoUsuario = sessionStorage.getItem("tipoUsuario");

    const [pesquisa, setPesquisa] = useState("");
    const [objetos, setObjetos] = useState([]);
    const [registros, setRegistros] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [locais, setLocais] = useState([]);
    const [tipoSelecionado, setTipoSelecionado] = useState("");
    const [categoriaSelecionada, setCategoriaSelecionada] = useState("");
    const [localSelecionado, setLocalSelecionado] = useState("");
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        const idUsuario = sessionStorage.getItem("idUsuario");

        if (!idUsuario) {
            navigate("/login");
        }
    }, []);

    useEffect(() => {
        async function buscarObjetos() {
            try {
                const token = sessionStorage.getItem("token");

                const resposta = await fetch("http://localhost:8080/api/objetos", {
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                });

                const dados = await resposta.json();
                setObjetos(dados);

            } catch (erro) {
                console.error("Erro ao buscar objetos:", erro);
            } finally {
                setCarregando(false);
            }
        }

        buscarObjetos();
    }, []);

    useEffect(() => {
        async function buscarRegistros() {
            try {
                const token = sessionStorage.getItem("token");

                const resposta = await fetch("http://localhost:8080/api/registros", {
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                });

                const dados = await resposta.json();
                setRegistros(dados);

            } catch (erro) {
                console.error("Erro ao buscar registros:", erro);
            }
        }

        buscarRegistros();
    }, []);

    // Busca as categorias cadastradas pelo ADMIN
    useEffect(() => {
        async function buscarCategorias() {
            try {
                const token = sessionStorage.getItem("token");

                const resposta = await fetch("http://localhost:8080/api/categorias/ativas", {
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                });

                const dados = await resposta.json();
                setCategorias(dados);

            } catch (erro) {
                console.error("Erro ao buscar categorias:", erro);
            }
        }

        buscarCategorias();
    }, []);

    // Busca os locais ativos cadastrados pelo ADMIN
    useEffect(() => {
        async function buscarLocais() {
            try {
                const token = sessionStorage.getItem("token");

                const resposta = await fetch("http://localhost:8080/api/locais/ativos", {
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                });

                if (!resposta.ok) {
                    throw new Error("Erro ao buscar locais.");
                }

                const dados = await resposta.json();
                setLocais(dados);

            } catch (erro) {
                console.error("Erro ao buscar locais:", erro);
            }
        }

        buscarLocais();
    }, []);

    function sair() {
        sessionStorage.clear();
        navigate("/login");
    }

    const objetosFiltrados = objetos.filter((objeto) => {
        const correspondePesquisa = objeto.nome.toLowerCase().includes(pesquisa.toLowerCase());

        const correspondeTipo = tipoSelecionado === "" || registros.some((registro) =>
            String(registro.objeto.idObjeto) === String(objeto.idObjeto) &&
            registro.tipoRegistro === tipoSelecionado
        );

        const correspondeCategoria = categoriaSelecionada === "" ||
            String(objeto.categoria?.idCategoria) === String(categoriaSelecionada);

        const correspondeLocal = localSelecionado === "" ||
            registros.some((registro) =>
                String(registro.objeto.idObjeto) === String(objeto.idObjeto) &&
                String(registro.localOcorrencia?.idLocal) === String(localSelecionado)
            );

        return correspondePesquisa && correspondeTipo && correspondeCategoria && correspondeLocal;
    });

    return (
        <main className="pagina-objetos">
            <header className="cabecalho-objetos">
                <div>
                    <h2>Where are my Things</h2>
                    <p>Achados e Perdidos</p>
                </div>

                <div className="usuario-logado">
                    <span>Olá, {nomeUsuario}!</span>

                    {tipoUsuario === "ADMIN" && (
                        <Link to="/categorias">
                            Gerenciar categorias
                        </Link>
                    )}

                    {tipoUsuario === "ADMIN" && (
                        <Link to="/locais">Gerenciar locais</Link>
                    )}

                    <button onClick={sair}>Sair</button>
                </div>
            </header>

            <div className="conteudo-objetos">
                <h1>Objetos perdidos e encontrados</h1>

                <button onClick={() => navigate("/cadastrar-objeto")}>
                    Cadastrar objeto
                </button>

                <p className="descricao-objetos">
                    Confira os objetos registrados na plataforma e encontre
                    aquilo que você está procurando.
                </p>

                <div className="filtros-objetos">
                    <input
                        type="text"
                        placeholder="Pesquisar objeto..."
                        value={pesquisa}
                        onChange={(evento) => setPesquisa(evento.target.value)}
                    />

                    <select
                        value={tipoSelecionado}
                        onChange={(evento) => setTipoSelecionado(evento.target.value)}
                    >
                        <option value="">Todos os tipos</option>
                        <option value="PERDIDO">Perdido</option>
                        <option value="ENCONTRADO">Encontrado</option>
                    </select>

                    <select
                        value={categoriaSelecionada}
                        onChange={(evento) => setCategoriaSelecionada(evento.target.value)}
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
                            <option
                                key={local.idLocal}
                                value={local.idLocal}
                            >
                                {local.nome}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="lista-objetos">
                    {carregando ? (
                        <p>Carregando objetos...</p>
                    ) : objetosFiltrados.length === 0 ? (
                        <p>Nenhum objeto encontrado.</p>
                    ) : (
                        objetosFiltrados.map((objeto) => (
                            <article className="card-objeto" key={objeto.idObjeto}>
                                {registros
                                    .filter((registro) =>
                                        String(registro.objeto.idObjeto) === String(objeto.idObjeto)
                                    )
                                    .map((registro) => (
                                        <p key={registro.idRegistro}>
                                            <strong>Local: </strong>
                                            {registro.localOcorrencia?.nome}
                                        </p>
                                    ))
                                }

                                <h2>{objeto.nome}</h2>

                                <p>
                                    <strong>Categoria: </strong>
                                    {objeto.categoria?.nome}
                                </p>

                                <p><strong>Cor: </strong>{objeto.cor}</p>
                                <p><strong>Marca: </strong>{objeto.marca}</p>
                                <p><strong>Descrição: </strong>{objeto.descricao}</p>
                            </article>
                        ))
                    )}
                </div>
            </div>
        </main>
    );
}

export default Objetos;