// Jenkinsfile
pipeline { // 👈 이 줄을 추가

    agent any

    // environment {
    //     // DOCKER_REGISTRY = 'your-docker-registry' // 필요시 주석 해제
    // }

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

        // 'Build Frontend' 스테이지
        stage('Build Frontend') {
            when {
                allOf {
                    branch 'develop-fe'
                    expression {
                        sh(script: "git diff --name-only HEAD~1 HEAD | grep -q 'frontend-repo/'", returnStatus: true) == 0
                    }
                }
            }
            steps {
                dir('frontend-repo') {
                    script {
                        echo "🚀 [Frontend] 'develop-fe' 브랜치의 프론트엔드 빌드를 시작합니다."
                    }
                }
            }
        }

        // 'Build Backend' 스테이지
        stage('Build Backend') {
            when {
                allOf {
                    branch 'develop-be'
                    expression {
                        sh(script: "git diff --name-only HEAD~1 HEAD | grep -q 'backend-repo/'", returnStatus: true) == 0
                    }
                }
            }
            steps {
                dir('backend-repo') {
                    script {
                        echo "🚀 [Backend] 'develop-be' 브랜치의 백엔드 빌드를 시작합니다."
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