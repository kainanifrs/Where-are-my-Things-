
import "./Objetos.css";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

function Objetos() {
    const navigate = useNavigate();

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

                const resposta = await fetch(
                    "http://localhost:8080/api/objetos",
                    {
                        headers: {
                            "Authorization": `Bearer ${token}`
                        }
                    }
                );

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

                const resposta = await fetch(
                    "http://localhost:8080/api/registros",
                    {
                        headers: {
                            "Authorization": `Bearer ${token}`
                        }
                    }
                );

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

                const resposta = await fetch(
                    "http://localhost:8080/api/categorias/ativas",
                    {
                        headers: {
                            "Authorization": `Bearer ${token}`
                        }
                    }
                );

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

                const resposta = await fetch(
                    "http://localhost:8080/api/locais/ativos",
                    {
                        headers: {
                            "Authorization": `Bearer ${token}`
                        }
                    }
                );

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

        return correspondePesquisa &&
            correspondeTipo &&
            correspondeCategoria &&
            correspondeLocal;
    });

    return (
        <main className="pagina-objetos">
            <Navbar />

            <div className="conteudo-objetos">
                <h1>Objetos perdidos e encontrados</h1>

                <button
                    className="btn-cadastrar-objeto"
                    onClick={() => navigate("/cadastrar-objeto")}
                >
                    + Cadastrar objeto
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
                                        <div key={registro.idRegistro}>
                                            <span className={`etiqueta-tipo ${registro.tipoRegistro === "PERDIDO" ? "perdido" : "encontrado"}`}>
                                                {registro.tipoRegistro}
                                            </span>

                                            <p>
                                                <strong>Local: </strong>
                                                {registro.localOcorrencia?.nome}
                                            </p>
                                        </div>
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
