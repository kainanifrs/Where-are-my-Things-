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
- **Maven:** gerenciamento de dependências e execução do projeto.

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

- Git instalado.
- Java JDK 25 ou superior.
- Node.js e npm instalados.
- PostgreSQL instalado e em execução.

**Observação:** não é necessário instalar o Maven separadamente. O projeto possui Maven Wrapper, que realiza o gerenciamento da versão do Maven utilizada.

### 1. 📥 Instalar os programas necessários

#### 🔹 Git

O Git é utilizado para baixar o projeto do GitHub.

1. Acesse o site oficial: https://git-scm.com/downloads
2. Selecione a versão correspondente ao seu sistema operacional.
3. No Windows, execute o instalador e siga as etapas apresentadas.
4. Para verificar a instalação, abra um terminal e execute:

```bash
git --version
```

#### 🔹 PostgreSQL

O PostgreSQL é o banco de dados utilizado pela aplicação.

1. Acesse: https://www.postgresql.org/download/
2. Selecione seu sistema operacional.
3. No Windows, baixe o instalador disponibilizado pelo PostgreSQL.
4. Durante a instalação:
   - Defina uma senha para o usuário `postgres`.
   - Mantenha a porta padrão `5432`, caso não exista outro PostgreSQL utilizando essa porta.
   - Certifique-se de instalar os componentes necessários, incluindo o servidor PostgreSQL.
5. Finalize a instalação e mantenha o serviço do PostgreSQL em execução.

Guarde a senha definida durante a instalação, pois ela será utilizada na configuração do projeto.

#### 🔹 Java JDK 25 ou superior

O Java é necessário para compilar e executar o backend Spring Boot.

1. Acesse o site oficial da Oracle: https://www.oracle.com/br/java/technologies/downloads/
2. Localize a seção correspondente ao Java SE Development Kit (JDK).
3. Selecione a versão 25 ou superior.
4. Escolha o instalador correspondente ao seu sistema operacional.
5. No Windows 64 bits, você pode utilizar o instalador `.msi` ou `.exe`.
6. Execute o instalador e siga as instruções apresentadas.

**Importante:** no Windows, não será necessário cadastrar o Java permanentemente nas variáveis de ambiente. O arquivo `executar-backend.bat` localiza automaticamente uma instalação compatível do JDK e configura o caminho do Java somente durante a inicialização do backend.

#### 🔹 Node.js

O Node.js é necessário para executar o frontend React com Vite. Ele também instala o npm, utilizado para gerenciar as dependências do projeto.

1. Acesse: https://nodejs.org/
2. Baixe a versão **LTS**.
3. Execute o instalador e siga as instruções.
4. Para verificar a instalação, abra um terminal e execute:

```bash
node --version
npm --version
```

#### 🐧 Linux e macOS

Nos sistemas Linux e macOS, acesse os sites oficiais dos programas e selecione a versão correspondente ao seu sistema operacional:

- Git: https://git-scm.com/downloads
- PostgreSQL: https://www.postgresql.org/download/
- Java: https://www.oracle.com/java/technologies/downloads/
- Node.js: https://nodejs.org/

Após a instalação, verifique as versões disponíveis utilizando os comandos `git --version`, `java -version`, `node --version` e `npm --version`.

### 2. 📥 Clonar o repositório

Abra um terminal e execute:

```bash
git clone https://github.com/kainanifrs/Where-are-my-Things-.git
cd Where-are-my-Things-
```

### 3. ⚙️ Configurar o backend

O backend utiliza um arquivo chamado `application.properties` para armazenar as configurações do banco de dados, envio de e-mails e conta administrativa inicial.

O repositório disponibiliza um arquivo de exemplo chamado:

```text
src/main/resources/application.properties.example
```

Primeiro, renomeie esse arquivo para `application.properties`.

**Windows (Interface gráfica):**

Antes de renomear o arquivo, é importante habilitar a exibição das extensões dos nomes de arquivos no Explorador de Arquivos do Windows. Isso permite visualizar a extensão completa e evita que o arquivo continue com `.example` ou seja renomeado incorretamente para `application.properties.txt`.

1. Abra o Explorador de Arquivos do Windows.
2. Clique em **Exibir**.
3. Selecione **Mostrar**.
4. Marque a opção **Extensões de nomes de arquivos**.
5. Acesse a pasta do projeto e entre em `src` → `main` → `resources`.
6. Localize o arquivo `application.properties.example`.
7. Clique com o botão direito sobre ele e selecione **Renomear**.
8. Altere o nome completo para `application.properties`.
9. Pressione Enter.
10. Caso o Windows solicite confirmação sobre a alteração da extensão do arquivo, confirme.

