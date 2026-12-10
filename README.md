# Pizzas y Pastas Dhanna — Arquitectura de Microservicios (Docker, Minikube & AWS)

Sistema de pedidos en línea, seguimiento en tiempo real y panel KDS (Cocina, Mesero, Motorizado, Caja y Admin) migrado a una **arquitectura de microservicios** preparada para ejecutarse tanto en **entorno local (Node.js / Docker / Minikube)** como en **AWS (VPC + EC2 + API Gateway + Lambda)**.

## Estructura del Proyecto

```text
danna_pizza/
├── src/                        # Frontend Next.js 16 (standalone)
├── services/
│   ├── menu-service/           # Microservicio de catálogo/carta (:4001)
│   ├── orders-service/         # Microservicio de comandas + SSE (:4002)
│   ├── staff-service/          # Microservicio de personal, PINs y clientes (:4003)
│   └── receipt-lambda/         # Función AWS Lambda para boleta electrónica (:4004)
├── gateway/
│   ├── nginx.conf              # API Gateway local para Docker / Minikube (:8080)
│   └── dev-gateway.mjs         # API Gateway local en Node.js (:8080)
├── k8s/                        # Manifiestos Kubernetes listos para Minikube
├── aws/                        # Plantilla SAM/CloudFormation (VPC, EC2, Lambda, API Gateway)
└── docs/                       # Diagrama TO-BE, costos AWS y guía de presentación
```

## Modos de Ejecución

### 1. Entorno Local con Docker Compose (Recomendado)
Levanta PostgreSQL, los 3 microservicios, el emulador de AWS Lambda, el frontend Next.js y el API Gateway en Nginx:
```bash
docker compose up -d --build
```
Abrir: `http://localhost:8080`

### 2. Entorno Local con Minikube (Kubernetes)
```bash
minikube start
eval $(minikube docker-env)
docker build -t dhanna/menu-service:latest ./services/menu-service
docker build -t dhanna/orders-service:latest ./services/orders-service
docker build -t dhanna/staff-service:latest ./services/staff-service
docker build -t dhanna/receipt-lambda:latest ./services/receipt-lambda
docker build -t dhanna/frontend-web:latest .
kubectl apply -f k8s/
minikube service api-gateway -n dhanna-pizza
```

### 3. Entorno Local Rápido con Node.js (Sin Docker)
Instalar dependencias de los microservicios (una sola vez):
```bash
cd services/menu-service && npm install && cd ../..
cd services/orders-service && npm install && cd ../..
cd services/staff-service && npm install && cd ../..
```
Iniciar microservicios + API Gateway (`:8080`) y Frontend (`:3000`) en dos terminales:
```bash
# Terminal 1: Microservicios + Lambda local + API Gateway
npm run dev:cloud

# Terminal 2: Frontend Next.js
npm run dev
```

### 4. Despliegue en Nube AWS
La plantilla [aws/template.yaml](aws/template.yaml) define:
- **VPC** con subred pública y subred privada + Security Groups.
- **EC2 (`t3.micro`)** con Docker instalado automáticamente.
- **AWS Lambda (`receipt-lambda`)** con runtime `nodejs20.x`.
- **AWS API Gateway (HTTP API v2)** enrutando `/api/receipt` hacia Lambda y `/api/*` hacia EC2.

```bash
sam build --template-file aws/template.yaml
sam deploy --guided
```
Luego, dentro de la instancia EC2, ejecutar `./aws/deploy-ec2.sh`.

## Credenciales PIN por Defecto (Panel `/admin`)
- **Admin:** `1234`
- **Cocina:** `2222`
- **Mesero:** `3333`
- **Motorizado:** `4444`
- **Cajero:** `5555`

## Documentación Académica (Entregables)
- [Diagrama físico TO-BE e identificación de componentes](docs/ARQUITECTURA_TO_BE.md)
- [Resumen de costos AWS, alcance y recomendaciones](docs/COSTOS_AWS.md)
- [Guía de presentación (máx. 20 slides) y demo](docs/GUIA_PRESENTACION.md)
