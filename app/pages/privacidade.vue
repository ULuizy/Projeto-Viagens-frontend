<script setup lang="ts">
definePageMeta({ topBar: 'solid' })
useSeoMeta({
  title: 'Política de privacidade',
  description: 'Como o TripRoteiro coleta, usa e protege seus dados pessoais, conforme a LGPD.',
})
</script>

<template>
  <!--
    MODELO: revise com assessoria jurídica e preencha os trechos marcados antes de publicar nas lojas.
    A URL desta página (ex.: https://seudominio.com.br/privacidade) é exigida pela Google Play e pela App Store.
  -->
  <AccountLegalPage title="Política de privacidade" updated-at="03/12/2026">
    <p>
      Esta política explica como <mark>[NOME DA EMPRESA / CNPJ]</mark> (“nós”) trata os dados pessoais de quem usa o
      TripRoteiro, em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD).
    </p>

    <h2>Dados que coletamos</h2>
    <ul>
      <li><strong>Conta:</strong> nome de usuário, e-mail e senha (armazenada de forma criptografada, sem acesso em texto puro).</li>
      <li><strong>Login com Google (opcional):</strong> recebemos do Google apenas o identificador da conta e o e-mail verificado. Não recebemos sua senha do Google nem guardamos os tokens dele.</li>
      <li><strong>Foto de perfil (opcional):</strong> se você enviar uma foto, guardamos uma versão reduzida dela (sem os dados de localização e da câmera que a imagem original possa conter). Ela é apagada quando você a remove ou exclui sua conta.</li>
      <li><strong>Viagens:</strong> origem, destino, datas, número de viajantes, orçamento, preferências e roteiros que você cria.</li>
      <li><strong>Dados técnicos:</strong> registros de acesso necessários à segurança e ao funcionamento do serviço.</li>
    </ul>
    <p>Não coletamos localização nem contatos do seu aparelho, não recebemos nem guardamos dados de cartão e não coletamos dados sensíveis, e não usamos rastreamento publicitário.</p>

    <h2>Para que usamos</h2>
    <ul>
      <li>Criar e manter sua conta e autenticar seu acesso;</li>
      <li>Enviar e-mails de confirmação e de recuperação de senha;</li>
      <li>Processar pagamentos de planos e cumprir obrigações fiscais;</li>
      <li>Pesquisar opções de viagem e montar seus roteiros e orçamentos;</li>
      <li>Garantir a segurança, prevenir fraudes e cumprir obrigações legais.</li>
    </ul>
    <p>Bases legais: execução de contrato (art. 7º, V), legítimo interesse (art. 7º, IX) e cumprimento de obrigação legal (art. 7º, II).</p>

    <h2>Compartilhamento</h2>
    <p>
      As pesquisas são feitas em fornecedores de viagem usando apenas os dados da viagem (cidades, datas e número de
      viajantes) — nunca seu nome ou e-mail. Ao clicar em “Reservar”, você é levado ao site do fornecedor, que tem sua
      própria política de privacidade. Podemos usar provedores de infraestrutura (hospedagem e envio de e-mails) sob contrato de confidencialidade.
    </p>

    <p>
      Se você criar um link para compartilhar um roteiro, qualquer pessoa com o link verá destino, datas, número de
      viajantes, itens e custo estimado — sem seu nome, e-mail, origem, orçamento ou observações. Você pode desativar o
      link a qualquer momento.
    </p>

    <p>
      Pagamentos são processados pelo Stripe, que recebe seu e-mail e os dados de pagamento informados na página dele. Nós
      guardamos apenas identificadores, valor, moeda, situação e datas. Esses registros podem ser mantidos após a exclusão da
      conta, sem vínculo com ela, para cumprir obrigações legais e fiscais.
    </p>

    <h2>Armazenamento e segurança</h2>
    <p>
      Os dados trafegam por conexão criptografada (HTTPS). No aplicativo, a credencial de sessão fica no armazenamento
      seguro do aparelho (Keychain no iOS, Keystore no Android). Mantemos os dados enquanto sua conta existir.
    </p>

    <h2>Seus direitos</h2>
    <p>
      Você pode acessar e corrigir seus dados e <strong>excluir sua conta a qualquer momento em “Conta → Excluir conta”</strong>,
      o que apaga permanentemente sua conta, viagens, pesquisas e roteiros. Para outros pedidos (portabilidade,
      informações sobre compartilhamento etc.), fale com nosso encarregado de dados: <mark>[E-MAIL DO ENCARREGADO/DPO]</mark>.
    </p>

    <h2>Crianças</h2>
    <p>O serviço não é destinado a menores de 18 anos sem supervisão dos responsáveis.</p>

    <h2>Alterações</h2>
    <p>Avisaremos no aplicativo sobre mudanças relevantes nesta política.</p>
  </AccountLegalPage>
</template>
