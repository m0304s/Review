pipeline {
    agent any

    // environment {
    //     // DOCKER_REGISTRY = 'your-docker-registry' // 필요시 주석 해제
    // }

    when {
        anyOf {
            branch 'master'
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
            // 'when' 블록을 이곳으로 옮기고 'allOf'로 묶습니다.
            when {
                allOf {
                    branch 'develop-fe'
                    // 변경 사항이 있을 때만 실행하는 조건
                    expression {
                        // git diff 명령어는 checkout이 완료된 후에 실행되어야 정확합니다.
                        sh(script: "git diff --name-only HEAD~1 HEAD | grep -q 'frontend-repo/'", returnStatus: true) == 0
                    }
                }
            }
            steps {
                dir('frontend-repo') {
                    script {
                        echo "🚀 [Frontend] 'develop-fe' 브랜치의 프론트엔드 빌드를 시작합니다."
                        // ... (이하 동일)
                    }
                }
            }
        }

        stage('Build Backend') {
            // 'when' 블록을 이곳으로 옮기고 'allOf'로 묶습니다.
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
                        // ... (이하 동일)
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