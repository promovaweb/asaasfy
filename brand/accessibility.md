# Acessibilidade das cores

Este relatório foi calculado pela fórmula de luminância relativa da WCAG 2.1
com Bun, a partir de `brand/colors/palette.json`. Uma aprovação numérica não
substitui o teste do componente, dos estados e do arquivo rasterizado.

| Modo | Uso | Primeiro plano | Fundo | Proporção | Mínimo | Resultado |
| --- | --- | --- | --- | ---: | ---: | --- |
| light | texto principal | `#001117` | `#FFFFFF` | 19.22:1 | 4.5:1 | Aprovado |
| light | texto principal em superfície | `#001117` | `#F2F8F9` | 17.91:1 | 4.5:1 | Aprovado |
| light | texto secundário | `#2D4C58` | `#FFFFFF` | 9.19:1 | 4.5:1 | Aprovado |
| light | texto em azul de marca | `#0A33AD` | `#FFFFFF` | 10.05:1 | 4.5:1 | Aprovado |
| light | acento usado como texto | `#15803D` | `#FFFFFF` | 5.02:1 | 4.5:1 | Aprovado |
| light | acento usado como texto em superfície | `#15803D` | `#F2F8F9` | 4.67:1 | 4.5:1 | Aprovado |
| light | indicador de foco | `#0A33AD` | `#FFFFFF` | 10.05:1 | 3:1 | Aprovado |
| light | traço azul do símbolo | `#0B3FD6` | `#FFFFFF` | 7.79:1 | 3:1 | Aprovado |
| light | ponto de pagamento sobre a placa | `#22C55E` | `#0B3FD6` | 3.42:1 | 3:1 | Aprovado |
| dark | texto principal | `#F2F8F9` | `#000A0E` | 18.64:1 | 4.5:1 | Aprovado |
| dark | texto principal em superfície | `#F2F8F9` | `#001117` | 17.91:1 | 4.5:1 | Aprovado |
| dark | texto secundário | `#B2C6CE` | `#000A0E` | 11.30:1 | 4.5:1 | Aprovado |
| dark | texto em azul de marca | `#9DB6FF` | `#001117` | 9.67:1 | 4.5:1 | Aprovado |
| dark | acento usado como texto | `#4ADE80` | `#000A0E` | 11.48:1 | 4.5:1 | Aprovado |
| dark | acento usado como texto em superfície | `#4ADE80` | `#001117` | 11.03:1 | 4.5:1 | Aprovado |
| dark | indicador de foco | `#9DB6FF` | `#000A0E` | 10.07:1 | 3:1 | Aprovado |
| dark | moeda de trás do símbolo | `#6F8FF5` | `#000A0E` | 6.60:1 | 3:1 | Aprovado |

O verde 400 (`#4ADE80`) é tom de fundo escuro e não serve como texto sobre
branco. O verde 500 (`#22C55E`) marca o ponto de pagamento sobre a placa azul e
também não serve como texto sobre branco. Sobre fundo claro, use o verde 700
(`#15803D`), que é o acento semântico do light mode. O azul 600 (`#0B3FD6`)
atende ao traço do símbolo e à placa, mas como texto corrido sobre branco use o
azul 700 (`#0A33AD`).

O ponto verde de pagamento confirmado nunca carrega o estado sozinho: ele
aparece junto do texto ou do ícone que descreve a situação, conforme a regra
3 de `README.md`.
