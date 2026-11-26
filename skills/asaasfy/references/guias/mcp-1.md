# MCP Server (IA)

# Use a documentação do Asaas com assistentes de IA

O Asaas disponibiliza dois recursos para facilitar o uso da documentação por ferramentas de inteligência artificial:

* **MCP Server:** conecta assistentes compatíveis à documentação e à referência da API;
* **LLMs.txt:** apresenta um índice estruturado dos conteúdos públicos do portal.

## Conecte seu assistente ao MCP Server

O Model Context Protocol, ou MCP, permite que ferramentas de IA consultem recursos externos de forma estruturada.

O MCP Server do Asaas utiliza a documentação e a especificação OpenAPI para fornecer informações sobre os endpoints disponíveis.

> Ao concluir esta configuração, seu assistente poderá consultar a documentação e a referência da API do Asaas.

### O que o assistente pode consultar

Dependendo dos recursos disponíveis na ferramenta utilizada, o assistente poderá:

* pesquisar conteúdos da documentação;
* listar endpoints da API;
* consultar parâmetros e schemas;
* visualizar estruturas de requisição e resposta;
* gerar exemplos de integração;
* auxiliar na análise de erros;
* executar requisições quando a ferramenta estiver autenticada e permitir esse tipo de ação.

## Configure o MCP Server

Utilize o seguinte endereço:

```text
https://docs.asaas.com/mcp
```

Adicione essa URL à configuração MCP da sua ferramenta.

  
### Cursor

    Adicione ao arquivo `~/.cursor/mcp.json`:

    ```json
    {
      "mcpServers": {
        "asaas": {
          "url": "https://docs.asaas.com/mcp"
        }
      }
    }
    ```
  

Consulte também os [exemplos de configuração do MCP Server](https://docs.readme.com/main/docs/readmes-mcp-server).

## Proteja sua chave de API

O MCP Server é público para consulta da documentação. No entanto, operações autenticadas na API exigem uma chave válida do Asaas.

> Nunca informe sua chave de API diretamente no prompt do assistente.
>
> Configure a credencial usando os mecanismos seguros oferecidos pela ferramenta, como variáveis de ambiente ou armazenamento de segredos.

Antes de permitir a execução de requisições:

* utilize uma chave de Sandbox durante os testes;
* limite as permissões da chave;
* evite disponibilizar credenciais de Produção;
* revise cada operação antes da execução;
* não permita que a ferramenta exponha a chave em logs ou respostas.

Consulte [Chaves de API](https://docs.asaas.com/docs/chaves-de-api) e [Gerenciamento de permissões](https://docs.asaas.com/docs/gerenciamento-de-permiss%C3%B5es-de-chaves-de-api).

## Teste a configuração

Após conectar o servidor, faça perguntas como:

* Como criar um cliente no Asaas?
* Qual endpoint cria uma assinatura?
* Quais campos são necessários para tokenizar um cartão?
* Quais eventos de Webhook estão relacionados a cobranças?

Confira se as respostas apresentam endpoints, campos e links compatíveis com a documentação atual.

> Revise o conteúdo gerado antes de utilizá-lo em sua aplicação.
>
> Assistentes de IA podem interpretar informações incorretamente ou gerar exemplos incompletos.

## Consulte outra branch da documentação

Por padrão, o MCP Server utiliza a versão principal publicada.

Para consultar outra branch disponível, acrescente o parâmetro `branch`:

```text
https://docs.asaas.com/mcp?branch=nome_da_branch
```

## Consulte o arquivo LLMs.txt

O arquivo `llms.txt` apresenta links e descrições da documentação em um formato estruturado para ferramentas compatíveis.

Acesse:

```text
https://docs.asaas.com/llms.txt
```

Esse arquivo pode ajudar ferramentas de IA a:

* localizar páginas relevantes;
* identificar conteúdos atualizados;
* utilizar a terminologia da documentação;
* encontrar guias e endpoints relacionados.

> O uso do `llms.txt` depende do suporte e da configuração de cada ferramenta.
>
> O arquivo facilita o acesso ao conteúdo, mas não garante que todo modelo de IA irá consultá-lo automaticamente.

## Reporte informações incorretas

Caso identifique uma resposta inconsistente com a documentação, envie os detalhes para:

> ### [integracoes@asaas.com.br](mailto:integracoes@asaas.com.br)

Sempre que possível, informe:

* ferramenta utilizada;
* pergunta enviada;
* resposta recebida;
* página ou endpoint relacionado;
* informação que precisa ser corrigida.

## Próximos passos

* [Consulte o arquivo LLMs.txt](https://docs.asaas.com/llms.txt)
* [Acesse a referência da API](https://docs.asaas.com/reference)
* [Configure a autenticação](https://docs.asaas.com/docs/autentica%C3%A7%C3%A3o-1)
* [Gerencie as permissões das chaves de API](https://docs.asaas.com/docs/gerenciamento-de-permiss%C3%B5es-de-chaves-de-api)

[Documentação oficial](https://docs.asaas.com/docs/mcp-1)
