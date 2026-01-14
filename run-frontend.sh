#!/bin/bash

echo "🚀 Iniciando Frontend Angular..."
echo "================================"
echo ""

cd frontend

# Verificar se Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não encontrado. Por favor, instale o Node.js 18+ primeiro."
    exit 1
fi

# Verificar se npm está instalado
if ! command -v npm &> /dev/null; then
    echo "❌ npm não encontrado. Por favor, instale o npm primeiro."
    exit 1
fi

echo "✅ Node.js e npm encontrados"
echo ""

# Verificar se node_modules existe
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependências do Angular..."
    echo "   (Isso pode demorar alguns minutos na primeira vez)"
    echo ""
    npm install
    if [ $? -ne 0 ]; then
        echo ""
        echo "❌ Erro ao instalar dependências."
        exit 1
    fi
    echo ""
    echo "✅ Dependências instaladas com sucesso!"
    echo ""
fi

echo "🌐 Iniciando servidor Angular..."
echo "   Frontend estará disponível em: http://localhost:4200"
echo ""
echo "   Pressione Ctrl+C para parar"
echo ""

npm start
