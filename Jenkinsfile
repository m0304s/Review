pipeline {
    agent any

    environment {
        // DOCKER_REGISTRY = 'your-docker-registry'
        // DOCKER_CREDENTIALS_ID = 'dockerhub-credentials'
    }

    when {
        anyOf {
            branch 'develop-fe'
            branch 'develop-be'
        }
    }

    stages {
        stage('Checkout') {
            steps {
                echo "✅ [Checkout] '${env.BRANCH_NAME}' 브랜치의 소스 코드를 가져옵니다."
                checkout scm
            }
        }

        stage('Build Frontend') {
            when {
                branch 'develop-fe'
            }
            steps {
                // frontend-repo 디렉토리에 변경 사항이 있을 때만 아래 로직을 실행합니다.
                // 이렇게 하면 관련 없는 커밋으로 인한 불필요한 빌드를 방지할 수 있습니다.
                when(expression: { return sh(script: "git diff --name-only HEAD~1 HEAD | grep 'frontend-repo/'", returnStatus: true) == 0 }) {
                    dir('frontend-repo') {
                        script {
                            echo "🚀 [Frontend] 'develop-fe' 브랜치의 프론트엔드 빌드를 시작합니다."
                            def imageName = "${env.DOCKER_REGISTRY}/frontend-app-dev:${env.BUILD_NUMBER}"

                            echo "   - (실행 예정) pnpm install"
                            echo "   - (실행 예정) pnpm build"
                            echo "   - (실행 예정) Docker 이미지 빌드 및 푸시: ${imageName}"
                            
                            echo "✅ [Frontend] '${imageName}' 이미지 빌드 및 푸시 작업 흐름이 완료되었습니다."
                        }
                    }
                }
            }
        }

        // 'develop-be' 브랜치일 경우에만 이 스테이지를 실행합니다.
        stage('Build Backend') {
            when {
                branch 'develop-be'
            }
            steps {
                when(expression: { return sh(script: "git diff --name-only HEAD~1 HEAD | grep 'backend-repo/'", returnStatus: true) == 0 }) {
                    dir('backend-repo') {
                        script {
                            echo "🚀 [Backend] 'develop-be' 브랜치의 백엔드 빌드를 시작합니다."
                            def imageName = "${env.DOCKER_REGISTRY}/backend-app-dev:${env.BUILD_NUMBER}"

                            echo "   - (실행 예정) ./gradlew clean build"
                            echo "   - (실행 예정) Docker 이미지 빌드 및 푸시: ${imageName}"

                            echo "✅ [Backend] '${imageName}' 이미지 빌드 및 푸시 작업 흐름이 완료되었습니다."
                        }
                    }
                }
            }
        }
    }

    post {
        always {
            echo "🧹 [Post-Build] 파이프라인 실행 후 정리 작업을 수행합니다."
            cleanWs()
        }
    }
}
