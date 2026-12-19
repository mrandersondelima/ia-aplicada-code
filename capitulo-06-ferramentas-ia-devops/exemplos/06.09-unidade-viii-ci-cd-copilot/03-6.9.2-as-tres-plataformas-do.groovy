pipeline {
  agent { docker { image 'node:22' } }
  options { timeout(time: 30, unit: 'MINUTES'); disableConcurrentBuilds() }
  stages {
    stage('Testes')    { steps { sh 'npm ci && npm run lint && npm test' } }
    stage('Segurança')  { steps { sh 'trivy fs --exit-code 1 --severity HIGH,CRITICAL .' } }
    stage('Aprovação')  { when { branch 'main' } steps { input message: 'Liberar produção?', submitter: 'sre' } }
    stage('Deploy')    { when { branch 'main' } steps { sh './deploy.sh production' } }
  }
  post { failure { echo 'Falhou: notificar equipe' } }
}
