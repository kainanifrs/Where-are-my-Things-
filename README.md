# 🔎 Where are my Things? (WRMT)

### Sistema Web de Achados e Perdidos

## 📌 Sobre o Projeto

O **Where are my Things?** é uma aplicação web desenvolvida com o objetivo de facilitar o gerenciamento de objetos perdidos e encontrados.

A plataforma permite que usuários cadastrem objetos perdidos, consultem objetos encontrados e registrem relatos sobre itens que possam lhes pertencer.

O sistema busca centralizar as informações de achados e perdidos em um único ambiente, tornando o processo de localização e recuperação de objetos mais organizado, acessível e eficiente.

Este projeto foi desenvolvido como trabalho acadêmico da disciplina **Desenvolvimento Web II – 2026**.

## 🎯 Objetivos

- Facilitar a comunicação entre pessoas que perderam e encontraram objetos.
- Centralizar os registros de objetos perdidos e encontrados.
- Permitir o cadastro e a consulta de objetos.
- Organizar as informações por categorias e locais.
- Facilitar o processo de localização e recuperação dos objetos.

## ⚙️ Funcionalidades

### 👤 Gerenciamento de usuários

- Cadastro de usuários.
- Autenticação no sistema.
- Edição de informações pessoais.
- Alteração de senha.
- Recuperação de senha por e-mail.
- Exclusão de conta.

### 📦 Gerenciamento de objetos

- Cadastro de objetos perdidos.
- Consulta de objetos encontrados.
- Edição e exclusão de registros de objetos.
- Inclusão de fotografias dos objetos.
- Cadastro de informações como nome, descrição, categoria e local.

### 🔍 Pesquisa e consulta de objetos

- Listagem de objetos perdidos.
- Listagem de objetos encontrados.
- Filtro por tipo de objeto.
- Consulta de informações dos objetos cadastrados.

### 📋 Relatos de objetos encontrados

- Registro de relatos sobre objetos encontrados.
- Inclusão de informações sobre o objeto.
- Anexação de imagens aos relatos.

### 🛠️ Administração do sistema

- Gerenciamento de categorias.
- Gerenciamento de locais.
- Limpeza administrativa de objetos perdidos e encontrados.
- Limpeza administrativa de registros associados.

## 🛠️ Tecnologias Utilizadas

### 💻 Frontend

- **React:** desenvolvimento da interface da aplicação.
- **Vite:** ferramenta de desenvolvimento e inicialização do frontend.
- **JavaScript:** implementação da lógica da interface.
- **React Router:** gerenciamento de rotas e navegação.

### ⚙️ Backend

- **Java:** linguagem de programação.
- **Spring Boot:** desenvolvimento da aplicação backend.
- **Spring Security:** gerenciamento da segurança e autorização.
- **JWT:** autenticação por tokens.
- **BCrypt:** criptografia de senhas.
- **Maven Wrapper:** gerenciamento de dependências e execução do projeto sem necessidade de instalar o Maven separadamente.

### 🗄️ Banco de Dados

- **PostgreSQL:** gerenciamento do banco de dados relacional.
- **Spring Data JPA:** persistência e manipulação dos dados.
- **Hibernate:** mapeamento objeto-relacional e gerenciamento das tabelas.

## 👥 Perfis de Acesso

- **USUARIO:** pode utilizar as funcionalidades destinadas aos usuários.
- **ADMIN:** possui acesso às funcionalidades administrativas do sistema.

## 🚀 Como Executar o Projeto

### 📋 Pré-requisitos

Antes de executar a aplicação, é necessário possuir:

- Java 25 ou superior instalado.
- Node.js e npm instalados.
- PostgreSQL instalado e em execução.
- Git instalado.

**Não é necessário instalar o Maven separadamente.** O projeto já possui o Maven Wrapper, responsável por baixar e utilizar automaticamente a versão do Maven configurada no projeto.

Na primeira execução, é necessário ter acesso à internet para que o Wrapper baixe a distribuição do Maven.

### 1. 📥 Clonar o repositório

Abra o terminal na pasta em que deseja armazenar o projeto e execute:

```bash
git clone https://github.com/kainanifrs/Where-are-my-Things-.git
cd Where-are-my-Things-
```

**Atenção:** o comando `git clone` cria uma nova pasta chamada `Where-are-my-Things-` dentro do diretório em que o terminal estiver aberto. Evite clonar o projeto dentro de outra cópia já existente.

### 2. ⚙️ Configurar o backend

Na pasta raiz do projeto, crie o arquivo de configuração local a partir do exemplo disponibilizado.

**Windows (PowerShell):**

```powershell
Copy-Item "src/main/resources/application.properties.example" "src/main/resources/application.properties"
```

**Linux/macOS:**

```bash
cp src/main/resources/application.properties.example src/main/resources/application.properties
```

Esse procedimento cria o arquivo `application.properties`, mantendo o arquivo de exemplo intacto.

