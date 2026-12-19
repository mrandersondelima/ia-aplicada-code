Funcionalidade: Pagamento por Pix
  Cenário: Cliente paga com Pix dentro do prazo
    Dado que o cliente tem um pedido de R$ 120,00 pendente
    Quando ele escolhe Pix e paga o QR code em até 30 minutos
    Então o pedido muda para "Pago"
    E o cliente recebe um e-mail de confirmação
