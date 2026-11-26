# Insomnia

Importe a especificação OpenAPI do Asaas no Insomnia para gerar uma Collection, configurar requisições e resolver problemas comuns de importação.

![](https://files.readme.io/d01355d-image.png)

# Importe a API do Asaas no Insomnia

Importe a especificação OpenAPI do Asaas para criar uma Collection com os endpoints da API no seu workspace.

> Ao concluir este guia, você terá importado os endpoints da API do Asaas e preparado uma Collection para realizar testes no Insomnia.

## Antes de começar

Você precisa:

1. Instalar ou abrir o [Insomnia](https://insomnia.rest/).
2. Criar ou acessar um workspace.
3. Ter uma chave de API para testar as requisições. Consulte [Autenticação](https://docs.asaas.com/docs/autentica%C3%A7%C3%A3o-1).
4. Escolher o idioma da especificação: português do Brasil ou inglês.

> A importação cria as requisições, mas não configura sua chave de API nem executa chamadas automaticamente.

## 1. Crie uma Collection

No seu workspace, crie uma Collection vazia com o nome `Collection Asaas`.

![](https://files.readme.io/39c9b98-image.png)

## 2. Inicie a importação

Clique no nome da Collection e selecione **Import**.

![](https://files.readme.io/e0189e4-image.png)

## 3. Informe a especificação OpenAPI

Na tela de importação, selecione **URL** e informe o endereço correspondente ao idioma desejado.

### Português do Brasil

```text
https://www.asaas.com/openApi/document?version=3&languageCode=pt-BR
```

### Inglês

```text
https://www.asaas.com/openApi/document?version=3&languageCode=en-US
```

Clique em **Scan** e confirme a importação.

![](https://files.readme.io/790142143ee9f6d167c23d99dd36940d679cfd94388fe769fc996caa4356e925-image.png)

## 4. Organize os endpoints

Para manter os endpoints na mesma sequência da documentação:

1. Localize o campo **Filter**.
2. Clique no ícone de ordenação.
3. Selecione **Oldest First**.

![](https://files.readme.io/1d229a9-image.png)

## 5. Configure as requisições

Antes de enviar uma requisição:

* configure a URL do ambiente;
* informe sua chave de API;
* revise os headers;
* preencha os parâmetros obrigatórios;
* confira o body da requisição, quando aplicável.

Consulte [Autenticação](https://docs.asaas.com/docs/autentica%C3%A7%C3%A3o-1) para configurar os ambientes e headers corretamente.

> As chaves de API de Sandbox e Produção são diferentes. Use uma chave correspondente ao ambiente configurado na requisição.

## Como confirmar a importação

Após a importação, a Collection deve apresentar os endpoints disponíveis na especificação OpenAPI.

A importação não valida:

* suas credenciais;
* os valores dos parâmetros;
* os dados enviados no body;
* as permissões da chave de API.

Essas informações devem ser configuradas antes do primeiro teste.

## Erros comuns

| Situação                                   | Como resolver                                                                                                                        |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| A importação não encontra endpoints        | Confira se a URL contém `version=3` e o `languageCode` correto. Depois, clique em **Scan** novamente.                                |
| A Collection foi importada em outro idioma | Repita a importação usando a URL do idioma desejado.                                                                                 |
| Um endpoint não aparece no Insomnia        | Importe novamente a especificação para atualizar a Collection.                                                                       |
| A requisição retorna erro de autenticação  | Confira a chave de API, o ambiente e os headers. Consulte [Autenticação](https://docs.asaas.com/docs/autentica%C3%A7%C3%A3o-1). |
| Requests duplicados após uma atualização   | Crie uma nova Collection para comparar as versões ou remova os requests duplicados.                                                  |

## Atualize sua Collection

Reimporte a especificação OpenAPI quando precisar acessar endpoints novos ou alterações publicadas na documentação.

Antes de atualizar a Collection existente, avalie criar uma nova versão para evitar requests duplicados ou alterações nas configurações locais.

## Próximos passos

* [Configure a autenticação](https://docs.asaas.com/docs/autentica%C3%A7%C3%A3o-1)
* [Conheça o ambiente Sandbox](https://docs.asaas.com/docs/sandbox)
* [Use a coleção do Postman](https://docs.asaas.com/docs/postman)
* [Consulte a referência da API](https://docs.asaas.com/reference)

[Documentação oficial](https://docs.asaas.com/docs/insomnia)
