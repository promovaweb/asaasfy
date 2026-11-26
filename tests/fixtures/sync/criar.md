---
updatedAt: 2026-01-01T00:00:00.000Z
---

# Criar

Cria um cliente.

<Callout title="Cadastro">
  Consulte <Anchor href="/docs/cadastro">o guia</Anchor>.
</Callout>

# OpenAPI definition

```json
{
  "openapi": "3.0.1",
  "info": {"version":"3.0.0","title":"Fixture"},
  "tags":[{"name":"Clientes"}],
  "paths":{"/v3/customers":{"post":{"operationId":"criar","requestBody":{"content":{"application/json":{"schema":{"$ref":"#/components/schemas/Customer"}}}},"responses":{"200":{"description":"OK"}}}}},
  "components":{"schemas":{"Customer":{"required":["address"],"properties":{"address":{"type":"object","properties":{"street":{"type":"string","example":"Rua A"}}}}}}}
}
```
