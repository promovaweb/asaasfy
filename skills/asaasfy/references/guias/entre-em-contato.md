# Canais de suporte

Está com algum problema ou dúvida na integração?

# Entre em contato

Para dúvidas técnicas sobre integrações com o Asaas, entre em contato com o time de **Sucesso de Integrações**:

> ### [integracoes@asaas.com.br](mailto:integracoes@asaas.com.br)

Esse é o canal oficial para análise de erros, validação de fluxos e dúvidas relacionadas à API, Webhooks, Sandbox e plugins oficiais.

> ### Horário de atendimento
>
> O atendimento é realizado em dias úteis, das 8h às 19h (horário de Brasília).
>
> O tempo típico de resposta em horário comercial é de até 2 horas.

## Quando entrar em contato

Acione o suporte de integrações quando precisar:

* esclarecer dúvidas sobre endpoints, parâmetros, respostas ou erros;
* analisar comportamentos inesperados da API;
* validar payloads e fluxos de integração;
* investigar problemas com autenticação, permissões ou ambientes;
* entender o comportamento de Webhooks;
* obter apoio em testes no Sandbox;
* esclarecer dúvidas sobre plugins oficiais.

Para dúvidas comerciais, liberações de funcionalidades ou assuntos relacionados à conta, fale com seu gerente de contas pelo WhatsApp **0800 009 0037**.

Caso não tenha contato com um gerente, envie um e-mail para <contato@asaas.com.br>.

## Antes de acionar o suporte

Antes de enviar o contato:

* confirme se está utilizando o ambiente correto;
* valide se a API Key pertence ao ambiente utilizado;
* confira o endpoint, método HTTP e headers;
* revise o formato do payload;
* consulte a documentação do recurso;
* teste novamente a requisição pelo Postman ou Insomnia;
* reúna os IDs, horários e mensagens de erro relacionados ao caso.

Essas informações ajudam a reduzir o tempo de investigação.

## Informações necessárias

Sempre que possível, envie:

| Informação          | Exemplo                                    |
| ------------------- | ------------------------------------------ |
| Ambiente            | Sandbox ou Produção                        |
| Recurso ou endpoint | `/v3/payments`, Webhooks ou Checkout       |
| Método HTTP         | `GET`, `POST`, `PUT` ou `DELETE`           |
| Data e horário      | Data, hora e fuso horário                  |
| Código HTTP         | `400`, `401`, `403`, `404`, `429` ou `500` |
| Mensagem de erro    | Retorno apresentado pela API               |
| ID do recurso       | `pay_...`, `cus_...` ou `sub_...`          |
| Payload enviado     | Com os dados sensíveis mascarados          |
| Resposta recebida   | Com os dados sensíveis mascarados          |
| Resultado esperado  | O que deveria acontecer                    |
| Resultado observado | O que aconteceu na prática                 |

> ### Proteja suas credenciais
>
> **Nunca** envie API Keys, tokens, senhas, dados completos de cartão ou outras credenciais por e-mail, Discord ou WhatsApp.
>
> Remova ou mascare os dados sensíveis antes de compartilhar payloads, respostas ou imagens.

## Modelo de mensagem

Utilize o modelo abaixo para enviar as informações do caso:

```text
Olá, time!

Precisamos de apoio no fluxo abaixo:

Ambiente:
Recurso ou endpoint:
Método HTTP:
Data e horário aproximado:
Código HTTP retornado:
Mensagem de erro:
ID do recurso:
Resultado esperado:
Resultado observado:

Payload enviado:
Resposta recebida:

Os dados sensíveis foram removidos ou mascarados.
```

  

## Outros canais

| Canal                                                     | Quando utilizar                                                  |
| --------------------------------------------------------- | ---------------------------------------------------------------- |
| [Sucesso de Integrações](mailto:integracoes@asaas.com.br) | Dúvidas e análises técnicas de integração                        |
| [Discord](https://discord.gg/QSmAjSMDnZ)                  | Comunidade, troca de experiências e dúvidas gerais               |
| WhatsApp `0800 009 0037`                                  | Dúvidas comerciais, liberações e contato com o gerente de contas |

### Discord

O Discord é um canal de comunidade e não substitui o suporte técnico oficial.

Utilize-o para:

* trocar experiências com outros desenvolvedores;
* acompanhar discussões da comunidade;
* compartilhar dúvidas gerais;
* consultar exemplos e boas práticas.

Para casos que exijam investigação, validação de conta ou acompanhamento formal, envie um e-mail para o time de Sucesso de Integrações.

  

### Gerente de contas

Para dúvidas comerciais, liberações de funcionalidades ou condições relacionadas à conta, entre em contato pelo WhatsApp:

> **0800 009 0037**

O WhatsApp do gerente de contas está disponível 24 horas para dúvidas comerciais e relacionadas à conta. Dúvidas técnicas de integração seguem o horário de suporte informado acima.

  

## Boas práticas para fluxos críticos

Implemente logs, monitoramento, alertas e retentativas seguras em sua aplicação.

O suporte pode auxiliar na investigação, mas a integração deve estar preparada para lidar com falhas temporárias, respostas inesperadas e reprocessamentos.

[Documentação oficial](https://docs.asaas.com/docs/entre-em-contato)