**Atenção:** confira se o nome final está exatamente como `application.properties`, sem `.example` ou `.txt` no final.

**Windows (PowerShell):**

```powershell
Rename-Item "src/main/resources/application.properties.example" "application.properties"
```

**Linux e macOS:**

```bash
mv src/main/resources/application.properties.example src/main/resources/application.properties
```

Depois, abra o arquivo `src/main/resources/application.properties` em um editor de texto e substitua os valores de exemplo pelas suas próprias configurações.

#### 🗄️ Configurar o PostgreSQL

Localize estas propriedades:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/where_are_my_things
spring.datasource.username=postgres
spring.datasource.password=SUA_SENHA_DO_POSTGRES
```

- `spring.datasource.username`: usuário do PostgreSQL. Normalmente, é `postgres`.
- `spring.datasource.password`: senha definida durante a instalação do PostgreSQL.

Se você utilizou outro usuário, senha ou porta, ajuste os valores conforme sua instalação.

#### 📧 Configurar o envio de e-mails pelo Gmail

Para que o sistema consiga enviar e-mails, por exemplo, durante a recuperação de senha, é necessário possuir uma conta Gmail e gerar uma **senha de aplicativo**.

A senha de aplicativo é diferente da senha normal da sua conta Google. Ela permite que o sistema utilize o Gmail para enviar mensagens sem precisar armazenar a senha principal da sua conta.

**3.1. Ative a verificação em duas etapas**

1. Acesse a [Conta Google](https://myaccount.google.com/).
2. Entre na seção **Segurança** ou **Segurança e login**.
3. Localize a opção **Verificação em duas etapas**.
4. Siga as instruções apresentadas pelo Google.
5. Conclua a configuração.

Se a verificação em duas etapas já estiver ativada, não será necessário repetir esse procedimento.

**3.2. Gere uma senha de aplicativo**

1. Acesse: https://myaccount.google.com/apppasswords
2. Caso seja solicitado, faça login novamente na sua Conta Google.
3. Informe um nome para identificar a utilização da senha, por exemplo: `Where are my Things`.
4. Clique em **Criar**.
5. O Google exibirá uma senha de aplicativo com 16 caracteres.
6. Copie essa senha e guarde-a em um local seguro.

**Atenção:** utilize essa senha no projeto, não a senha normal da sua conta Gmail. Se a senha aparecer agrupada com espaços, remova os espaços ao utilizá-la.

**3.3. Configure as propriedades do e-mail**

No arquivo `application.properties`, localize:

```properties
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=SEU_EMAIL_GMAIL
spring.mail.password=SUA_SENHA_DE_APLICATIVO_GMAIL
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
```

Substitua:

- `spring.mail.username`: endereço completo da conta Gmail utilizada para enviar os e-mails.
- `spring.mail.password`: senha de aplicativo gerada anteriormente.

**3.4. Caso a opção Senhas de app não apareça**

O Google pode não disponibilizar senhas de aplicativo em algumas situações, como contas de trabalho ou escola, contas com a Proteção Avançada ativada ou contas configuradas somente com chaves de segurança para a verificação em duas etapas.

Nesses casos, pode ser necessário utilizar outra conta Google compatível com esse recurso.

#### 👤 Configurar a conta ADMIN inicial

Localize as propriedades:

```properties
app.admin.nome=Administrador
app.admin.email=SEU_EMAIL_ADMIN
app.admin.senha=SUA_SENHA_ADMIN
```

Defina o nome, o e-mail e a senha que serão utilizados na conta administrativa inicial.

A aplicação cria automaticamente essa conta quando ela ainda não existe no banco de dados.

#### 🔐 Sobre o JWT

Não é necessário configurar um segredo JWT. Caso nenhum segredo seja informado, a aplicação gera uma chave aleatória ao iniciar.

Nesse caso, os usuários precisarão fazer login novamente após cada reinicialização do backend.

#### ⚠️ Importante sobre o arquivo de configuração

- O arquivo `application.properties` contém senhas e informações privadas.
- Esse arquivo está incluído no `.gitignore` e não deve ser enviado ao GitHub.
- Não compartilhe suas senhas ou credenciais.
- O arquivo `application.properties.example` serve apenas como modelo para configurar uma instalação local.

### 4. ☕ Execução automática do backend (Windows)

Para facilitar a execução do backend, o projeto possui um arquivo chamado `executar-backend.bat`.

Esse arquivo localiza automaticamente uma instalação compatível do Java e configura o ambiente temporariamente, sem precisar modificar permanentemente as variáveis de ambiente do Windows.

**Como funciona:**

1. Procura uma instalação do JDK na pasta `C:\Program Files\Java`.
2. Identifica a versão instalada e seleciona a versão compatível mais recente, desde que seja o JDK 25 ou superior.
3. Configura temporariamente as variáveis `JAVA_HOME` e `PATH`.
4. Verifica a versão do Java.
5. Executa o Maven Wrapper.
6. Inicia o backend Spring Boot.

**Importante:**

- O JDK deve estar instalado em `C:\Program Files\Java`.
- A pasta da instalação deve possuir o padrão de nome `jdk-...`.
- Não é necessário editar o arquivo `executar-backend.bat` para informar manualmente o caminho do Java.
- Não é necessário alterar permanentemente as variáveis de ambiente do Windows.

### 5. 🗄️ Sobre o banco de dados

A aplicação verifica automaticamente se o banco `where_are_my_things` existe. Caso não exista, tenta criá-lo.

O usuário configurado no PostgreSQL precisa ter permissão para criar bancos de dados.

O Hibernate cria e atualiza as tabelas automaticamente.

### 6. ▶️ Executar o backend

**Windows:**

Na pasta principal do projeto, execute o arquivo:

```text
executar-backend.bat
```

Na primeira execução, o Maven Wrapper poderá baixar os arquivos necessários do Maven. Por isso, é necessário ter conexão com a internet.

O backend ficará disponível em:

```text
http://localhost:8080
```

**Linux e macOS:**

Na pasta principal do projeto, execute:

```bash
./mvnw spring-boot:run
```

### 7. 🌐 Executar o frontend

**Windows:**

Na pasta principal do projeto, execute o arquivo:

```text
executar-frontend.bat
```

Esse arquivo automatiza a inicialização do frontend:

1. Verifica se o Node.js está instalado.
2. Verifica se o npm está disponível.
3. Acessa automaticamente a pasta `frontend`.
4. Instala ou verifica as dependências do projeto utilizando `npm install`.
5. Inicia o servidor de desenvolvimento do Vite.
6. Abre automaticamente o navegador na página inicial do sistema.

O frontend ficará disponível em:

```text
http://localhost:5173
```

**Linux e macOS:**

Abra outro terminal e entre na pasta `frontend`:

```bash
cd frontend
```

Instale as dependências:

```bash
npm install
```

Inicie o frontend:

```bash
npm run dev
```

**Windows PowerShell:** caso execute os comandos manualmente e o PowerShell bloqueie a execução do comando `npm`, utilize:

```powershell
npm.cmd install
npm.cmd run dev
```

**Importante:** mantenha as janelas do backend e do frontend abertas enquanto estiver utilizando o sistema. O fechamento de qualquer uma delas encerra o respectivo serviço.

## 🖼️ Armazenamento de Imagens

As imagens enviadas pelos usuários são armazenadas localmente na pasta:

```text
uploads/objetos
```

Essa pasta não é versionada no Git.

## 🛠️ Configuração inicial de uso

Após iniciar o sistema pela primeira vez, o administrador deve realizar algumas configurações antes de liberar o cadastro de objetos para os usuários.

Acesse o sistema utilizando a conta `ADMIN` e siga estas etapas:

1. **Cadastre as categorias:** acesse o gerenciamento de categorias e adicione as categorias que serão utilizadas para classificar os objetos.
2. **Cadastre os locais:** acesse o gerenciamento de locais e adicione os locais disponíveis para os registros.

**Importante:** essas configurações devem ser realizadas antes de os usuários começarem a cadastrar objetos, pois as categorias e os locais alimentam os campos de seleção do formulário de cadastro.

## 👥 Integrantes

- Gilmar Brum Carabajal
- Kainã Machado Griebeler Márquez

## 📚 Disciplina

**Desenvolvimento Web II – 2026**

Trabalho Final da Disciplina.

## 📅 Entrega

07/12/2026

## 📅 Entregue

10/12/2026

---

*Where are my Things? — Porque todo objeto perdido merece uma segunda chance de ser encontrado.* 🔎
