# 📁 File Transfer MVP

Sistema de transferência e compressão de arquivos com backend Quarkus e frontend Angular.

## 📋 Pré-requisitos

- **Java 11+** (para backend Quarkus)
- **Maven 3.8+** (para build do backend)
- **Node.js 18+** e **npm** (para frontend Angular)

## 🏗️ Estrutura do Projeto

```
teste-arquivo/
├── backend/                    # Aplicação Quarkus
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/mvp/backend/
│   │   │   │       ├── controller/     # REST Controllers
│   │   │   │       ├── model/          # DTOs
│   │   │   │       └── service/        # Lógica de negócio
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   └── test/
│   └── pom.xml
│
├── frontend/                   # Aplicação Angular
│   ├── src/
│   │   ├── app/
│   │   │   ├── file-transfer/
│   │   │   ├── app.component.ts
│   │   │   └── app.module.ts
│   │   ├── index.html
│   │   └── main.ts
│   └── package.json
│
├── README.md                   # Este arquivo
├── run-backend.sh              # Script para iniciar backend
├── run-frontend.sh             # Script para iniciar frontend
└── run-all.sh                  # Script para iniciar tudo
```

## 🚀 Como Executar

### Opção 1: Executar Tudo de Uma Vez (Recomendado)

```bash
./run-all.sh
```

Este script irá:
1. Iniciar o backend na porta 8080
2. Iniciar o frontend na porta 4200
3. Abrir automaticamente o navegador

### Opção 2: Executar Separadamente

#### Backend (Terminal 1)

```bash
cd backend
mvn quarkus:dev
```

O backend estará disponível em: `http://localhost:8080`

#### Frontend (Terminal 2)

```bash
cd frontend
npm install    # Apenas na primeira vez
npm start
```

O frontend estará disponível em: `http://localhost:4200`

## 🐛 Debug do Backend (VS Code)

- O backend já inicia com debug ativo por padrão na porta `5005` ao usar `./run-all.sh` ou `./run-backend.sh` (altere com `DEBUG_PORT=6000 ./run-all.sh` se quiser outra porta).
- No VS Code há um `launch.json` pronto em `.vscode/launch.json`.
- Passos:
  1. Suba o backend: `./run-backend.sh` (ou `./run-all.sh`).
  2. No VS Code, vá em Run and Debug → escolha **Attach Quarkus (5005)** → Start Debugging.
  3. Coloque breakpoints no código do backend.
  4. Se mudar a porta, ajuste a variável `DEBUG_PORT` no comando e edite o `port` no `launch.json`.

## 🧪 Como Testar

### 1. Testes Automatizados do Backend

```bash
cd backend
mvn test
```

Isso executará:
- ✅ Teste de health check
- ✅ Teste de envio com compressão
- ✅ Teste de envio sem compressão
- ✅ Teste de validação de Base64

### 2. Teste Manual via Interface Web

1. Acesse `http://localhost:4200`
2. Clique em **"Selecionar Arquivo"**
3. Escolha um arquivo do seu computador
4. (Opcional) Marque/desmarque a opção **"Comprimir arquivo"**
5. Clique em **"Enviar Arquivo"**
6. Veja os resultados:
   - ✅ ID do arquivo
   - 📊 Tamanho original vs comprimido
   - 📈 Taxa de compressão
   - 🔒 Checksums (SHA-256)
   - ⏱️ Tempo de processamento
   - 🗜️ Algoritmo usado (GZIP ou NONE)

### 3. Teste Manual via cURL

#### Health Check
```bash
curl http://localhost:8080/api/file-transfer/health
```

#### Enviar arquivo pequeno
```bash
curl -X POST http://localhost:8080/api/file-transfer/send \
  -H "Content-Type: application/json" \
  -d '{
    "fileName": "teste.txt",
    "fileType": "text/plain",
    "base64Data": "VGVzdGUgZGUgdHJhbnNmZXLDqm5jaWEgZGUgYXJxdWl2b3M=",
    "compress": true
  }'
```

#### Obter estatísticas
```bash
curl http://localhost:8080/api/file-transfer/stats
```

#### Verificar arquivo
```bash
curl -X POST "http://localhost:8080/api/file-transfer/verify?checksum=ABC123&size=1024"
```

## 📡 API Endpoints

