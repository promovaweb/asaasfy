# Marca Asaasfy

O Asaasfy opera 100% da API do Asaas pelo terminal: TUI para ver a conta e
gerenciar as credenciais, CLI para scripts e servidor MCP para agentes, com
várias contas nomeadas no mesmo cofre.

## Conceito visual

Duas moedas em traço branco sobre a placa azul. A moeda da frente traz o
prompt `>_` do terminal, e a de trás, em azul claro e recortada pela da
frente, representa as outras contas que o binário administra (multiconta).
No canto superior direito, um ponto verde marca o pagamento confirmado. As
assinaturas trazem o nome Asaasfy em curvas de Manrope 750.

O Asaas é marca da Asaas Gestão Financeira. O ícone é um desenho próprio e
não reproduz o logo do Asaas. O azul `#0B3FD6` identifica o serviço de
destino sem copiar a cor oficial.

## Arquivos oficiais

| Arquivo | Uso |
| --- | --- |
| `logo/icon.svg` | ícone principal com placa azul |
| `logo/icon-light.svg` | símbolo transparente sobre fundo claro |
| `logo/icon-dark.svg` | símbolo transparente sobre fundo escuro |
| `logo/logo-light.svg` | assinatura horizontal sobre fundo claro |
| `logo/logo-dark.svg` | assinatura horizontal sobre fundo escuro |
| `logo/icon.png` | fallback raster de 512 × 512 px |
| `logo/icon-light.png`, `logo/icon-dark.png` | símbolos raster de 512 × 512 px |
| `logo/logo-light.png`, `logo/logo-dark.png` | assinaturas raster de 1300 × 320 px |
| `logo/icon-16w.png` a `logo/icon-512w.png` | favicons e ícones de aplicativo de 16, 32, 48, 180, 192 e 512 px |

Use a variante correspondente ao fundo. Preserve 12,5% de área livre ao redor
do ativo. O tamanho mínimo é 16 px para o favicon, 24 px para os demais usos
do ícone e 140 px para a assinatura. O nome da assinatura está convertido em
curvas e não depende da fonte instalada.

## Cores do ícone

| Cor | Hex | Papel |
| --- | --- | --- |
| Azul Asaasfy | `#0B3FD6` | placa do ícone e traço no fundo claro |
| Azul claro | `#9DB6FF` | moeda de trás no fundo claro e na placa |
| Azul médio | `#6F8FF5` | moeda de trás no fundo escuro |
| Verde | `#22C55E` | ponto de pagamento confirmado |
| Tinta | `#0B1530` | prompt e nome no fundo claro |

## Sistema digital

- `colors/palette.json`: fonte editável da paleta (Azul Asaasfy, verde de
  pagamento e neutros ardósia);
- `colors/README.md`: papel de cada família;
- `tokens.json`: tokens agnósticos;
- `global.css`: webfontes, variáveis CSS e troca de tema;
- `tailwind-theme.js`: extensão para Tailwind CSS;
- `accessibility.md`: contraste WCAG de cada par texto e fundo;
- `typography/README.md`: hierarquia tipográfica;
- `fonts/`: Manrope e Inter latinas, com as licenças OFL;
- `style-guide.html`: guia visual para abrir no navegador;
- `manifest.json`: dimensão, função e SHA-256 de cada ativo de `logo/`.

Como texto, use `#0A33AD` (azul 700) e `#15803D` (verde 700) sobre fundo
claro, e `#9DB6FF` (azul 300) e `#4ADE80` (verde 400) sobre fundo escuro.

## Regras para agentes

1. Use os ativos desta pasta sem redesenhá-los.
2. O verde indica pagamento confirmado; o azul identifica o Asaasfy.
3. Estado nunca depende apenas de cor: inclua texto, ícone ou posição.
4. Não aplique filtros, gradientes, sombras, rotações ou deformações.
5. Esta paleta não muda `src/tui/theme.ts`: a TUI usa só os slots ANSI do
   terminal.
