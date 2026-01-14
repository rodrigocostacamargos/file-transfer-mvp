#!/bin/bash

echo "🚀 Iniciando File Transfer MVP"
echo "=============================="
echo ""
echo "Este script irá iniciar:"
echo "  1. Backend Quarkus (porta 8080)"
echo "  2. Frontend Angular (porta 4200)"
echo ""
echo "Debug do backend habilitado por padrão (porta 5005)."
echo "Aguarde alguns segundos..."
echo ""

# Função para limpar processos ao sair
cleanup() {
    echo ""
    echo "🛑 Parando aplicações..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo "✅ Aplicações paradas"
    exit 0
}

# Configurar trap para Ctrl+C
trap cleanup SIGINT SIGTERM

# Iniciar backend em background
echo "📦 Iniciando Backend..."
cd backend
DEBUG_PORT=${DEBUG_PORT:-5005}
DEBUG_ARGS="-Ddebug=${DEBUG_PORT}"
echo "🔧 Debug habilitado na porta ${DEBUG_PORT}"
QUARKUS_ANALYTICS_DISABLED=true mvn quarkus:dev ${DEBUG_ARGS} > ../backend.log 2>&1 &
BACKEND_PID=$!
cd ..

echo "✅ Backend iniciado (PID: $BACKEND_PID)"
echo "   Logs: backend.log"
echo ""

# Aguardar backend iniciar (cerca de 10 segundos)
echo "⏳ Aguardando backend inicializar..."
sleep 12

# Verificar se backend está rodando
if ! kill -0 $BACKEND_PID 2>/dev/null; then
    echo "❌ Backend falhou ao iniciar. Verifique backend.log"
    exit 1
fi

echo "✅ Backend está rodando"
echo ""

# Iniciar frontend em background
echo "🌐 Iniciando Frontend..."
cd frontend

# Instalar dependências se necessário
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependências (primeira execução)..."
    npm install > ../frontend-install.log 2>&1
fi

npm start > ../frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

echo "✅ Frontend iniciado (PID: $FRONTEND_PID)"
echo "   Logs: frontend.log"
echo ""

# Aguardar frontend iniciar
echo "⏳ Aguardando frontend inicializar..."
sleep 8

echo ""
echo "=========================================="
echo "✅ APLICAÇÃO PRONTA!"
echo "=========================================="
echo ""
echo "🌐 Frontend: http://localhost:4200"
echo "📡 Backend:  http://localhost:8080"
echo ""
echo "📋 Endpoints disponíveis:"
echo "   • Health: http://localhost:8080/api/file-transfer/health"
echo "   • Stats:  http://localhost:8080/api/file-transfer/stats"
echo ""
echo "📊 Logs:"
echo "   • Backend:  tail -f backend.log"
echo "   • Frontend: tail -f frontend.log"
echo ""
echo "🛑 Para parar: Pressione Ctrl+C"
echo ""

# Tentar abrir no navegador
if command -v xdg-open &> /dev/null; then
    echo "🌐 Abrindo navegador..."
    sleep 2
    xdg-open http://localhost:4200 &>/dev/null
elif command -v open &> /dev/null; then
    echo "🌐 Abrindo navegador..."
    sleep 2
    open http://localhost:4200 &>/dev/null
fi

# Manter script rodando
wait $BACKEND_PID $FRONTEND_PID
