import "./Objetos.css";
import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";

function CadastrarObjeto() {
    const navigate = useNavigate();

    const nomeUsuario = sessionStorage.getItem("nomeUsuario");
    const idUsuario = sessionStorage.getItem("idUsuario");
    const token = sessionStorage.getItem("token");

    const [categorias, setCategorias] = useState([]);
    const [locais, setLocais] = useState([]);

    const [nome, setNome] = useState("");
    const [descricao, setDescricao] = useState("");
    const [marca, setMarca] = useState("");
    const [cor, setCor] = useState("");
    const [categoriaSelecionada, setCategoriaSelecionada] = useState("");
    const [tipoRegistro, setTipoRegistro] = useState("PERDIDO");
    const [localSelecionado, setLocalSelecionado] = useState("");
    const [dataOcorrencia, setDataOcorrencia] = useState(() => {
        const agora = new Date();
        const horarioLocal = new Date(
            agora.getTime() - agora.getTimezoneOffset() * 60000
        );
        return horarioLocal.toISOString().slice(0, 16);
    });
    const [salvando, setSalvando] = useState(false);

    useEffect(() => {
        if (!idUsuario || !token) {
            navigate("/login");
            return;
        }

        async function buscarDados() {
            try {
                const respostaCategorias = await fetch(
                    "http://localhost:8080/api/categorias/ativas",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const respostaLocais = await fetch(
                    "http://localhost:8080/api/locais/ativos",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (!respostaCategorias.ok) {
                    throw new Error(
                        `Erro ao carregar categorias: HTTP ${respostaCategorias.status}`
                    );
                }

                if (!respostaLocais.ok) {
                    throw new Error(
                        `Erro ao carregar locais: HTTP ${respostaLocais.status}`
                    );
                }

                const dadosCategorias = await respostaCategorias.json();
                const dadosLocais = await respostaLocais.json();

                setCategorias(dadosCategorias);
                setLocais(dadosLocais);

            } catch (erro) {
                console.error("Erro ao carregar dados:", erro);
                alert(erro.message);
            }
        }

        buscarDados();
    }, []);

    async function cadastrar(evento) {
        evento.preventDefault();

        if (!categoriaSelecionada || !localSelecionado) {
            alert("Selecione uma categoria e um local.");
            return;
        }

        setSalvando(true);

        try {
            // Primeiro, cadastra o objeto.
            const respostaObjeto = await fetch(
                "http://localhost:8080/api/objetos",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        nome,
                        descricao,
                        marca,
                        cor,
                        categoria: {
                            idCategoria: Number(categoriaSelecionada)
                        }
                    })
                }
            );

            if (!respostaObjeto.ok) {
                throw new Error("Não foi possível cadastrar o objeto.");
            }

            const objetoSalvo = await respostaObjeto.json();

            // Depois, cria o registro de perdido ou encontrado.
            const respostaRegistro = await fetch(
                "http://localhost:8080/api/registros",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        objeto: {
                            idObjeto: objetoSalvo.idObjeto
                        },
                        usuario: {
                            idUsuario: Number(idUsuario)
                        },
                        tipoRegistro,
                        localOcorrencia: {
                            idLocal: Number(localSelecionado)
                        },
                        dataOcorrencia,
                        observacao
                    })
                }
            );

            if (!respostaRegistro.ok) {
                throw new Error(
                    "O objeto foi cadastrado, mas houve um erro ao criar o registro."
                );
            }

            alert("Objeto cadastrado com sucesso!");
            navigate("/objetos");

        } catch (erro) {
            console.error("Erro ao cadastrar:", erro);
            alert(erro.message);
        } finally {
            setSalvando(false);
        }
    }

    function sair() {
        sessionStorage.clear();
        navigate("/login");
    }

    return (
        <main className="pagina-objetos">
            <header className="cabecalho-objetos">
                <div>
                    <h2>Where are my Things</h2>
                    <p>Achados e Perdidos</p>
                </div>

                <div className="usuario-logado">
                    <span>Olá, {nomeUsuario}!</span>
                    <Link to="/objetos">Voltar aos objetos</Link>
                    <button onClick={sair}>Sair</button>
                </div>
            </header>

            <div className="conteudo-objetos">
                <h1>Cadastrar objeto</h1>

                <p className="descricao-objetos">
                    Informe os dados do objeto e da ocorrência.
                </p>

                <form onSubmit={cadastrar}>
                    <div>
                        <label>Nome do objeto:</label>
                        <input
                            type="text"
                            value={nome}
                            onChange={(evento) => setNome(evento.target.value)}
                            maxLength="100"
                            required
                        />
                    </div>

                    <div>
                        <label>Descrição:</label>
                        <textarea
                            value={descricao}
                            onChange={(evento) => setDescricao(evento.target.value)}
                        />
                    </div>

                    <div>
                        <label>Marca:</label>
                        <input
                            type="text"
                            value={marca}
                            onChange={(evento) => setMarca(evento.target.value)}
                            maxLength="50"
                        />
                    </div>

                    <div>
                        <label>Cor:</label>
                        <input
                            type="text"
                            value={cor}
                            onChange={(evento) => setCor(evento.target.value)}
                            maxLength="30"
                        />
                    </div>

                    <div>
                        <label>Categoria:</label>
                        <select
                            value={categoriaSelecionada}
                            onChange={(evento) =>
                                setCategoriaSelecionada(evento.target.value)
                            }
                            required
                        >
                            <option value="">Selecione uma categoria</option>
                            {categorias.map((categoria) => (
                                <option
                                    key={categoria.idCategoria}
                                    value={categoria.idCategoria}
                                >
                                    {categoria.nome}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label>Tipo de registro:</label>
                        <select
                            value={tipoRegistro}
                            onChange={(evento) =>
                                setTipoRegistro(evento.target.value)
                            }
                            required
                        >
                            <option value="PERDIDO">Perdido</option>
                            <option value="ENCONTRADO">Encontrado</option>
                        </select>
                    </div>

                    <div>
                        <label>Local da ocorrência:</label>
                        <select
                            value={localSelecionado}
                            onChange={(evento) =>
                                setLocalSelecionado(evento.target.value)
                            }
                            required
                        >
                            <option value="">Selecione um local</option>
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

                    <div>
                        <label>Data e hora da ocorrência:</label>
                        <input
                            type="datetime-local"
                            value={dataOcorrencia}
                            onChange={(evento) =>
                                setDataOcorrencia(evento.target.value)
                            }
                            required
                        />
                    </div>

                    <button type="submit" disabled={salvando}>
                        {salvando ? "Cadastrando..." : "Cadastrar objeto"}
                    </button>
                </form>
            </div>
        </main>
    );
}

export default CadastrarObjeto;