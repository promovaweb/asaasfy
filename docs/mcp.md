# MCP

`{{bin}} mcp` transforma o processo em um servidor Model Context Protocol
sobre stdio. Nada mais é escrito em stdout; diagnósticos vão para stderr.

## Configuração no cliente

```json
{
  "mcpServers": {
    "{{bin}}": { "command": "{{bin}}", "args": ["mcp"] }
  }
}
```

Para o Claude Code: `claude mcp add {{bin}} -- {{bin}} mcp`.
Para desenvolvimento, sem compilar: `"command": "bun", "args": ["run", "src/main.ts", "mcp"]`.

## Tools

| Tool | Entrada | Saída |
| --- | --- | --- |
| `doctor` | nenhuma | `{ checks, ok }`; `isError: true` se houver `fail` |
| `about` | nenhuma | identity, runtime, platform, data directory e credits |
| `exit_codes` | nenhuma | tabela de exit codes |
| `skill` | `topic?` (`cli`, `tui`, `mcp`, `config`, `exit-codes`, `reference`) | documentação em Markdown |
| `config_list` | nenhuma | keys de settings.json em vigor e o schema |
| `config_get` | `key` | valor da key; `isError` quando não existe |
| `credentials_status` | nenhuma | file, master key source, count e names |
| `accounts_list` | `account?` | metadados das contas locais |
| `account_info` | `account?` | dados comerciais, saldo, status, wallet id e taxas |
| `asaas_operations_search` | `search?`, `group?`, `method?`, `account?` | operações encontradas |
| `asaas_operation_describe` | `operation`, `account?` | contrato pelo id do catálogo ou por `"<grupo> <command>"`, como `"payments create"` |
| `asaas_request` | `method`, `path`, `account?`, `query?`, `body?`, `dryRun?`, `confirm?` | resposta da API ou plano |

Em multipart, envie o arquivo como `{"filename":"nota.pdf","contentBase64":"...","mimeType":"application/pdf"}` no campo de `body`. Uma lista desses objetos envia vários arquivos no mesmo campo. O servidor recebe os bytes pelo protocolo. Downloads binários voltam em `contentBase64`, junto com `contentType`.

Cada tool de grupo aceita em `operation` os mesmos nomes de command da CLI. Por exemplo, `asaas_payments` com `operation: "create"` executa `payments create`. Informe a conta por `account`, os parâmetros de caminho em `path`, filtros em `query` e dados em `body`. Listagens paginadas aceitam `all: true`. Com `dryRun: true`, a tool devolve o plano. Operações marcadas exigem `confirm: true`, assim como métodos de escrita de `asaas_request`. Falhas devolvem `isError` e um objeto `error` com o código, a mensagem e os detalhes.

## Resources

| URI | Conteúdo |
| --- | --- |
| `asaasfy://catalog` | catálogo completo em JSON |
| `asaasfy://operation/{id}` | contrato completo da operação (template `asaasfy://operation/{topic}`) |
| `asaasfy://guide/{slug}` | guia sincronizado em Markdown (template `asaasfy://guide/{topic}`) |
| `{{bin}}://about` | identity em JSON |
| `{{bin}}://exit-codes` | exit codes em JSON |
| `{{bin}}://skill` | documentação completa em Markdown |
| `{{bin}}://skill/{topic}` | uma seção; o template lista os topics |

## Prompts

| Prompt | Arguments | Função |
| --- | --- | --- |
| `operate` | `task` | instrui o agente a ler `skill cli` e executar a task pelo CLI com `--json` |

## Listar sem iniciar

```bash
{{bin}} mcp --list
{{bin}} mcp --list --json
```

## Testar

```bash
npx @modelcontextprotocol/inspector {{bin}} mcp
```

O Inspector abre uma página local para chamar tools, ler resources e
inspecionar as mensagens JSON-RPC.

## Como adicionar uma tool

1. Copie `template/tool/example.ts` para `src/mcp/tools/<name>.ts`.
2. Declare `inputSchema` com Zod e descreva cada campo com `.describe()`. A
   description da tool diz quando usar e o que ela devolve.
