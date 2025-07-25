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
                }
            }
        }
        stage('Build & Deploy Frontend (Develop)') {
            when { 
                allOf {
                    branch 'develop/front/**'
                    expression { env.FRONTEND_CHANGED == 'true' }
                }
            }
            steps {
                echo "프론트엔드 개발 브랜치 빌드 및 개발 서버 배포..."
                // dir('frontend-repo') { sh 'docker build ... && docker push ...' }
                // ssh 'user@dev-server' 'bash /scripts/deploy.sh frontend'
            }
        }
        stage('Build & Deploy Backend (Develop)') {
            when {
                allOf {
                    branch 'develop/back/**'
                    expression { env.BACKEND_CHANGED == 'true' }
                }
            }
            steps {
                echo "백엔드 개발 브랜치 빌드 및 개발 서버 배포..."
                // dir('backend-repo') { sh './gradlew build' }
                // dir('backend-repo') { sh 'docker build ... && docker push ...' }
                // ssh 'user@dev-server' 'bash /scripts/deploy.sh backend'
            }
        }
        stage('Deploy to Production (Master)') {
            when { branch 'master' }
            steps {
                echo "운영 서버에 배포합니다..."
                // ssh 'user@prod-server' 'bash /scripts/deploy.sh all'
            }
        }
    }
}