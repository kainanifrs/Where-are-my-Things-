
import "./Objetos.css";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

function CadastrarObjeto() {
    const navigate = useNavigate();

    const idUsuario = sessionStorage.getItem("idUsuario");
    const token = sessionStorage.getItem("token");

    const [categorias, setCategorias] = useState([]);
    const [locais, setLocais] = useState([]);

    const [nome, setNome] = useState("");
    const [descricao, setDescricao] = useState("");
    const [marca, setMarca] = useState("");
    const [cor, setCor] = useState("");
    const [categoriaSelecionada, setCategoriaSelecionada] = useState("");
    const [localSelecionado, setLocalSelecionado] = useState("");

    const [fotoSelecionada, setFotoSelecionada] = useState(null);
    const [previewFoto, setPreviewFoto] = useState("");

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

    useEffect(() => {
        return () => {
            if (previewFoto) {
                URL.revokeObjectURL(previewFoto);
            }
        };
    }, [previewFoto]);

    function selecionarFoto(evento) {
        const arquivo = evento.target.files[0];

        if (!arquivo) {
            setFotoSelecionada(null);
            setPreviewFoto("");
            return;
        }

        const tiposPermitidos = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!tiposPermitidos.includes(arquivo.type)) {
            alert("Formato inválido. Selecione uma imagem JPG, PNG ou WebP.");
            evento.target.value = "";
            return;
        }

        if (arquivo.size > 5 * 1024 * 1024) {
            alert("A imagem deve ter no máximo 5 MB.");
            evento.target.value = "";
            return;
        }

        setFotoSelecionada(arquivo);
        setPreviewFoto(URL.createObjectURL(arquivo));
    }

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

            // Depois, cria automaticamente um registro de objeto perdido.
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
                        tipoRegistro: "PERDIDO",
                        localOcorrencia: {
                            idLocal: Number(localSelecionado)
                        },
                        dataOcorrencia
                    })
                }
            );

            if (!respostaRegistro.ok) {
                throw new Error(
                    "O objeto foi cadastrado, mas houve um erro ao criar o registro."
                );
            }

            // Se uma imagem foi selecionada, envia ao backend.
            if (fotoSelecionada) {
                const formularioFoto = new FormData();
                formularioFoto.append("arquivo", fotoSelecionada);

                const respostaFoto = await fetch(
                    `http://localhost:8080/api/objetos/${objetoSalvo.idObjeto}/foto`,
                    {
                        method: "POST",
                        headers: {
                            Authorization: `Bearer ${token}`
                        },
                        body: formularioFoto
                    }
                );

                if (!respostaFoto.ok) {
                    throw new Error(
                        "O objeto e o registro foram cadastrados, mas não foi possível enviar a imagem."
                    );
                }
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

    return (
        <main className="pagina-objetos">
            <Navbar />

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
                        <label>Foto do objeto:</label>
                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={selecionarFoto}
                        />

                        <small>
                            Formatos permitidos: JPG, PNG ou WebP. Tamanho máximo: 5 MB.
                        </small>

                        {previewFoto && (
                            <div className="preview-foto">
                                <p>Pré-visualização:</p>
                                <img
                                    src={previewFoto}
                                    alt="Pré-visualização do objeto"
                                    style={{
                                        maxWidth: "250px",
                                        maxHeight: "250px",
                                        objectFit: "contain",
                                        display: "block",
                                        marginTop: "10px"
                                    }}
                                />
                            </div>
                        )}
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