Configure as variáveis de ambiente necessárias:

| Variável | Finalidade |
|---|---|
| `DB_USERNAME` | Usuário do PostgreSQL. O padrão é `postgres`. |
| `DB_PASSWORD` | Senha do usuário do PostgreSQL. |
| `MAIL_USERNAME` | Endereço Gmail utilizado para enviar e-mails. |
| `MAIL_PASSWORD` | Senha de aplicativo do Gmail. |
| `ADMIN_EMAIL` | E-mail da conta administrativa inicial. |
| `ADMIN_SENHA` | Senha da conta administrativa inicial. |
| `ADMIN_NOME` | Nome da conta administrativa. Opcional; padrão: Administrador. |

### 📝 Tutorial: como configurar as variáveis de ambiente permanentemente

As variáveis de ambiente podem ser configuradas permanentemente no Windows. Dessa forma, não será necessário informar novamente os dados sempre que executar o projeto.

**1. Abra o Windows PowerShell**

Pesquise por PowerShell no menu Iniciar e abra o terminal.

**2. Configure os dados do PostgreSQL**

Execute os comandos abaixo, substituindo os valores pelas suas credenciais:

```powershell
setx DB_USERNAME "postgres"
setx DB_PASSWORD "SUA_SENHA_DO_POSTGRES"
```

- `DB_USERNAME`: usuário utilizado para acessar o PostgreSQL.
- `DB_PASSWORD`: senha desse usuário.

**3. Configure o envio de e-mails pelo Gmail**

Para que o sistema consiga enviar e-mails, por exemplo, durante a recuperação de senha, é necessário possuir uma conta Gmail e gerar uma **senha de aplicativo**.

A senha de aplicativo é diferente da senha normal da sua conta Google. Ela permite que o sistema utilize o Gmail para enviar mensagens sem precisar armazenar a senha principal da sua conta.

**3.1. Ative a verificação em duas etapas**

Antes de gerar uma senha de aplicativo, é necessário ativar a verificação em duas etapas:

1. Acesse a [Conta Google](https://myaccount.google.com/).
2. Entre na seção **Segurança** ou **Segurança e login**.
3. Localize a opção **Verificação em duas etapas**.
4. Clique na opção e siga as instruções apresentadas pelo Google.
5. Conclua a configuração utilizando um dos métodos de confirmação disponíveis, como uma notificação no celular ou um código de verificação.

Se a verificação em duas etapas já estiver ativada na sua conta, não será necessário repetir esse procedimento.

**3.2. Gere uma senha de aplicativo**

Depois de ativar a verificação em duas etapas:

1. Acesse o endereço: [https://myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords).
2. Caso seja solicitado, faça login novamente na sua Conta Google.
3. Na tela de senhas de aplicativo, informe um nome para identificar a utilização da senha. Por exemplo: `Where are my Things`.
4. Clique em **Criar**.
5. O Google exibirá uma senha de aplicativo com 16 caracteres.
6. Copie essa senha e guarde-a em um local seguro.

**Atenção:** essa é a senha que deverá ser utilizada no projeto. Não utilize a senha normal da sua conta Gmail. Se a senha aparecer agrupada com espaços, remova os espaços ao utilizá-la no comando abaixo.

**3.3. Configure as variáveis de ambiente do e-mail**

No PowerShell, execute os comandos abaixo, substituindo os valores:

```powershell
setx MAIL_USERNAME "seuemail@gmail.com"
setx MAIL_PASSWORD "SUA_SENHA_DE_APLICATIVO"
```

- `MAIL_USERNAME`: endereço completo da conta Gmail utilizada para enviar os e-mails.
- `MAIL_PASSWORD`: senha de aplicativo de 16 caracteres gerada anteriormente.

**3.4. Caso a opção Senhas de app não apareça**

Se a opção não estiver disponível, confira se a verificação em duas etapas está ativada.

Mesmo com essa configuração ativa, o Google pode não disponibilizar senhas de aplicativo em algumas situações, como:

- Contas de trabalho ou escola.
- Contas com a Proteção Avançada ativada.
- Contas configuradas somente com chaves de segurança para a verificação em duas etapas.

Nesses casos, pode ser necessário utilizar outra conta Google compatível com esse recurso.

**4. Configure a conta ADMIN inicial**

Defina os dados da conta administrativa que será criada automaticamente:

```powershell
setx ADMIN_NOME "Administrador"
setx ADMIN_EMAIL "admin@email.com"
setx ADMIN_SENHA "SUA_SENHA_ADMIN"
```

Você pode escolher outro nome, e-mail e senha para a conta administrativa.

**5. Finalize a configuração**

Após executar todos os comandos:

- Feche o PowerShell.
- Feche e abra novamente o IntelliJ IDEA, caso utilize a IDE para executar o projeto.
- Abra um novo terminal para iniciar o backend.

As variáveis estarão salvas permanentemente nas variáveis de ambiente do usuário do Windows e serão utilizadas automaticamente nas próximas execuções.

**6. Consulte as variáveis pela interface do Windows (opcional)**

Também é possível visualizar e editar as variáveis diretamente pelas configurações do Windows:

1. Pesquise por **Editar as variáveis de ambiente do sistema** no menu Iniciar.
2. Abra a opção encontrada.
3. Clique em **Variáveis de Ambiente...**.
4. Na seção **Variáveis de usuário**, localize as variáveis configuradas.
5. Selecione uma variável e clique em **Editar...** para alterar seu valor.

Também é possível criar novas variáveis utilizando o botão **Novo...**.

**⚠️ Importante:**

- O comando `setx` salva as variáveis permanentemente para o usuário atual do Windows.
- As variáveis não ficam disponíveis retroativamente nos terminais que já estavam abertos. É necessário abrir um novo terminal.
- As variáveis ficam armazenadas no ambiente do usuário do Windows, mas seus valores não são criptografados automaticamente.
- Não compartilhe suas senhas ou envie essas informações para o GitHub.
- Se alterar a senha normal da Conta Google, as senhas de aplicativo existentes podem ser revogadas. Nesse caso, gere uma nova senha de aplicativo e atualize a variável `MAIL_PASSWORD`.

### 🗄️ Sobre o banco de dados

A aplicação verifica automaticamente se o banco `where_are_my_things` existe. Caso não exista, tenta criá-lo.

O usuário configurado no PostgreSQL precisa ter permissão para criar bancos de dados.

O Hibernate cria e atualiza as tabelas automaticamente.

### 🔐 Sobre o JWT

Não é necessário configurar um segredo JWT. Caso nenhum segredo seja informado, a aplicação gera uma chave aleatória ao iniciar.

Nesse caso, os usuários precisarão fazer login novamente após cada reinicialização do backend.

### 3. ▶️ Executar o backend

O backend e o frontend devem ser executados em **dois terminais diferentes**. Mantenha o terminal do backend aberto enquanto estiver utilizando o sistema.

Abra um terminal na pasta raiz do projeto e execute o comando correspondente ao seu sistema operacional.

**Windows (PowerShell):**

```powershell
.\mvnw.cmd spring-boot:run
```

**Linux/macOS:**

```bash
./mvnw spring-boot:run
```

Na primeira execução, o Maven Wrapper fará o download da versão do Maven configurada no projeto. É necessário ter conexão com a internet.

Aguarde a inicialização. Quando o backend estiver funcionando, ele ficará disponível em:

```text
http://localhost:8080
```

**Não feche esse terminal.** Deixe o backend em execução e abra outro terminal para iniciar o frontend.

### 4. 🌐 Executar o frontend

Abra um **segundo terminal**, separado do terminal do backend, e entre na pasta `frontend`:

```bash
cd frontend
```

#### Windows (PowerShell)

**1. Instale as dependências:**

```powershell
npm.cmd install
```

**2. Inicie o frontend:**

```powershell
npm.cmd run dev
```

**Atenção: problema com a execução do npm no PowerShell**

Em alguns computadores, o PowerShell pode apresentar uma mensagem informando que a execução de scripts está desabilitada, impedindo o uso dos comandos `npm install` e `npm run dev`.

Isso acontece porque o PowerShell tenta executar o arquivo `npm.ps1`, que pode estar bloqueado pela política de execução do Windows.

**Não é necessário alterar as configurações de segurança do Windows.** Utilize os comandos `npm.cmd` apresentados acima, que executam o npm sem depender do arquivo `npm.ps1`.

#### Linux/macOS

**1. Instale as dependências:**

```bash
npm install
```

**2. Inicie o frontend:**

```bash
npm run dev
```

Na primeira execução, a instalação das dependências pode levar alguns minutos.

Após iniciar o frontend, o Vite apresentará o endereço de acesso. Normalmente, a aplicação ficará disponível em:

```text
http://localhost:5173
```

Abra esse endereço no navegador para acessar o sistema.

**Importante:** mantenha os dois terminais abertos enquanto estiver utilizando a aplicação:

- Um terminal executando o backend.
- Outro terminal executando o frontend.

Para encerrar cada processo, utilize `Ctrl + C` no respectivo terminal.

## 🖼️ Armazenamento de Imagens

As imagens enviadas pelos usuários são armazenadas localmente na pasta:

```text
uploads/objetos
```

Essa pasta não é versionada no Git.

## 👥 Integrantes

- Gilmar Brum Carabajal
- Kainã Machado Griebeler Márquez

## 📚 Disciplina

**Desenvolvimento Web II – 2026**

Trabalho Final da Disciplina.

## 📅 Entrega

07/12/2026

---

*Where are my Things? — Porque todo objeto perdido merece uma segunda chance de ser encontrado.* 🔎