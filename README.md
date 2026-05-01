# 🌍 Micro-API de Gestão de Destinos Turísticos

Uma API RESTful robusta desenvolvida com **Node.js**, **Express**, **TypeScript** e **Prisma ORM**.

## ✨ Funcionalidades

- **CRUD Completo:** Gerencie destinos turísticos (nome, descrição, localização, tipo).
- **Sistema de Avaliações:** Usuários podem avaliar destinos de 1 a 5 estrelas (com recálculo automático de média).
- **Favoritos:** Marque ou desmarque destinos como seus preferidos.
- **Filtros Avançados:** Filtre por tipo, localização e avaliação mínima.
- **Sugestões com IA:** Integração com o Google Gemini para sugerir destinos com base em preferências.

## 🛠️ Tecnologias Utilizadas

- **Framework:** Express (com TypeScript)
- **Banco de Dados:** SQLite (leve e sem necessidade de instalação externa)
- **ORM:** Prisma (tipagem forte e migrações simples)
- **Validação:** Zod
- **IA:** Google Generative AI (Gemini 1.5 Flash)

## 🚀 Como Executar

### 1. Pré-requisitos
- Node.js instalado.
- Uma chave de API do Gemini (configurada no ambiente/segredos).

### 2. Instalação
```bash
npm install
```

### 3. Banco de Dados e Seed
```bash
npx prisma db push
npx tsx prisma/seed.ts
```

### 4. Iniciar o Servidor
```bash
npm run dev
```
O servidor estará rodando em `http://localhost:3000`.

## 📡 Endpoints da API

| Método | Endpoint | Descrição |
| :--- | :--- | :--- |
| **GET** | `/api/destinations` | Listar destinos (suporta query params: `type`, `location`, `minRating`) |
| **POST** | `/api/destinations` | Criar um novo destino |
| **GET** | `/api/destinations/:id` | Ver detalhes de um destino |
| **PATCH** | `/api/destinations/:id` | Atualizar dados de um destino |
| **DELETE** | `/api/destinations/:id` | Remover um destino |
| **POST** | `/api/destinations/:id/rate` | Adicionar avaliação (`{"stars": 5}`) |
| **POST** | `/api/destinations/:id/favorite` | Alternar status de favorito |
| **GET** | `/api/destinations/suggestions/ai` | Obter sugestões personalizadas via Gemini |

## 💡 Exemplos de Requisição (cURL)

**Adicionar Destino:**
```bash
curl -X POST http://localhost:3000/api/destinations \
     -H "Content-Type: application/json" \
     -d '{"name": "Bonito", "description": "Ecoturismo puro", "location": "MS", "type": "natureza"}'
```

**Avaliar:**
```bash
curl -X POST http://localhost:3000/api/destinations/1/rate \
     -H "Content-Type: application/json" \
     -d '{"stars": 5}'
```

---
*Desenvolvido como projeto de exemplo para Gestão de Turismo.*
