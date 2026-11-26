# Commands da API Asaas

| Command | Método | Path | Descrição | Exige confirmação |
| --- | --- | --- | --- | --- |
| `asaasfy customers create` | POST | `/v3/customers` | Cria um novo cliente na conta Asaas. | não |
| `asaasfy customers list` | GET | `/v3/customers` | Lista os clientes cadastrados na conta conforme os filtros informados. | não |
| `asaasfy customers get` | GET | `/v3/customers/{id}` | Recupera os dados de um cliente pelo ID. | não |
| `asaasfy customers update` | PUT | `/v3/customers/{id}` | Atualiza os dados cadastrais de um cliente existente pelo ID. | não |
| `asaasfy customers delete` | DELETE | `/v3/customers/{id}` | Remove um cliente cadastrado na conta Asaas. | sim |
| `asaasfy customers restore` | POST | `/v3/customers/{id}/restore` | Restaura um cliente previamente removido da conta Asaas. | não |
| `asaasfy customers notifications-list` | GET | `/v3/customers/{id}/notifications` | Recupera as configurações de notificações de cobrança associadas a um cliente. | não |
| `asaasfy payments create` | POST | `/v3/payments` | Cria uma nova cobrança vinculada a um cliente na conta Asaas. | não |
| `asaasfy payments list` | GET | `/v3/payments` | Lista as cobranças cadastradas na conta conforme os filtros informados. | não |
| `asaasfy payments create-with-credit-card` | POST | `/v3/payments/` | Cria uma cobrança com forma de pagamento em cartão de crédito. | sim |
| `asaasfy payments capture-authorized` | POST | `/v3/payments/{id}/captureAuthorizedPayment` | Captura o valor de uma cobrança de cartão de crédito criada com pré-autorização. | sim |
| `asaasfy payments pay-with-credit-card` | POST | `/v3/payments/{id}/payWithCreditCard` | Paga com cartão de crédito uma cobrança já existente pelo ID. | sim |
| `asaasfy payments pay-with-card` | POST | `/v3/payments/{id}/payWithCard` | Paga uma cobrança já existente com cartão do tipo `CREDIT` ou `VOUCHER`. | sim |
| `asaasfy payments billing-info-get` | GET | `/v3/payments/{id}/billingInfo` | Recupera as informações de pagamento de uma cobrança pelo ID. | não |
| `asaasfy payments viewing-info-get` | GET | `/v3/payments/{id}/viewingInfo` | Recupera as informações de visualização da Fatura e do boleto de uma cobrança pelo ID. | não |
| `asaasfy payments get` | GET | `/v3/payments/{id}` | Recupera os dados completos de uma cobrança pelo ID. | não |
| `asaasfy payments update` | PUT | `/v3/payments/{id}` | Atualiza os dados de uma cobrança existente pelo ID. | não |
| `asaasfy payments delete` | DELETE | `/v3/payments/{id}` | Remove uma cobrança existente pelo ID. | sim |
| `asaasfy payments restore` | POST | `/v3/payments/{id}/restore` | Restaura uma cobrança previamente removida pelo ID. | não |
| `asaasfy payments status-get` | GET | `/v3/payments/{id}/status` | Recupera o status atual de uma cobrança pelo ID. | não |
| `asaasfy payments identification-field-get` | GET | `/v3/payments/{id}/identificationField` | Recupera a linha digitável e os dados de identificação do boleto de uma cobrança pelo ID. | não |
| `asaasfy payments pix-qr-code-get` | GET | `/v3/payments/{id}/pixQrCode` | Recupera o QR Code Pix de uma cobrança pelo ID. | não |
| `asaasfy payments receive-in-cash` | POST | `/v3/payments/{id}/receiveInCash` | Marca uma cobrança como recebida em dinheiro quando o pagamento ocorreu fora do processamento financeiro do Asaas. | sim |
| `asaasfy payments undo-received-in-cash` | POST | `/v3/payments/{id}/undoReceivedInCash` | Desfaz a confirmação manual de recebimento em dinheiro de uma cobrança pelo ID. | sim |
| `asaasfy payments simulate` | POST | `/v3/payments/simulate` | Simula condições de venda com base no valor, na quantidade de parcelas e nas formas de pagamento informadas. | não |
| `asaasfy payments limits-get` | GET | `/v3/payments/limits` | Recupera os limites aplicáveis à criação de cobranças na conta. | não |
| `asaasfy lean-payments create` | POST | `/v3/lean/payments` | Cria uma nova cobrança vinculada a um cliente e retorna os dados resumidos do recurso criado. | não |
| `asaasfy lean-payments list` | GET | `/v3/lean/payments` | Lista as cobranças da conta conforme os filtros informados e retorna dados resumidos de cada registro. | não |
| `asaasfy lean-payments create-with-credit-card` | POST | `/v3/lean/payments/` | Cria uma cobrança com cartão de crédito e retorna os dados resumidos do recurso criado. | sim |
| `asaasfy lean-payments capture-authorized` | POST | `/v3/lean/payments/{id}/captureAuthorizedPayment` | Captura o valor de uma cobrança de cartão de crédito criada com pré-autorização e retorna os dados resumidos da cobrança. | sim |
| `asaasfy lean-payments get` | GET | `/v3/lean/payments/{id}` | Recupera os dados resumidos de uma cobrança pelo ID. | não |
| `asaasfy lean-payments update` | PUT | `/v3/lean/payments/{id}` | Atualiza os dados de uma cobrança existente e retorna os dados resumidos após a alteração. | não |
| `asaasfy lean-payments delete` | DELETE | `/v3/lean/payments/{id}` | Remove uma cobrança existente pelo ID. | sim |
| `asaasfy lean-payments restore` | POST | `/v3/lean/payments/{id}/restore` | Restaura uma cobrança previamente removida e retorna os dados resumidos após a restauração. | não |
| `asaasfy lean-payments receive-in-cash` | POST | `/v3/lean/payments/{id}/receiveInCash` | Marca uma cobrança como recebida em dinheiro e retorna os dados resumidos após a confirmação. | sim |
| `asaasfy lean-payments undo-received-in-cash` | POST | `/v3/lean/payments/{id}/undoReceivedInCash` | Desfaz a confirmação manual de recebimento em dinheiro de uma cobrança e retorna os dados resumidos após a reversão. | sim |
| `asaasfy payment-documents create` | POST | `/v3/payments/{id}/documents` | Anexa um documento a uma cobrança existente. | não |
| `asaasfy payment-documents list` | GET | `/v3/payments/{id}/documents` | Lista os documentos vinculados a uma cobrança. | não |
| `asaasfy payment-documents update` | PUT | `/v3/payments/{id}/documents/{documentId}` | Atualiza as definições de um documento já vinculado a uma cobrança. | não |
| `asaasfy payment-documents get` | GET | `/v3/payments/{id}/documents/{documentId}` | Recupera os dados de um documento específico vinculado a uma cobrança. | não |
| `asaasfy payment-documents delete` | DELETE | `/v3/payments/{id}/documents/{documentId}` | Exclui um documento vinculado a uma cobrança. | sim |
| `asaasfy installments create` | POST | `/v3/installments` | Cria um parcelamento para um cliente no Asaas. | não |
| `asaasfy installments list` | GET | `/v3/installments` | Lista os parcelamentos cadastrados na conta. | não |
| `asaasfy installments create-with-credit-card` | POST | `/v3/installments/` | Cria um parcelamento com cartão de crédito, informando os dados do cartão ou um `creditCardToken` na própria criação. | sim |
| `asaasfy installments get` | GET | `/v3/installments/{id}` | Recupera os dados de um parcelamento pelo ID. | não |
| `asaasfy installments delete` | DELETE | `/v3/installments/{id}` | Remove um parcelamento existente pelo ID. | sim |
| `asaasfy installments payments-list` | GET | `/v3/installments/{id}/payments` | Lista as cobranças vinculadas a um parcelamento, com opção de filtrar pelo status das cobranças. | não |
| `asaasfy installments payment-book-get` | GET | `/v3/installments/{id}/paymentBook` | Gera o carnê em PDF de um parcelamento, reunindo os boletos das cobranças vinculadas a ele. | não |
| `asaasfy installments splits-update` | PUT | `/v3/installments/{id}/splits` | Atualiza a configuração de Split das parcelas de um parcelamento existente. | sim |
| `asaasfy installments payments-delete` | DELETE | `/v3/installments/{id}/payments` | Remove as cobranças pendentes ou vencidas de um parcelamento. | sim |
| `asaasfy subscriptions create` | POST | `/v3/subscriptions` | Cria uma nova assinatura para gerar cobranças recorrentes conforme a periodicidade configurada. | não |
| `asaasfy subscriptions list` | GET | `/v3/subscriptions` | Lista as assinaturas cadastradas na conta conforme os filtros informados. | não |
| `asaasfy subscriptions create-with-credit-card` | POST | `/v3/subscriptions/` | Cria uma assinatura com cartão de crédito e valida o cartão informado para utilização nas cobranças recorrentes. | sim |
| `asaasfy subscriptions get` | GET | `/v3/subscriptions/{id}` | Recupera os dados atuais de uma assinatura pelo ID. | não |
| `asaasfy subscriptions update` | PUT | `/v3/subscriptions/{id}` | Atualiza as configurações de uma assinatura existente. | não |
| `asaasfy subscriptions delete` | DELETE | `/v3/subscriptions/{id}` | Remove uma assinatura existente e encerra a geração de novas cobranças da recorrência. | sim |
| `asaasfy subscriptions credit-card-update` | POST | `/v3/subscriptions/{id}/updateCreditCard` | Este endpoint atualiza o cartão de crédito da assinatura sem realizar a cobrança imediata. | não |
| `asaasfy subscriptions payments-list` | GET | `/v3/subscriptions/{id}/payments` | Lista as cobranças já geradas por uma assinatura. | não |
| `asaasfy subscriptions payment-book-get` | GET | `/v3/subscriptions/{id}/paymentBook` | Gera o carnê em PDF de uma assinatura. | não |
| `asaasfy subscriptions invoice-settings-create` | POST | `/v3/subscriptions/{id}/invoiceSettings` | Cria a configuração de emissão automática de NFS-e para uma assinatura. | não |
| `asaasfy subscriptions invoice-settings-get` | GET | `/v3/subscriptions/{id}/invoiceSettings` | Recupera a configuração de emissão automática de NFS-e vinculada a uma assinatura. | não |
| `asaasfy subscriptions invoice-settings-delete` | DELETE | `/v3/subscriptions/{id}/invoiceSettings` | Remove a configuração de emissão automática de NFS-e vinculada a uma assinatura. | sim |
| `asaasfy subscriptions invoice-settings-update` | PUT | `/v3/subscriptions/{id}/invoiceSettings` | Atualiza a configuração de emissão automática de NFS-e vinculada a uma assinatura. | não |
| `asaasfy subscriptions invoices-list` | GET | `/v3/subscriptions/{id}/invoices` | Lista as notas fiscais vinculadas às cobranças de uma assinatura conforme os filtros informados. | não |
| `asaasfy payment-links create` | POST | `/v3/paymentLinks` | Cria um Link de Pagamento para gerar cobranças a partir dos dados informados pelo pagador em uma página hospedada pelo Asaas. | não |
| `asaasfy payment-links list` | GET | `/v3/paymentLinks` | Lista os Links de Pagamento cadastrados na conta conforme os filtros informados. | não |
| `asaasfy payment-links update` | PUT | `/v3/paymentLinks/{id}` | Atualiza as configurações de um Link de Pagamento existente. | não |
| `asaasfy payment-links get` | GET | `/v3/paymentLinks/{id}` | Recupera os dados atuais de um Link de Pagamento pelo ID. | não |
| `asaasfy payment-links delete` | DELETE | `/v3/paymentLinks/{id}` | Remove um Link de Pagamento existente e impede novos pagamentos por esse link. | sim |
| `asaasfy payment-links restore` | POST | `/v3/paymentLinks/{id}/restore` | Restaura um Link de Pagamento removido pelo ID. | não |
| `asaasfy payment-links images-create` | POST | `/v3/paymentLinks/{id}/images` | Adiciona uma imagem a um Link de Pagamento existente. | não |
| `asaasfy payment-links images-list` | GET | `/v3/paymentLinks/{id}/images` | Lista as imagens vinculadas a um Link de Pagamento. | não |
| `asaasfy payment-links images-get` | GET | `/v3/paymentLinks/{paymentLinkId}/images/{imageId}` | Recupera uma imagem específica vinculada a um Link de Pagamento. | não |
| `asaasfy payment-links images-delete` | DELETE | `/v3/paymentLinks/{paymentLinkId}/images/{imageId}` | Remove uma imagem vinculada a um Link de Pagamento. | sim |
| `asaasfy payment-links images-set-main` | PUT | `/v3/paymentLinks/{paymentLinkId}/images/{imageId}/setAsMain` | Define uma imagem já vinculada a um Link de Pagamento como imagem principal. | não |
| `asaasfy checkouts create` | POST | `/v3/checkouts` | Cria um novo Checkout Asaas para disponibilizar uma página de pagamento hospedada pelo Asaas. | não |
| `asaasfy checkouts cancel` | POST | `/v3/checkouts/{id}/cancel` | Cancela um Checkout pelo ID. | sim |
| `asaasfy credit-card tokenize` | POST | `/v3/creditCard/tokenizeCreditCard` | Cria um token para reutilizar um cartão de crédito em transações futuras do mesmo cliente, sem realizar uma cobrança. | não |
| `asaasfy credit-card pre-authorization-config-update` | POST | `/v3/creditCard/preAuthorization/config` | Salva ou atualiza a quantidade de dias de validade das novas pré-autorizações de cartão de crédito da conta. | não |
| `asaasfy credit-card pre-authorization-config-get` | GET | `/v3/creditCard/preAuthorization/config` | Recupera a configuração vigente do prazo de expiração das pré-autorizações de cartão de crédito da conta. | não |
| `asaasfy anticipations get` | GET | `/v3/anticipations/{id}` | Recupera os dados atuais de uma antecipação pelo ID. | não |
| `asaasfy anticipations create` | POST | `/v3/anticipations` | Solicita a antecipação de recebíveis de uma cobrança ou parcelamento elegível. | sim |
| `asaasfy anticipations list` | GET | `/v3/anticipations` | Lista as antecipações da conta conforme os filtros informados. | não |
| `asaasfy anticipations simulate` | POST | `/v3/anticipations/simulate` | Simula as condições de antecipação de uma cobrança ou parcelamento antes da solicitação. | não |
| `asaasfy anticipations configurations-update` | PUT | `/v3/anticipations/configurations` | Ativa ou desativa a antecipação automática de recebíveis de cartão de crédito da conta. | sim |
| `asaasfy anticipations configurations-get` | GET | `/v3/anticipations/configurations` | Recupera a configuração atual da antecipação automática de recebíveis de cartão de crédito da conta. | não |
| `asaasfy anticipations limits-get` | GET | `/v3/anticipations/limits` | Recupera os limites vigentes para antecipação de recebíveis da conta. | não |
| `asaasfy anticipations cancel` | POST | `/v3/anticipations/{id}/cancel` | Cancela uma antecipação pelo ID. | sim |
| `asaasfy refunds list` | GET | `/v3/payments/{id}/refunds` | Lista os estornos vinculados a uma cobrança pelo ID. | não |
| `asaasfy refunds bank-slip-create` | POST | `/v3/payments/{id}/bankSlip/refund` | Inicia o estorno de uma cobrança paga por boleto. | sim |
| `asaasfy refunds installment-create` | POST | `/v3/installments/{id}/refund` | É possível estornar um parcelamento via cartão de crédito recebido ou confirmado. | sim |
| `asaasfy refunds lean-payment-create` | POST | `/v3/lean/payments/{id}/refund` | Estorna total ou parcialmente uma cobrança e retorna dados resumidos da operação. | sim |
| `asaasfy refunds payment-create` | POST | `/v3/payments/{id}/refund` | Estorna total ou parcialmente uma cobrança paga por cartão de crédito ou Pix. | sim |
| `asaasfy chargebacks dispute` | POST | `/v3/chargebacks/{id}/dispute` | Cria uma disputa para um chargeback elegível, enviando documentos que serão utilizados na análise da contestação. | não |
| `asaasfy chargebacks list` | GET | `/v3/chargebacks/` | Este método retorna uma lista paginada com todos os chargebacks para o(s) filtro(s) informado(s). | não |
| `asaasfy chargebacks get` | GET | `/v3/payments/{id}/chargeback` | Este endpoint recupera um chargeback específico a partir do ID de uma cobrança ou parcelamento. | não |
| `asaasfy splits paid-get` | GET | `/v3/payments/splits/paid/{id}` | Recupera os dados de um Split da categoria de Splits pagos da conta pelo ID. | não |
| `asaasfy splits paid-list` | GET | `/v3/payments/splits/paid` | Lista os Splits pagos da conta conforme os filtros informados. | não |
| `asaasfy splits received-get` | GET | `/v3/payments/splits/received/{id}` | Recupera os dados de um Split da categoria de Splits recebidos da conta pelo ID. | não |
| `asaasfy splits received-list` | GET | `/v3/payments/splits/received` | Lista os Splits recebidos da conta conforme os filtros informados. | não |
| `asaasfy escrow default-create` | POST | `/v3/accounts/escrow` | Cria ou atualiza a configuração padrão da Conta Escrow para as subcontas vinculadas à conta principal. | não |
| `asaasfy escrow finish` | POST | `/v3/escrow/{id}/finish` | Encerra manualmente uma garantia ativa da Conta Escrow pelo ID e libera o valor retido para o saldo disponível da subconta. | sim |
| `asaasfy escrow subaccount-update` | POST | `/v3/accounts/{id}/escrow` | Salva ou atualiza a configuração da Conta Escrow para uma subconta específica. | não |
| `asaasfy escrow subaccount-get` | GET | `/v3/accounts/{id}/escrow` | Recupera a configuração atual da Conta Escrow de uma subconta pelo ID. | não |
| `asaasfy escrow default-get` | GET | `/v3/accounts/escrow` | Recupera a configuração padrão atual da Conta Escrow para a estrutura de subcontas. | não |
| `asaasfy escrow payment-get` | GET | `/v3/payments/{id}/escrow` | Recupera a garantia da Conta Escrow associada a uma cobrança pelo ID. | não |
| `asaasfy notifications update` | PUT | `/v3/notifications/{id}` | Atualiza as configurações de uma notificação existente pelo ID. | não |
| `asaasfy notifications batch-update` | PUT | `/v3/notifications/batch` | É possível personalizar várias notificações, independente do canal de comunicação que utilizar (email, SMS e voz) e quem deve receber a notificação(você e/ou seu cliente) enviando qual o id do cliente e as notificações a serem atualizadas. | não |
| `asaasfy credit-bureau-report create` | POST | `/v3/creditBureauReport` | Realiza uma consulta de informações financeiras de uma pessoa física ou jurídica no Serasa Experian. | sim |
| `asaasfy credit-bureau-report list` | GET | `/v3/creditBureauReport` | Lista as **Consultas Serasa** realizadas pela conta conforme os filtros informados. | não |
| `asaasfy credit-bureau-report get` | GET | `/v3/creditBureauReport/{id}` | Recupera os dados de uma Consulta Serasa pelo ID. | não |
| `asaasfy payment-dunnings create` | POST | `/v3/paymentDunnings` | Solicita a criação de uma negativação vinculada a uma cobrança existente. | sim |
| `asaasfy payment-dunnings list` | GET | `/v3/paymentDunnings` | Lista as negativações da conta conforme os filtros informados. | não |
| `asaasfy payment-dunnings simulate` | POST | `/v3/paymentDunnings/simulate` | Simula uma negativação para uma cobrança existente. | não |
| `asaasfy payment-dunnings get` | GET | `/v3/paymentDunnings/{id}` | Recupera os dados de uma negativação pelo ID. | não |
| `asaasfy payment-dunnings history-list` | GET | `/v3/paymentDunnings/{id}/history` | Retorna uma lista paginada com os eventos que ocorreram desde do início da negativação da cobrança. | não |
| `asaasfy payment-dunnings partial-payments-list` | GET | `/v3/paymentDunnings/{id}/partialPayments` | Retorna uma lista paginada com os pagamentos recebidos por meio da renegociação da dívida. | não |
| `asaasfy payment-dunnings eligible-payments-list` | GET | `/v3/paymentDunnings/paymentsAvailableForDunning` | Retorna uma lista paginada de cobranças possíveis de negativação em conjunto com uma simulação de valores para cada tipo de negativação. | não |
| `asaasfy payment-dunnings documents-upload` | POST | `/v3/paymentDunnings/{id}/documents` | Permite o reenvio dos documentos de uma negativação em caso de negação. | não |
| `asaasfy payment-dunnings cancel` | POST | `/v3/paymentDunnings/{id}/cancel` | Permite o cancelamento de uma negativação. | sim |
| `asaasfy invoices create` | POST | `/v3/invoices` | Cria uma Nota Fiscal de Serviço (NFS-e) e agenda sua emissão para a data informada em `effectiveDate`. | não |
| `asaasfy invoices list` | GET | `/v3/invoices` | Lista as notas fiscais cadastradas na conta conforme os filtros informados. | não |
| `asaasfy invoices update` | PUT | `/v3/invoices/{id}` | Atualiza os dados de uma Nota Fiscal de Serviço (NFS-e) ainda não emitida. | não |
| `asaasfy invoices get` | GET | `/v3/invoices/{id}` | Recupera os dados de uma Nota Fiscal de Serviço (NFS-e) pelo ID. | não |
| `asaasfy invoices authorize` | POST | `/v3/invoices/{id}/authorize` | Antecipa o processamento de emissão de uma Nota Fiscal de Serviço (NFS-e) já agendada. | não |
| `asaasfy invoices cancel` | POST | `/v3/invoices/{id}/cancel` | Solicita o cancelamento de uma Nota Fiscal de Serviço (NFS-e). | sim |
| `asaasfy fiscal-info municipal-options-list` | GET | `/v3/fiscalInfo/municipalOptions` | Recupera as exigências fiscais do município vinculado ao CNPJ da conta para emissão de Nota Fiscal de Serviço (NFS-e). | não |
| `asaasfy fiscal-info update` | POST | `/v3/fiscalInfo/` | Cria ou atualiza as informações fiscais da conta utilizadas na emissão de Nota Fiscal de Serviço (NFS-e). | não |
| `asaasfy fiscal-info get` | GET | `/v3/fiscalInfo/` | Recupera as informações fiscais atualmente cadastradas na conta. | não |
| `asaasfy fiscal-info services-list` | GET | `/v3/fiscalInfo/services` | Lista, de forma paginada, os serviços municipais disponíveis para emissão de Nota Fiscal de Serviço (NFS-e). | não |
| `asaasfy fiscal-info nbs-codes-list` | GET | `/v3/fiscalInfo/nbsCodes` | Listagem dos possíveis códigos NBS (Nomenclatura Brasileira de Serviços) | não |
| `asaasfy fiscal-info national-portal-update` | POST | `/v3/fiscalInfo/nationalPortal` | Aqui é possível habilitar ou desabilitar o uso do portal nacional como emissor de notas fiscais. | não |
| `asaasfy fiscal-info federal-service-codes-list` | GET | `/v3/fiscalInfo/federalServiceCodes` | Lista, de forma paginada, os códigos de serviços federais disponíveis. | não |
| `asaasfy fiscal-info operation-indicator-codes-list` | GET | `/v3/fiscalInfo/operationIndicatorCodes` | Lista, de forma paginada, os códigos de indicadores de operação disponíveis. | não |
| `asaasfy fiscal-info tax-classification-codes-list` | GET | `/v3/fiscalInfo/taxClassificationCodes` | Lista, de forma paginada, os códigos de classificações tributárias disponíveis. | não |
| `asaasfy fiscal-info tax-situation-codes-list` | GET | `/v3/fiscalInfo/taxSituationCodes` | Lista, de forma paginada, os códigos de situações tributárias disponíveis. | não |
| `asaasfy pix address-keys-create` | POST | `/v3/pix/addressKeys` | Cria uma nova chave Pix aleatória (EVP) na conta Asaas. | não |
| `asaasfy pix address-keys-list` | GET | `/v3/pix/addressKeys` | Lista, de forma paginada, as chaves Pix vinculadas à conta autenticada. | não |
| `asaasfy pix address-keys-get` | GET | `/v3/pix/addressKeys/{id}` | Recupera os dados de uma chave Pix pelo ID. | não |
| `asaasfy pix address-keys-delete` | DELETE | `/v3/pix/addressKeys/{id}` | Remove uma chave Pix pelo ID. | sim |
| `asaasfy pix static-qr-code-create` | POST | `/v3/pix/qrCodes/static` | Cria um QR Code Pix estático vinculado à chave informada. | não |
| `asaasfy pix static-qr-code-delete` | DELETE | `/v3/pix/qrCodes/static/{id}` | Remove um QR Code Pix estático pelo ID. | sim |
| `asaasfy pix token-bucket-get` | GET | `/v3/pix/tokenBucket/addressKey` | Recupera o saldo de fichas disponível no Token Bucket utilizado nas consultas externas de chaves Pix. | não |
| `asaasfy pix external-key-get` | GET | `/v3/pix/addressKeys/external` | Consulta a titularidade de uma chave Pix externa. | não |
| `asaasfy pix-transactions pay-qr-code` | POST | `/v3/pix/qrCodes/pay` | Paga um QR Code Pix utilizando o saldo disponível na conta Asaas. | sim |
| `asaasfy pix-transactions decode-qr-code` | POST | `/v3/pix/qrCodes/decode` | Decodifica um QR Code Pix para pagamento e retorna os dados da operação antes da efetivação. | não |
| `asaasfy pix-transactions get` | GET | `/v3/pix/transactions/{id}` | Recupera os dados e o estado atual de uma transação Pix pelo ID. | não |
| `asaasfy pix-transactions list` | GET | `/v3/pix/transactions` | Lista, de forma paginada, as transações Pix da conta conforme os filtros informados. | não |
| `asaasfy pix-transactions cancel` | POST | `/v3/pix/transactions/{id}/cancel` | Cancela uma transação Pix agendada pelo ID. | sim |
| `asaasfy pix-automatic authorizations-create` | POST | `/v3/pix/automatic/authorizations` | Cria uma autorização de Pix Automático vinculada a um cliente e gera o QR Code imediato utilizado no primeiro pagamento e na obtenção do consentimento para os pagamentos recorrentes. | não |
| `asaasfy pix-automatic authorizations-list` | GET | `/v3/pix/automatic/authorizations` | Lista, de forma paginada, as autorizações de Pix Automático da conta conforme os filtros informados. | não |
| `asaasfy pix-automatic authorizations-get` | GET | `/v3/pix/automatic/authorizations/{id}` | Recupera os dados e o estado atual de uma autorização de Pix Automático pelo ID. | não |
| `asaasfy pix-automatic authorizations-delete` | DELETE | `/v3/pix/automatic/authorizations/{id}` | Cancela uma autorização ativa de Pix Automático pelo ID e encerra seu uso para novos pagamentos recorrentes. | sim |
| `asaasfy pix-automatic payment-instructions-list` | GET | `/v3/pix/automatic/paymentInstructions/{id}` | Recupera os dados e o estado atual de uma instrução de pagamento de Pix Automático pelo ID. | não |
| `asaasfy pix-automatic payment-instructions-get` | GET | `/v3/pix/automatic/paymentInstructions` | Lista as instruções de pagamento de Pix Automático conforme os filtros informados. | não |
| `asaasfy pix-automatic payment-instructions-retry` | POST | `/v3/pix/automatic/paymentInstructions/{id}/retries` | Cria uma nova instrução de pagamento para retentar o débito de uma cobrança de Pix Automático que não foi liquidada no vencimento. | sim |
| `asaasfy pix-recurring list` | GET | `/v3/pix/transactions/recurrings` | Lista, de forma paginada, as recorrências de transferências Pix configuradas na conta. | não |
| `asaasfy pix-recurring get` | GET | `/v3/pix/transactions/recurrings/{id}` | Recupera os dados e o estado atual de uma recorrência Pix pelo ID. | não |
| `asaasfy pix-recurring cancel` | POST | `/v3/pix/transactions/recurrings/{id}/cancel` | Cancela uma recorrência Pix pelo ID e interrompe as próximas transferências programadas dessa recorrência. | sim |
| `asaasfy pix-recurring items-list` | GET | `/v3/pix/transactions/recurrings/{id}/items` | Lista, de forma paginada, os itens vinculados a uma recorrência Pix. | não |
| `asaasfy pix-recurring items-cancel` | POST | `/v3/pix/transactions/recurrings/items/{id}/cancel` | Cancela um item específico de uma recorrência Pix pelo ID. | sim |
| `asaasfy transfers create` | POST | `/v3/transfers` | Cria uma transferência de saldo da conta Asaas para uma conta bancária externa ou para uma chave Pix. | sim |
| `asaasfy transfers list` | GET | `/v3/transfers` | Este método retorna uma lista paginada com todas as transferências para o filtro informado. | não |
| `asaasfy transfers create-to-asaas-account` | POST | `/v3/transfers/` | Cria uma transferência de saldo para outra conta Asaas vinculada, identificada pelo `walletId` de destino. | sim |
| `asaasfy transfers get` | GET | `/v3/transfers/{id}` | Recupera os dados e o estado atual de uma transferência pelo ID. | não |
| `asaasfy transfers cancel` | DELETE | `/v3/transfers/{id}/cancel` | Cancela uma transferência pelo ID, desde que ela ainda não tenha sido efetivada. | sim |
| `asaasfy bill create` | POST | `/v3/bill` | Cria um pagamento de conta a partir da linha digitável do boleto. | sim |
| `asaasfy bill list` | GET | `/v3/bill` | Lista, de forma paginada, os pagamentos de conta da conta Asaas conforme os filtros informados. | não |
| `asaasfy bill simulate` | POST | `/v3/bill/simulate` | Simula um pagamento de conta a partir da linha digitável ou do código de barras do boleto, sem criar a operação de pagamento. | não |
| `asaasfy bill get` | GET | `/v3/bill/{id}` | Recupera os dados e o estado atual de um pagamento de conta pelo ID. | não |
| `asaasfy bill cancel` | POST | `/v3/bill/{id}/cancel` | Permite o cancelamento do pagamento de conta. | sim |
| `asaasfy mobile-phone-recharges create` | POST | `/v3/mobilePhoneRecharges` | Solicita uma recarga de celular para o número e o valor informados. | sim |
| `asaasfy mobile-phone-recharges list` | GET | `/v3/mobilePhoneRecharges` | Lista, de forma paginada, as recargas de celular solicitadas pela conta Asaas. | não |
| `asaasfy mobile-phone-recharges get` | GET | `/v3/mobilePhoneRecharges/{id}` | Recupera os dados e o estado atual de uma recarga de celular pelo ID. | não |
| `asaasfy mobile-phone-recharges cancel` | POST | `/v3/mobilePhoneRecharges/{id}/cancel` | Permite o cancelamento da recarga de celular. | sim |
| `asaasfy mobile-phone-recharges provider-get` | GET | `/v3/mobilePhoneRecharges/{phoneNumber}/provider` | Identifica a operadora de um número de celular e retorna os valores disponíveis para recarga. | não |
| `asaasfy financial-transactions list` | GET | `/v3/financialTransactions` | Lista, de forma paginada, as movimentações financeiras registradas no extrato da conta Asaas. | não |
| `asaasfy finance balance-get` | GET | `/v3/finance/balance` | Recupera o saldo atual da conta Asaas. | não |
| `asaasfy finance payment-statistics-get` | GET | `/v3/finance/payment/statistics` | Retorna valores totais das cobranças da sua conta Asaas de acordo com os filtros informados. | não |
| `asaasfy finance split-statistics-get` | GET | `/v3/finance/split/statistics` | Recupera os valores consolidados de Split da conta Asaas. | não |
| `asaasfy my-account commercial-info-get` | GET | `/v3/myAccount/commercialInfo/` | Recupera os dados comerciais atualmente cadastrados na conta Asaas. | não |
| `asaasfy my-account commercial-info-update` | POST | `/v3/myAccount/commercialInfo/` | Atualiza os dados comerciais da conta Asaas. | não |
| `asaasfy my-account payment-checkout-config-update` | POST | `/v3/myAccount/paymentCheckoutConfig/` | Salva a configuração de identidade visual da Fatura Asaas, permitindo personalizar suas cores e o logotipo exibido ao pagador. | não |
| `asaasfy my-account payment-checkout-config-get` | GET | `/v3/myAccount/paymentCheckoutConfig/` | Recupera a configuração atual de personalização da fatura da conta Asaas. | não |
| `asaasfy my-account account-number-get` | GET | `/v3/myAccount/accountNumber` | Recupera a agência, o número e o dígito da própria conta Asaas. | não |
| `asaasfy my-account fees-get` | GET | `/v3/myAccount/fees/` | Recupera as taxas e condições comerciais aplicáveis à conta Asaas autenticada. | não |
| `asaasfy my-account status-get` | GET | `/v3/myAccount/status/` | Recupera a situação cadastral da conta Asaas autenticada, separando o estado dos dados comerciais, dados bancários, documentação e aprovação geral. | não |
| `asaasfy my-account wallet-id-get` | GET | `/v3/wallets/` | Recupera o `walletId` da conta Asaas autenticada. | não |
| `asaasfy my-account delete` | DELETE | `/v3/myAccount/` | Encerra definitivamente a subconta BaaS autenticada. | sim |
| `asaasfy my-account opening-permission-get` | GET | `/v3/myAccount/accountOpeningPermission/` | Retorna a situação da consulta mais recente ao BC Protege+. | não |
| `asaasfy my-account opening-permission-query` | POST | `/v3/myAccount/accountOpeningPermission/query` | Solicita uma nova consulta ao BC Protege+. | não |
| `asaasfy webhooks create` | POST | `/v3/webhooks` | Cria um novo Webhook na conta Asaas autenticada para enviar notificações dos eventos configurados à URL informada. | não |
| `asaasfy webhooks list` | GET | `/v3/webhooks` | Endpoint para listar todos os Webhooks cadastrados na sua conta. | não |
| `asaasfy webhooks get` | GET | `/v3/webhooks/{id}` | Este endpoint recupera um único webhook de acordo com o ID informado. | não |
| `asaasfy webhooks update` | PUT | `/v3/webhooks/{id}` | Utilize este endpoint para atualizar informações de um webhook já cadastrado. | não |
| `asaasfy webhooks delete` | DELETE | `/v3/webhooks/{id}` | Este endpoint remove um webhook. | sim |
| `asaasfy webhooks remove-backoff` | POST | `/v3/webhooks/{id}/removeBackoff` | Utilize este endpoint para remover a penalização de todos os webhooks penalizados de uma configuração. | não |
| `asaasfy subaccounts create` | POST | `/v3/accounts` | Cria uma nova subconta vinculada à conta-pai autenticada. | sim |
| `asaasfy subaccounts resend-activation-link` | POST | `/v3/accounts/{id}/resendActivationLink` | Reenvia o link de redefinição de senha da subconta não-BaaS. | não |
| `asaasfy subaccounts list` | GET | `/v3/accounts` | Lista as subcontas vinculadas à conta Asaas autenticada conforme os filtros informados. | não |
| `asaasfy subaccounts get` | GET | `/v3/accounts/{id}` | Recupera os dados de uma subconta vinculada à conta Asaas autenticada pelo ID. | não |
| `asaasfy subaccounts access-tokens-create` | POST | `/v3/accounts/{id}/accessTokens` | Cria uma nova chave de API para uma subconta vinculada à conta-pai autenticada. | não |
| `asaasfy subaccounts access-tokens-list` | GET | `/v3/accounts/{id}/accessTokens` | Lista as chaves de API de uma subconta pelo ID. | não |
| `asaasfy subaccounts access-tokens-update` | PUT | `/v3/accounts/{id}/accessTokens/{accessTokenId}` | Atualiza as configurações de uma chave de API existente de uma subconta pelo ID. | não |
| `asaasfy subaccounts access-tokens-delete` | DELETE | `/v3/accounts/{id}/accessTokens/{accessTokenId}` | Exclui definitivamente uma chave de API de uma subconta pelo ID. | sim |
| `asaasfy subaccounts delete` | DELETE | `/v3/accounts/{id}` | Encerra uma subconta não-BaaS. | sim |
| `asaasfy account-documents list` | GET | `/v3/myAccount/documents` | Lista os documentos necessários para a aprovação cadastral da conta autenticada e retorna o `onboardingUrl` quando o envio deve ocorrer pelo fluxo externo do Asaas. | não |
| `asaasfy account-documents upload` | POST | `/v3/myAccount/documents/{id}` | Envia um arquivo para um grupo de documentos da conta autenticada. | não |
| `asaasfy account-documents get` | GET | `/v3/myAccount/documents/files/{id}` | Recupera um arquivo de documento já enviado para a conta autenticada pelo ID. | não |
| `asaasfy account-documents update` | POST | `/v3/myAccount/documents/files/{id}` | Atualiza o arquivo de um documento já enviado para a conta autenticada pelo ID. | não |
| `asaasfy account-documents delete` | DELETE | `/v3/myAccount/documents/files/{id}` | Remove um arquivo de documento já enviado para a conta autenticada pelo ID. | sim |
| `asaasfy sandbox approve-account` | POST | `/v3/sandbox/myAccount/approve` | Este endpoint aprova a sua conta no ambiente sandbox. | não |
| `asaasfy sandbox confirm-payment` | POST | `/v3/sandbox/payment/{id}/confirm` | Esse endpoint confirma o pagamento de uma cobrança no ambiente sandbox. | sim |
| `asaasfy sandbox force-overdue` | POST | `/v3/sandbox/payment/{id}/overdue` | Esse endpoint força o vencimento de uma cobrança no ambiente sandbox. | não |
| `asaasfy sandbox confirm-payment-refund` | POST | `/v3/sandbox/payment/{id}/refund/confirm` | Esse endpoint confirma o estorno pendente de uma cobrança de boleto ou Pix no ambiente sandbox. | sim |
| `asaasfy sandbox fail-payment-refund` | POST | `/v3/sandbox/payment/{id}/refund/fail` | Esse endpoint simula a falha do estorno pendente de uma cobrança de boleto ou Pix no ambiente sandbox. | não |
| `asaasfy receivables contractual-effect-restrictions-get` | GET | `/v3/payments/{id}/contractualEffectRestrictions` | Recupera os efeitos de contrato que estão bloqueando a antecipação de uma cobrança pelo ID. | não |

## Aliases preservados

O Asaas publica algumas rotas em duas páginas. O catálogo mantém uma
operação canônica por rota (método e path) e registra o id antigo e o
command antigo em `aliases`, para que o histórico de quem já usa o
catálogo continue rastreável.

| Id antigo | Command antigo | Operação canônica |
| --- | --- | --- |
| `check-bc-protege-status` | `asaasfy my-account bc-protege-status` | `asaasfy my-account opening-permission-get` (`verificar-situacao-do-bc-protege`) |
| `confirm-refund` | `asaasfy sandbox confirm-refund` | `asaasfy sandbox confirm-payment-refund` (`confirmar-estorno`) |
| `fail-refund` | `asaasfy sandbox fail-refund` | `asaasfy sandbox fail-payment-refund` (`falhar-estorno`) |
| `request-new-bc-protege-query` | `asaasfy my-account bc-protege-query` | `asaasfy my-account opening-permission-query` (`solicitar-nova-consulta-ao-bc-protege`) |
