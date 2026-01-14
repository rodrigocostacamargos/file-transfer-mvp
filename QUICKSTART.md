# 🚀 Início Rápido - File Transfer MVP

## ⚡ Opção 1: Executar Tudo de Uma Vez (Mais Fácil)

```bash
./run-all.sh
```

Aguarde 20 segundos e acesse: **http://localhost:4200**

---

## 🔧 Opção 2: Executar Separadamente

### Terminal 1 - Backend
```bash
./run-backend.sh
```

### Terminal 2 - Frontend
```bash
./run-frontend.sh
```

Acesse: **http://localhost:4200**

---

## 🧪 Testar Rapidamente

### 1. Via Navegador
1. Acesse http://localhost:4200
2. Clique em "Selecionar Arquivo"
3. Escolha qualquer arquivo
4. Clique em "Enviar Arquivo"
5. Veja os resultados!

### 2. Via cURL (Health Check)
```bash
curl http://localhost:8080/api/file-transfer/health
```

### 3. Executar Testes Automatizados
```bash
cd backend
mvn test
```

---

## ✅ Checklist de Verificação

- [ ] Java 11+ instalado (`java -version`)
- [ ] Maven instalado (`mvn -version`)
- [ ] Node.js instalado (`node -version`)
- [ ] npm instalado (`npm -version`)
- [ ] Portas 8080 e 4200 livres
- [ ] Backend rodando em http://localhost:8080
- [ ] Frontend rodando em http://localhost:4200

---

## 🆘 Problemas?

### "mvn: command not found"
```bash
# Ubuntu/Debian
sudo apt install maven

# Mac
brew install maven
```

### "npm: command not found"
```bash
# Ubuntu/Debian
sudo apt install nodejs npm

# Mac
brew install node
```

### "Porta já em uso"
```bash
# Matar processo na porta 8080
lsof -ti:8080 | xargs kill -9

# Matar processo na porta 4200
lsof -ti:4200 | xargs kill -9
```

---

## 📖 Documentação Completa

Veja [README.md](README.md) para documentação completa.
