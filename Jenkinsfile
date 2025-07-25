pipeline {
    agent any

    environment {
        // 공통 환경 변수
        PROJECT_TYPE = ''
        IMAGE_TAG = ''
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
                    def branch = env.BRANCH_NAME
                    echo "Current branch: ${branch}"

                    if (branch == 'master') {
                        env.PROJECT_TYPE = 'all'
                    }
                    else if (branch.startsWith('dev/back/')) {
                        env.PROJECT_TYPE = 'back'
                    }
                    else if (branch.startsWith('dev/front/')) {
                        env.PROJECT_TYPE = 'front'
                    }
                    else {
                        error "Unsupported branch format: ${branch}"
                    }

                    env.IMAGE_TAG = "${branch.replace('/','-')}-${env.BUILD_NUMBER}"
                    echo "→ PROJECT_TYPE = ${env.PROJECT_TYPE}"
                    echo "→ IMAGE_TAG     = ${env.IMAGE_TAG}"
                }
            }
        }

        // 3단계: 백엔드 빌드 (백엔드 브랜치 또는 master 브랜치일 경우)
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

        // 4단계: 프론트엔드 빌드 (프론트엔드 브랜치 또는 master 브랜치일 경우)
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

        // 5단계: 배포 (master 또는 dev 브랜치일 경우)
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