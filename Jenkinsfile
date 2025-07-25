pipeline {
    agent any

    // ─── GitLab Webhook Trigger 설정 ───────────────────────────────────
    triggers {
        // GitLab Push Hook: 푸시 이벤트만 받을 경우 triggerOnMergeRequest는 false 로
        gitlab(
            triggerOnPush: true,
            triggerOnMergeRequest: false,
            branchFilterType: 'All',          // 전체 브랜치 대상
            secretToken: 'YOUR_SECRET_TOKEN'  // ← 여기에 GitLab Webhook 설정 시 사용한 시크릿 토큰을 입력
        )
    }

    environment {
        DOCKER_REGISTRY = 'your-docker-registry' // 필요시 주석 해제
    }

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
            when {
                allOf {
                    branch 'develop-fe'
                    expression {
                        sh(
                            script: "git diff --name-only HEAD~1 HEAD | grep -q 'frontend-repo/'",
                            returnStatus: true
                        ) == 0
                    }
                }
            }
            steps {
                dir('frontend-repo') {
                    echo "🚀 [Frontend] 'develop-fe' 브랜치의 프론트엔드 빌드를 시작합니다."
                    // 예: sh 'npm ci && npm run build'
                }
            }
        }

        stage('Build Backend') {
            when {
                allOf {
                    branch 'develop-be'
                    expression {
                        sh(
                            script: "git diff --name-only HEAD~1 HEAD | grep -q 'backend-repo/'",
                            returnStatus: true
                        ) == 0
                    }
                }
            }
            steps {
                dir('backend-repo') {
                    echo "🚀 [Backend] 'develop-be' 브랜치의 백엔드 빌드를 시작합니다."
                    // 예: sh './gradlew build'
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
