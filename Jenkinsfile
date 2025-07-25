pipeline {
    agent any

    environment {
        // 공통 환경 변수
        PROJECT_TYPE = ''
        IMAGE_TAG = ''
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
                    echo "Current branch name: ${branchName}"

                    def parts = branchName.split('/')

                    // 'dev/back/...' 또는 'dev/front/...' 형식인지 확인
                    if (parts.size() >= 3 && parts[0] == 'dev' && (parts[1] == 'back' || parts[1] == 'front')) {
                        env.PROJECT_TYPE = parts[1] // 'back' 또는 'front'
                        env.IMAGE_TAG = "${branchName.replace('/', '-')}-${env.BUILD_NUMBER}"
                        echo "Parsed PROJECT_TYPE: ${env.PROJECT_TYPE}"
                        echo "Generated IMAGE_TAG: ${env.IMAGE_TAG}"
                    } else if (branchName == 'master') {
                        env.PROJECT_TYPE = 'all' // master 브랜치는 양쪽 모두 빌드/배포
                        env.IMAGE_TAG = "master-${env.BUILD_NUMBER}"
                        echo "Detected Master Branch. Building/Deploying all projects."
                    } else {
                        // 지원하지 않는 브랜치 형식일 경우 빌드 실패 처리
                        error "Invalid branch name format: ${branchName}. Expected 'dev/(back|front)/<branch-name>' or 'master'"
                    }
                }
            }
        }

        stage('Build Backend') {
            when {
                expression { env.PROJECT_TYPE == 'back' || env.PROJECT_TYPE == 'all' }
            }
            steps {
                echo "Building backend Docker image..."
                // dir('backend-repo') {
                //     sh './gradlew build'
                //     sh "docker build -t ${DOCKER_REGISTRY}/${BACKEND_DOCKER_IMAGE_NAME}:${IMAGE_TAG} ."
                //     // sh "docker push ${DOCKER_REGISTRY}/${BACKEND_DOCKER_IMAGE_NAME}:${IMAGE_TAG}"
                // }
            }
        }

        stage('Build Frontend') {
            when {
                expression { env.PROJECT_TYPE == 'front' || env.PROJECT_TYPE == 'all' }
            }
            steps {
                echo "Building frontend Docker image..."
                // dir('frontend-repo') {
                //     sh "docker build -t ${DOCKER_REGISTRY}/${FRONTEND_DOCKER_IMAGE_NAME}:${IMAGE_TAG} ."
                //     // sh "docker push ${DOCKER_REGISTRY}/${FRONTEND_DOCKER_IMAGE_NAME}:${IMAGE_TAG}"
                // }
            }
        }

        stage('Deploy Server') {
            when {
                expression { env.PROJECT_TYPE != '' } // 'PROJECT_TYPE'이 설정되었을 때만 실행
            }
            steps {
                script {
                    // master 브랜치일 경우 전체 배포
                    if (env.PROJECT_TYPE == 'all') {
                        echo "Deploying ALL services to Production Server..."
                        // ssh 'user@prod-server' 'bash /scripts/deploy.sh all ${IMAGE_TAG}'
                    }
                    // 'back' 브랜치일 경우 백엔드만 배포
                    else if (env.PROJECT_TYPE == 'back') {
                        echo "Deploying BACKEND service to Development Server..."
                        // ssh 'user@dev-server' 'bash /scripts/deploy_backend.sh ${IMAGE_TAG}'
                    }
                    // 'front' 브랜치일 경우 프론트엔드만 배포
                    else if (env.PROJECT_TYPE == 'front') {
                        echo "Deploying FRONTEND service to Development Server..."
                        // ssh 'user@dev-server' 'bash /scripts/deploy_frontend.sh ${IMAGE_TAG}'
                    }
                }
            }
        }
    }
}