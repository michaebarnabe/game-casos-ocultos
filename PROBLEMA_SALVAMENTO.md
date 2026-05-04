# Problema: Salvamento de Casos na Vercel

## Problema Identificado

**Erro:** `EROFS: read-only file system`

**Causa:** As funções serverless da Vercel executam em um sistema de arquivos somente leitura. O código atual tenta salvar casos em arquivos JSON locais usando `fs.writeFileSync`, o que funciona localmente mas falha em produção na Vercel.

**Arquivos afetados:**
- `server.js` (linhas 17-21)
- `api/salvar-caso.js` (linhas 13-20)

---

## Solução Implementada

Migrar do sistema de arquivos local para **Vercel KV** (Redis gerenciado).

### Alterações realizadas:

1. **`package.json`** - adicionado `@vercel/kv`

2. **`server.js`** - substituir escrita em arquivo por `kv.set()`:
   ```js
   await kv.set(`caso:${key}`, casoSemArquivoNome)
   ```

3. **`api/salvar-caso.js`** - mesma alteração para API route da Vercel

---

## Próximos Passos (para executar amanhã)

1. Instalar dependências localmente:
   ```bash
   npm install @vercel/kv
   ```

2. Criar banco KV na Vercel:
   ```bash
   vercel kv database create caso-oculto-store
   ```

3. Vincular o KV ao projeto na dashboard da Vercel

4. Fazer novo deploy

---

## Alternativas Considered

- **Vercel KV** (escolhido) - rápido, integrado, gratuito até 1GB
- **PostgreSQL** - mais robusto, mas requer mais configuração
- **Firebase** - boa alternativa, mas já temos solução Vercel