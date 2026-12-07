
import { Link, useNavigate } from "react-router-dom";

function Navbar() {
    const navigate = useNavigate();

    const idUsuario = sessionStorage.getItem("idUsuario");
    const tipoUsuario = sessionStorage.getItem("tipoUsuario");

    function sair() {
        sessionStorage.clear();
        navigate("/login");
    }

    return (
        <header className="cabecalho-principal">
            <div className="identidade-site">
                <h1>Where Are My Things?</h1>
                <p>Encontre o que você perdeu. Ajude alguém a encontrar o que procura.</p>
            </div>

            <nav className="menu-principal">
                <Link to="/">Início</Link>
                <Link to="/objetos">Ver objetos</Link>

                {idUsuario && (
                    <Link to="/cadastrar-objeto">Registrar objeto</Link>
                )}

                {tipoUsuario === "ADMIN" && (
                    <>
                        <Link to="/categorias">Gerenciar categorias</Link>
                        <Link to="/locais">Gerenciar locais</Link>
                    </>
                )}

                {!idUsuario ? (
                    <Link to="/login">Entrar / Cadastrar</Link>
                ) : (
                    <div className="usuario-menu">
                        <button onClick={sair}>Sair</button>
                    </div>
                )}
            </nav>
        </header>
    );
}

export default Navbar;
