# Consultar

Consulta um cliente.

# OpenAPI definition

```json
{
  "openapi":"3.0.1",
  "info":{"version":"3.0.0","title":"Fixture"},
  "tags":[{"name":"Clientes"}],
  "paths":{"/v3/customers/{id}":{"get":{"operationId":"consultar","parameters":[{"name":"id","in":"path","required":true,"schema":{"type":"string"}}],"responses":{"200":{"description":"OK","content":{"application/json":{"schema":{"$ref":"#/components/schemas/Customer"}}}}}}}},
  "components":{"schemas":{"Customer":{"type":"string"}}}
}
```
