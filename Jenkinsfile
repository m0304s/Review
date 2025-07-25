pipeline {
    agent any

    environment {
        // 공통 환경 변수
        DOCKER_REGISTRY = 'your-docker-registry' // Docker Hub ID 또는 레지스트리 주소
        BACKEND_DOCKER_IMAGE_NAME = 'review-be'
        FRONTEND_DOCKER_IMAGE_NAME = 'review-fe'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Parse Branch Name') {
            steps {
                script {
                    def branchName = env.BRANCH_NAME
                    echo "Current branch: ${branchName}"
                    
                    if (branchName.startsWith('dev/back/')) {
                        env.PROJECT_TYPE = 'skip'
                        echo "Feature branch detected - skipping build and deploy"
                        currentBuild.result = 'SUCCESS'
                        return
                    } else if (branchName.startsWith('dev/front/')) {
                        env.PROJECT_TYPE = 'skip'
                        echo "Feature branch detected - skipping build and deploy"
                        currentBuild.result = 'SUCCESS'
                        return
                    } else if (branchName == 'master') {
                        env.PROJECT_TYPE = 'all'
                        echo "Setting PROJECT_TYPE to 'all'"
                    } else if (branchName == 'develop') {
                        // develop 브랜치인 경우 마지막 커밋 메시지를 확인
                        def lastCommitMessage = sh(
                            script: 'git log -1 --pretty=format:"%s"',
                            returnStdout: true
                        ).trim()
                        echo "Last commit message: ${lastCommitMessage}"
                        
                        // 커밋 메시지에서 병합된 브랜치 정보 추출
                        if (lastCommitMessage.contains("Merge branch 'dev/back/") || 
                            lastCommitMessage.contains("dev/back/")) {
                            env.PROJECT_TYPE = 'back'
                            echo "Setting PROJECT_TYPE to 'back' (from develop merge)"
                        } else if (lastCommitMessage.contains("Merge branch 'dev/front/") || 
                                   lastCommitMessage.contains("dev/front/")) {
                            env.PROJECT_TYPE = 'front'
                            echo "Setting PROJECT_TYPE to 'front' (from develop merge)"
                        } else {
                            // 커밋 메시지로 판단할 수 없는 경우, 변경된 파일로 판단
                            def changedFiles = sh(
                                script: 'git diff --name-only HEAD~1 HEAD',
                                returnStdout: true
                            ).trim()
                            echo "Changed files: ${changedFiles}"
                            
                            def hasBackendChanges = changedFiles.contains('backend/') || 
                                                  changedFiles.contains('server/') ||
                                                  changedFiles.contains('api/')
                            def hasFrontendChanges = changedFiles.contains('frontend/') || 
                                                   changedFiles.contains('client/') ||
                                                   changedFiles.contains('web/')
                            
                            if (hasBackendChanges && hasFrontendChanges) {
                                env.PROJECT_TYPE = 'all'
                                echo "Setting PROJECT_TYPE to 'all' (both backend and frontend changes detected)"
                            } else if (hasBackendChanges) {
                                env.PROJECT_TYPE = 'back'
                                echo "Setting PROJECT_TYPE to 'back' (backend changes detected)"
                            } else if (hasFrontendChanges) {
                                env.PROJECT_TYPE = 'front'
                                echo "Setting PROJECT_TYPE to 'front' (frontend changes detected)"
                            } else {
                                env.PROJECT_TYPE = 'all'
                                echo "Setting PROJECT_TYPE to 'all' (default for develop branch)"
                            }
                        }
                    } else {
                        error "Unsupported branch format: ${branchName}. Expected 'dev/back/...', 'dev/front/...', 'develop', or 'master'"
                    }
                    
                    env.IMAGE_TAG = "${branchName.replace('/', '-')}-${env.BUILD_NUMBER}"
                    
                    echo "→ PROJECT_TYPE = ${env.PROJECT_TYPE}"
                    echo "→ IMAGE_TAG = ${env.IMAGE_TAG}"
                }
            }
        }

        stage('Build Backend') {
            when { 
                anyOf {
                    environment name: 'PROJECT_TYPE', value: 'back'
                    environment name: 'PROJECT_TYPE', value: 'all'
                }
            }
            steps {
                echo "Building backend Docker image..."
                echo "PROJECT_TYPE: ${env.PROJECT_TYPE}"
                echo "IMAGE_TAG: ${env.IMAGE_TAG}"
                // dir('backend-repo') { 
                //     sh "docker build -t ${env.DOCKER_REGISTRY}/${env.BACKEND_DOCKER_IMAGE_NAME}:${env.IMAGE_TAG} ."
                // }
            }
        }

        stage('Build Frontend') {
            when { 
                anyOf {
                    environment name: 'PROJECT_TYPE', value: 'front'
                    environment name: 'PROJECT_TYPE', value: 'all'
                }
            }
            steps {
                echo "Building frontend Docker image..."
                echo "PROJECT_TYPE: ${env.PROJECT_TYPE}"
                echo "IMAGE_TAG: ${env.IMAGE_TAG}"
                // dir('frontend-repo') { 
                //     sh "docker build -t ${env.DOCKER_REGISTRY}/${env.FRONTEND_DOCKER_IMAGE_NAME}:${env.IMAGE_TAG} ."
                // }
            }
        }

        // --- 배포 단계 ---

        // develop 브랜치에서 백엔드 변경사항 배포 (개발서버)
        stage('Deploy Backend to Development') {
            when {
                allOf {
                    environment name: 'PROJECT_TYPE', value: 'back'
                    environment name: 'BRANCH_NAME', value: 'develop'
                }
            }
            steps {
                echo "Deploying BACKEND service to Development Server..."
                echo "Using image tag: ${env.IMAGE_TAG}"
                // sh "ssh user@dev-server 'bash /scripts/deploy_backend.sh ${env.IMAGE_TAG}'"
            }
        }

        // develop 브랜치에서 프론트엔드 변경사항 배포 (개발서버)
        stage('Deploy Frontend to Development') {
            when {
                allOf {
                    environment name: 'PROJECT_TYPE', value: 'front'
                    environment name: 'BRANCH_NAME', value: 'develop'
                }
            }
            steps {
                echo "Deploying FRONTEND service to Development Server..."
                echo "Using image tag: ${env.IMAGE_TAG}"
                // sh "ssh user@dev-server 'bash /scripts/deploy_frontend.sh ${env.IMAGE_TAG}'"
            }
        }

        // develop 브랜치에서 전체 변경사항 배포 (개발서버) 또는 master에서 운영배포
        stage('Deploy All Services') {
            when {
                environment name: 'PROJECT_TYPE', value: 'all'
            }
            steps {
                script {
                    if (env.BRANCH_NAME == 'master') {
                        echo "Deploying ALL services to Production Server..."
                        echo "Using image tag: ${env.IMAGE_TAG}"
                        // sh "ssh user@prod-server 'bash /scripts/deploy.sh all ${env.IMAGE_TAG}'"
                    } else if (env.BRANCH_NAME == 'develop') {
                        echo "Deploying ALL services to Development Server..."
                        echo "Using image tag: ${env.IMAGE_TAG}"
                        // sh "ssh user@dev-server 'bash /scripts/deploy.sh all ${env.IMAGE_TAG}'"
                    }
                }
            }
        }
    }

    post {
        always {
            echo "Pipeline completed"
            echo "Final PROJECT_TYPE: ${env.PROJECT_TYPE}"
            echo "Final IMAGE_TAG: ${env.IMAGE_TAG}"
        }
        success {
            echo "Pipeline succeeded for ${env.PROJECT_TYPE} deployment"
        }
        failure {
            echo "Pipeline failed for branch: ${env.BRANCH_NAME}"
        }
    }
}