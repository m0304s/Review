pipeline {
  agent any

  parameters {
    string(name: 'GIT_REF', defaultValue: '', description: 'refs/heads/<branch>')
  }

  environment {
    DOCKER_IMAGE_NAME = "review/frontend-app"
    TEST_NETWORK     = "test-net"
    PROD_NETWORK     = "prod-net"
    TEST_PORT        = "8085"
    TEST_SSL_PORT    = "8445"
    PROD_PORT        = "80"
    PROD_SSL_PORT    = "443"
    TEST_CONTAINER   = "review-FE-test"
    PROD_CONTAINER   = "review-FE-prod"
    CERT_PATH        = "/etc/letsencrypt/live/i13e206.p.ssafy.io"
  }

  stages {
    stage('Determine Branch') {
      steps {
        script {
          env.ACTUAL_BRANCH = params.GIT_REF.replaceFirst(/^refs\/heads\//, '')
          echo "▶ Branch = ${env.ACTUAL_BRANCH}"

          // 🔥 추가: Jenkins Global 환경변수 확인
          echo "▶ API URL from Jenkins Global: ${env.VITE_API_BASE_URL}"
        }
      }
    }

    stage('Prepare Networks') {
      steps {
        sh """
          docker network create ${TEST_NETWORK} || true
          docker network create ${PROD_NETWORK} || true
        """
      }
    }

    stage('Deploy to Test Env') {
      when { expression { env.ACTUAL_BRANCH == 'develop-fe' } }
      steps {
        dir('frontend-repo') {
          script {
            def tag = "${DOCKER_IMAGE_NAME}:test-${BUILD_NUMBER}"
            echo "🐳 Building TEST image ${tag}"

            // 🔥 수정: Jenkins Global 환경변수를 Docker 빌드에 전달
            sh """
              docker build \\
                --build-arg ENV=test \\
                --build-arg VITE_API_BASE_URL="${env.VITE_API_BASE_URL}" \\
                -t ${tag} .
            """

            echo "🚀 Running TEST container ${TEST_CONTAINER}"
            sh """
              docker rm -f ${TEST_CONTAINER} || true
              docker run -d \\
                --name ${TEST_CONTAINER} \\
                --network ${TEST_NETWORK} \\
                -p ${TEST_PORT}:80 \\
                -p ${TEST_SSL_PORT}:443 \\
                -v ${CERT_PATH}/fullchain.pem:/etc/nginx/certs/fullchain.pem:ro \\
                -v ${CERT_PATH}/privkey.pem:/etc/nginx/certs/privkey.pem:ro \\
                ${tag}
            """
          }
        }
      }
    }

    stage('Deploy to Prod Env') {
      when { expression { env.ACTUAL_BRANCH == 'main-fe' } }
      steps {
        dir('frontend-repo') {
          script {
            def tag = "${DOCKER_IMAGE_NAME}:prod-${BUILD_NUMBER}"
            echo "🐳 Building PROD image ${tag}"

            // 🔥 수정: Jenkins Global 환경변수를 Docker 빌드에 전달
            sh """
              docker build \\
                --build-arg ENV=prod \\
                --build-arg VITE_API_BASE_URL="${env.VITE_API_BASE_URL}" \\
                -t ${tag} .
            """

            echo "🚀 Running PROD container ${PROD_CONTAINER}"
            sh """
              docker rm -f ${PROD_CONTAINER} || true
              docker run -d \\
                --name ${PROD_CONTAINER} \\
                --network ${PROD_NETWORK} \\
                -p ${PROD_PORT}:80 \\
                -p ${PROD_SSL_PORT}:443 \\
                -v ${CERT_PATH}/fullchain.pem:/etc/nginx/certs/fullchain.pem:ro \\
                -v ${CERT_PATH}/privkey.pem:/etc/nginx/certs/privkey.pem:ro \\
                ${tag}
            """
          }
        }
      }
    }
  }

  post {
    always {
      echo "📦 Frontend pipeline finished with status: ${currentBuild.currentResult}"
    }
  }
}