### Backend (porta 8080)

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `POST` | `/api/file-transfer/send` | Envia arquivo com opção de compressão |
| `POST` | `/api/file-transfer/verify` | Verifica integridade do arquivo |
| `GET` | `/api/file-transfer/health` | Health check do serviço |
| `GET` | `/api/file-transfer/stats` | Estatísticas do sistema |

### Request Body - /send

```json
{
  "fileName": "exemplo.txt",
  "fileType": "text/plain",
  "base64Data": "SGVsbG8gV29ybGQh",
  "compress": true,
  "calculateChecksum": true
}
```

### Response Body - /send

```json
{
  "success": true,
  "message": "Arquivo recebido e processado com sucesso",
  "fileId": "uuid-aqui",
  "originalSize": 1024,
  "compressedSize": 512,
  "compressionRatio": 0.5,
  "checksumOriginal": "base64-sha256-original",
  "checksumCompressed": "base64-sha256-compressed",
  "processingTimeMs": 45,
  "algorithmUsed": "GZIP"
}
```

## 🔧 Configurações

### Backend - application.properties

```properties
# Porta do servidor
quarkus.http.port=8080

# CORS (permite Angular)
quarkus.http.cors=true
quarkus.http.cors.origins=http://localhost:4200

# Limite de upload (50MB)
quarkus.http.limits.max-body-size=52428800
```

### Frontend - Apontando para o Backend

Em `file-transfer.service.ts`:
```typescript
private baseUrl = 'http://localhost:8080/api/file-transfer';
```

## 🧠 Funcionalidades

### Compressão Inteligente

O sistema decide automaticamente se vale a pena comprimir:

- ✅ **Comprime**: Arquivos de texto, JSON, XML, HTML, CSS, JS
- ❌ **Não comprime**: JPG, PNG, PDF, ZIP, MP4 (já comprimidos)
- 🔍 **Verifica eficiência**: Se compressão < 10%, mantém original

### Algoritmos

- **GZIP**: Compressão padrão (boa para texto)
- **NONE**: Sem compressão (arquivos já comprimidos)

### Checksums

- **SHA-256**: Para verificar integridade
- Calculado para original e comprimido
- Headers HTTP incluem checksums

## 📊 Logs

### Backend
```
INFO  [com.mvp.backend.controller] Recebendo arquivo: teste.txt (tipo: text/plain, compress: true)
INFO  [com.mvp.backend.controller] Arquivo decodificado: 1024 bytes
INFO  [com.mvp.backend.service] Processamento concluído: 1024 -> 512 bytes (GZIP)
INFO  [com.mvp.backend.controller] Arquivo processado - ID: uuid, Ratio: 0.50
```

### Frontend (Console do Navegador)
```
Arquivo selecionado: teste.txt 1024 bytes
Iniciando upload...
✅ Upload bem-sucedido!
  Original: 1024 bytes
  Comprimido: 512 bytes
  Ratio: 0.5
  Checksum: abc123...
  Tempo: 45ms
```

## 🐛 Troubleshooting

### Backend não inicia

```bash
# Verificar se Java está instalado
java -version

# Verificar se Maven está instalado
mvn -version

# Limpar e recompilar
cd backend
mvn clean install
```

### Frontend não inicia

```bash
# Instalar dependências
cd frontend
npm install

# Limpar cache
rm -rf node_modules package-lock.json
npm install
```

### Erro de CORS

Verifique se o backend está configurado com:
```properties
quarkus.http.cors.origins=http://localhost:4200
```

### Porta já em uso

**Backend (8080):**
```bash
# Linux/Mac
lsof -ti:8080 | xargs kill -9

# Ou mudar porta em application.properties
quarkus.http.port=8081
```

**Frontend (4200):**
```bash
# Usar outra porta
ng serve --port 4201
```

## 📈 Próximos Passos (Melhorias Futuras)

- [ ] Persistência em banco de dados
- [ ] Autenticação e autorização
- [ ] Upload de múltiplos arquivos
- [ ] Barra de progresso
- [ ] Download de arquivos
- [ ] Histórico de uploads
- [ ] Dashboard de estatísticas
- [ ] Containerização (Docker)

## 👨‍💻 Autor

MVP desenvolvido para demonstrar integração Quarkus + Angular com compressão de arquivos.

## 📄 Licença

Este é um projeto MVP para fins de demonstração e aprendizado.
