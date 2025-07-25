pipeline {
    agent any

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Check for Changes') {
            steps {
                script {
                    def changedFiles = sh(script: "git diff --name-only HEAD~1 HEAD", returnStdout: true).trim()
                    env.FRONTEND_CHANGED = changedFiles.contains('frontend-repo/') ? 'true' : 'false'
                    env.BACKEND_CHANGED = changedFiles.contains('backend-repo/') ? 'true' : 'false'
                    env.INFRA_CHANGED = changedFiles.contains('infra-repo/') ? 'true' : 'false'
                    
                    echo "Frontend 변경: ${env.FRONTEND_CHANGED}"
                    echo "Backend 변경: ${env.BACKEND_CHANGED}"
                    echo "Infrastructure 변경: ${env.INFRA_CHANGED}"
                }
            }
        }

        // 프론트엔드 빌드
        stage('Build Frontend') {
            when { expression { env.FRONTEND_CHANGED == 'true' } }
            steps {
                echo "프론트엔드 Docker 이미지를 빌드하고 푸시합니다..."
                // dir('frontend-repo') { ... }
            }
        }

        // 백엔드 빌드
        stage('Build Backend') {
            when { expression { env.BACKEND_CHANGED == 'true' } }
            steps {
                echo "백엔드 Docker 이미지를 빌드하고 푸시합니다..."
                // dir('backend-repo') { ... }
            }
        }

        // 인프라 변경 적용
        stage('Apply Infrastructure Changes') {
            when { expression { env.INFRA_CHANGED == 'true' } }
            steps {
                echo "인프라 변경사항을 적용합니다..."
                // dir('infra-repo') { ... }
            }
        }

        // 서버에 배포
        stage('Deploy to Server') {
            when {
                // master 브랜치 또는 develop/으로 시작하는 모든 브랜치일 경우 실행
                anyOf {
                    branch 'master'
                    branch 'develop/**'
                }
                // 프론트, 백엔드, 인프라 중 하나라도 변경되었을 때만 배포
                expression { env.FRONTEND_CHANGED == 'true' || env.BACKEND_CHANGED == 'true' || env.INFRA_CHANGED == 'true' }
            }
            steps {
                echo "서버에 애플리케이션을 배포합니다..."
                // ssh 'user@your-single-server' 'bash /scripts/deploy.sh ...'
            }
        }
    }
}