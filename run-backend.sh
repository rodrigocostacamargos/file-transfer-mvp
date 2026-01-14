#!/bin/bash

echo "🚀 Iniciando Backend Quarkus..."
echo "================================"
echo ""

cd backend

# Configuração opcional de debug (JDWP)
DEBUG_PORT=${DEBUG_PORT:-5005}
DEBUG_ARGS="-Ddebug=${DEBUG_PORT}"
echo "🔧 Debug habilitado na porta ${DEBUG_PORT}"

# Verificar se Maven está instalado
if ! command -v mvn &> /dev/null; then
    echo "❌ Maven não encontrado. Por favor, instale o Maven primeiro."
    exit 1
fi

# Verificar se Java está instalado
if ! command -v java &> /dev/null; then
    echo "❌ Java não encontrado. Por favor, instale o Java 11+ primeiro."
    exit 1
fi

echo "✅ Maven e Java encontrados"
echo ""
echo "📦 Iniciando Quarkus em modo de desenvolvimento..."
echo "   Backend estará disponível em: http://localhost:8080"
echo ""
echo "   Endpoints:"
echo "   - GET  http://localhost:8080/api/file-transfer/health"
echo "   - GET  http://localhost:8080/api/file-transfer/stats"
echo "   - POST http://localhost:8080/api/file-transfer/send"
echo "   - POST http://localhost:8080/api/file-transfer/verify"
echo ""
echo "   Pressione Ctrl+C para parar"
echo ""

QUARKUS_ANALYTICS_DISABLED=true mvn quarkus:dev ${DEBUG_ARGS}
