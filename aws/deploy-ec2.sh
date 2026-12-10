#!/usr/bin/env bash
set -euo pipefail

echo "=== Desplegando Pizzas y Pastas Dhanna en EC2 ==="

if ! command -v docker >/dev/null 2>&1; then
  echo "Docker no está instalado. Instálalo o usa el UserData de aws/template.yaml."
  exit 1
fi

echo "Construyendo y levantando microservicios + PostgreSQL + API Gateway local..."
docker compose up -d --build

echo "Estado de contenedores:"
docker compose ps

echo "Verificando salud de los servicios:"
curl -fsS http://localhost:8080/api/health || true
echo ""
echo "Despliegue completado. Aplicación disponible en el puerto 8080."
