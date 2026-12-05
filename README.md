# 🎮 PokéManager API

Projeto desenvolvido para a disciplina de Tópicos Especiais em Engenharia de Software (UFF). Trata-se de uma API REST para gerenciar treinadores e seus times de Pokémon. Os treinadores se cadastram, capturam Pokémons (dados obtidos da [PokéAPI](https://pokeapi.co/)) e montam um time de até 6 Pokémons.

Documentação Swagger: https://pokemonapi-production-41561ce1.up.railway.app/api/docs/

## 🛠️ Tecnologias utilizadas

- Node.js + TypeScript (Clean Architecture)
- PostgreSQL + Prisma
- Zod (validação de payloads e variáveis de ambiente)
- JWT + bcrypt/argon2, Helmet, CORS e Rate Limiter
- Swagger / OpenAPI 3.0
- Vitest + Supertest
- Docker e Docker Compose
- GitHub Actions (CI)
- Deploy: Railway e Neon

## ✨ Funcionalidades
 
- Catálogo local de Pokémons (CRUD)
- Busca de Pokémons na PokéAPI
- Cadastro e login de treinadores
- Captura e liberação de Pokémons (com limite de 6 no time ativo)
- Controle de acesso por papel (RBAC) para alteração de perfil
- Respostas que nunca expõem hash de senha ou dados sensíveis

## 📡 Principais endpoints
 
| Método | Rota | Descrição |
| --- | --- | --- |
| POST | `/api/v1/auth/register` | Cadastra um treinador |
| POST | `/api/v1/auth/login` | Autentica e retorna os tokens |
| POST | `/api/v1/me/team/catch` | Captura um Pokémon |
| DELETE | `/api/v1/me/team/:captureId` | Solta um Pokémon do próprio time |
| GET | `/api/v1/trainers/:trainerId/team` | Lista o time do treinador |
| PATCH | `/api/v1/trainers/:id/role` | Altera o papel do treinador |
| GET | `/api/v1/pokedex/search?name=pikachu` | Consulta a PokéAPI |
| GET | `/api/v1/pokemons` | Lista o catálogo local |

- A lista completa, com exemplos de requisição e resposta, está no Swagger em /api/docs.

## ✅ Qualidade e C.I.

- O workflow em .github/workflows/ci.yml executa lint, typecheck, testes e build a cada push e pull request.

## 🚀 Deploy

- API: Railway (Docker, usando o Dockerfile do repositório)
- Banco de dados: Neon (PostgreSQL)
- As variáveis de ambiente são configuradas no painel do Railway manualmente.
