
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

function Home() {
    const idUsuario = sessionStorage.getItem("idUsuario");
    const nomeUsuario = sessionStorage.getItem("nomeUsuario");

    return (
        <main className="pagina-inicial">
            <Navbar />

            <section className="conteudo-inicial">
                {idUsuario && nomeUsuario &&(
                    <div className="boas-vindas">
                        <h2>Olá {nomeUsuario}! 👋</h2>
                        <p>Bem-Vindo</p>
                    </div>
                )}

                <h2>Perdeu ou encontrou algum objeto?</h2>

                <p>
                    Nossa plataforma ajuda a conectar pessoas que perderam
                    objetos com aquelas que os encontraram.
                </p>

                <p>
                    Consulte os registros disponíveis ou cadastre um objeto
                    perdido ou encontrado para ajudar outras pessoas.
                </p>

                <div className="acoes-inicial">
                    <Link to="/objetos" className="botao-inicial">
                        Ver objetos
                    </Link>

                    {idUsuario ? (
                        <Link to="/cadastrar-objeto" className="botao-inicial">
                            Registrar objeto
                        </Link>
                    ) : (
                        <Link to="/login" className="botao-inicial">
                            Entrar para registrar
                        </Link>
                    )}
                </div>
            </section>
        </main>
    );
}

export default Home;