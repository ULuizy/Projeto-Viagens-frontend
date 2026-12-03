<script setup lang="ts">
definePageMeta({ topBar: 'solid' })
useSeoMeta({
  title: 'Termos de uso',
  description: 'Condições de uso do TripRoteiro.',
})
</script>

<template>
  <!-- MODELO: revise com assessoria jurídica e preencha os trechos marcados antes de publicar. -->
  <AccountLegalPage title="Termos de uso" updated-at="03/12/2026">
    <p>
      Ao usar o TripRoteiro, oferecido por <mark>[NOME DA EMPRESA / CNPJ]</mark>, você concorda com estes termos.
    </p>

    <h2>O que o serviço faz</h2>
    <p>
      Ajudamos você a pesquisar e comparar opções de transporte, hospedagem, alimentação e passeios e a montar um
      roteiro com custos estimados. <strong>Não vendemos passagens nem fazemos reservas ou pagamentos</strong>: a compra é
      feita diretamente com o fornecedor, nas condições dele.
    </p>

    <h2>Preços e informações</h2>
    <ul>
      <li>Preços, disponibilidade e avaliações vêm dos fornecedores e podem mudar a qualquer momento.</li>
      <li>Valores do roteiro são <strong>estimativas</strong>; taxas e condições finais são definidas pelo fornecedor.</li>
      <li>Indicamos a fonte, a data da consulta e quando um valor é estimado ou de demonstração.</li>
      <li>Destacamos opções econômicas por critérios explícitos, mas <strong>não garantimos o menor preço do mercado</strong>.</li>
    </ul>

    <h2>Planos e limites</h2>
    <p>
      O plano gratuito e os pagos têm limites de uso para pesquisas, comparações de preço e pedidos à IA, informados em
      <NuxtLink to="/planos">Planos</NuxtLink>. Recursos marcados como “em desenvolvimento” não fazem parte da contratação.
    </p>

    <h2>Pagamento, renovação e cancelamento</h2>
    <p>
      O pagamento é processado pelo Stripe; não recebemos nem guardamos os dados do seu cartão. O Passe Viagem é um pagamento
      único, válido pelo prazo informado, sem renovação automática. O plano Agência é uma assinatura mensal renovada
      automaticamente até o cancelamento, feito a qualquer momento em <NuxtLink to="/planos">Planos</NuxtLink>; o acesso segue
      até o fim do período já pago. Se uma cobrança falhar, o acesso pode ser suspenso após o período de tolerância.
    </p>
    <p>
      Você pode desistir da compra em até 7 dias e receber o valor pago (art. 49 do Código de Defesa do Consumidor), pelo
      contato <mark>[E-MAIL DE CONTATO]</mark>. O reembolso total encerra o acesso correspondente. Excluir a conta cancela a
      assinatura, sem reembolso automático do período em curso.
    </p>

    <h2>Links de parceiros</h2>
    <p>Alguns links de reserva são de parceiros e podem gerar comissão para nós. Eles são identificados junto ao botão.</p>

    <h2>Roteiros compartilhados</h2>
    <p>Ao criar um link público, qualquer pessoa com ele vê o roteiro. Você pode desativá-lo a qualquer momento.</p>

    <h2>Sua conta</h2>
    <p>Você é responsável por manter sua senha em sigilo e pelas informações que cadastra. Pode excluir a conta a qualquer momento.</p>

    <h2>Uso adequado</h2>
    <p>É proibido usar o serviço para fins ilícitos, automatizar consultas em massa ou tentar acessar dados de outros usuários.</p>

    <h2>Limitação de responsabilidade</h2>
    <p>
      Não nos responsabilizamos por serviços prestados pelos fornecedores, cancelamentos, alterações de preço ou
      indisponibilidade de terceiros. Links para sites externos seguem os termos desses sites.
    </p>

    <h2>Contato e foro</h2>
    <p>Dúvidas: <mark>[E-MAIL DE CONTATO]</mark>. Fica eleito o foro de <mark>[CIDADE/UF]</mark>, observado o Código de Defesa do Consumidor.</p>
  </AccountLegalPage>
</template>