3. Devolva `content` em texto e, quando a saída for estruturada,
   `structuredContent` com o mesmo objeto.
4. Acrescente a tool ao `catalog.tools` para que `mcp --list` a enxergue.
5. Registre a função em `registerAll` em `src/mcp/server.ts`.
6. Teste com o Inspector e com `bun test`.

Nomes de tools usam `snake_case`. Tools que gravam ou chamam APIs externas
precisam dizer isso na description e nunca devem ecoar segredos na resposta.

A tool `doctor` usa a mesma coleta do command CLI: confere runtime, terminal,
permissões da pasta, settings, origem da chave e leitura do cofre. Não grava
arquivos e não retorna valores de credenciais. Cada check traz `name`,
`status` (`ok`, `warn` ou `fail`) e `detail`.

## Filtros de data

Em `asaas_payments`, use `operation: "list"` e `query: {"paymentDate[ge]":"2026-11-01","dateCreated[le]":"2026-11-25"}`. O objeto `query` usa os nomes originais do Asaas, incluindo os colchetes.

## Tools por grupo

| Tool | Grupo do catálogo |
| --- | --- |
| `asaas_customers` | Clientes |
| `asaas_payments` | Cobranças |
| `asaas_lean_payments` | Cobranças com dados resumidos |
| `asaas_payment_documents` | Documentos de cobranças |
| `asaas_installments` | Parcelamentos |
| `asaas_subscriptions` | Assinaturas |
| `asaas_payment_links` | Link de pagamentos |
| `asaas_checkouts` | Checkout |
| `asaas_credit_card` | Cartão de crédito |
| `asaas_anticipations` | Antecipações |
| `asaas_refunds` | Estornos |
| `asaas_chargebacks` | Chargeback |
| `asaas_splits` | Splits |
| `asaas_escrow` | Conta Escrow |
| `asaas_notifications` | Notificações |
| `asaas_credit_bureau_report` | Consulta Serasa |
| `asaas_payment_dunnings` | Negativações |
| `asaas_invoices` | Notas fiscais |
| `asaas_fiscal_info` | Informações fiscais |
| `asaas_pix` | Pix |
| `asaas_pix_transactions` | Transações Pix |
| `asaas_pix_automatic` | Pix Automático |
| `asaas_pix_recurring` | Pix Recorrente |
| `asaas_transfers` | Transferências |
| `asaas_bill` | Pagamento de contas |
| `asaas_mobile_phone_recharges` | Recargas de celular |
| `asaas_financial_transactions` | Extrato |
| `asaas_finance` | Informações financeiras |
| `asaas_my_account` | Informações e personalização da conta |
| `asaas_webhooks` | Webhooks |
| `asaas_subaccounts` | Subcontas Asaas |
| `asaas_account_documents` | Envio de documentos para contas BaaS |
| `asaas_sandbox` | Ações em sandbox |
| `asaas_receivables` | Registro de Recebíveis |

### Descoberta e execução no Asaas

| Tool | Argumento ou resultado |
| --- | --- |
| `asaas_operations_search` | `offset` começa em zero. `limit` aceita de 1 a 100 e tem padrão 20. Cada item traz `id`, `group`, `command`, `method`, `path`, `summary` e `confirm`. |
| `asaas_operation_describe` | Devolve o contrato completo da operação escolhida. |
| `asaas_subaccounts` | Com `operation: "create"`, `saveAs` guarda a chave emitida no cofre sob um nome novo. A resposta traz `saved` e metadados da conta no ambiente da conta criadora. |
| `account_info` | Uma seção com falha volta como `null`, com código, nome e mensagem em `errors`. Quando todas falham, a tool marca `isError`. |

A descrição de cada grupo lista os commands com método, rota, resumo e
indicação de confirmação. O executor valida os campos antes do dry-run e
da chamada. O plano mascara credenciais e dados de cartão. Se a criação
da subconta for confirmada e a gravação da chave falhar, confira a
subconta criada antes de tentar novamente.
