pipeline {
    agent any

    environment {
        // 공통 환경 변수
        PROJECT_TYPE = ''
        FEATURE_BRANCH_NAME = ''
        IMAGE_TAG = '0.0.1'

        // Docker 이미지 이름
        BACKEND_DOCKER_IMAGE_NAME = 'review-be'
        FRONTEND_DOCKER_IMAGE_NAME = 'review-fe'
    }


    stages {
        stage('Parse Branch Name') {
            steps {
                script {
                    def branchName = env.BRANCH_NAME
                    echo "Current branch name: ${branchName}"

                    def featureMatcher = branchName =~ /^develop\/(back|front)\/feature-(.+)$/
                    def masterMatcher = branchName == 'master'

                    if (featureMatcher) {
                        env.PROJECT_TYPE = featureMatcher[0][1]
                        env.FEATURE_BRANCH_NAME = featureMatcher[0][2]
                        env.IMAGE_TAG = "${env.FEATURE_BRANCH_NAME}-${env.BUILD_NUMBER}"
                        echo "Parsed PROJECT_TYPE: ${env.PROJECT_TYPE}"
                        echo "Parsed FEATURE_BRANCH_NAME: ${env.FEATURE_BRANCH_NAME}"
                        echo "Generated IMAGE_TAG: ${env.IMAGE_TAG}"
                    } else if (masterMatcher) {
                        env.PROJECT_TYPE = 'all'
                        env.FEATURE_BRANCH_NAME = 'master'
                        env.IMAGE_TAG = "master-${env.BUILD_NUMBER}"
                        echo "Detected Master Branch. Building/Deploying all projects."
                        echo "Generated IMAGE_TAG: ${env.IMAGE_TAG}"
                    }
                    else {
                        error "Invalid branch name format: ${branchName}. Expected 'develop/(back|front)/feature:<feature-name>' or 'master'"
                    }
                }
            }
        }

        stage('Build Backend Docker Image and Test') {
            when {
                expression { env.PROJECT_TYPE == 'back' || env.PROJECT_TYPE == 'all' }
            }
            steps {
                echo "Building backend Docker image for branch: ${env.FEATURE_BRANCH_NAME}"
                dir('backend-repo') {
                    sh "docker build -t ${BACKEND_DOCKER_IMAGE_NAME}:${IMAGE_TAG} ."
                    echo "Starting backend services with docker-compose for testing/validation..."
                    sh "docker-compose up -d --build"
                    // 여기에 서비스 헬스체크 또는 테스트 로직 추가
                    // 예: sh "curl -f http://localhost:8080/health"
                    // sleep 10

                    echo "Tearing down backend services after test..."
                    sh "docker-compose down"
                }
            }
        }

        stage('Build Frontend Docker Image and Test') {
            when {
                expression { env.PROJECT_TYPE == 'front' || env.PROJECT_TYPE == 'all' }
            }
            steps {
                echo "Building frontend Docker image for branch: ${env.FEATURE_BRANCH_NAME}"
                dir('frontend-repo') {
                    sh "docker build -t ${FRONTEND_DOCKER_IMAGE_NAME}:${IMAGE_TAG} ."
                    echo "Starting frontend services with docker-compose for testing/validation..."
                    sh "docker-compose up -d --build"
                    // 여기에 서비스 헬스체크 또는 테스트 로직 추가
                    // 예: sh "curl -f http://localhost"
                    // sleep 5

                    echo "Tearing down frontend services after test..."
                    sh "docker-compose down"
                }
            }
        }

        stage('Deploy to Development Server') {
            // 빌드/테스트가 성공하면 바로 배포
            // master 브랜치도 이 스테이지를 통해 배포
            when {
                expression { env.PROJECT_TYPE == 'back' || env.PROJECT_TYPE == 'front' || env.PROJECT_TYPE == 'all' }
            }
            steps {
                script {
                    // 백엔드 또는 전체 배포가 필요한 경우
                    if (env.PROJECT_TYPE == 'back' || env.PROJECT_TYPE == 'all') {
                        echo "Deploying backend to development environment..."
                        dir('backend-repo') {
                            echo "Stopping existing backend services..."
                            sh "docker-compose down"
                            echo "Starting new backend services..."
                            sh "docker-compose up -d"
                        }
                        echo "Backend deployment complete for ${env.FEATURE_BRANCH_NAME}."
                    }

                    // 프론트엔드 또는 전체 배포가 필요한 경우
                    if (env.PROJECT_TYPE == 'front' || env.PROJECT_TYPE == 'all') {
                        echo "Deploying frontend to development environment..."
                        dir('frontend-repo') {
                            echo "Stopping existing frontend services..."
                            sh "docker-compose down"
                            echo "Starting new frontend services..."
                            sh "docker-compose up -d"
                        }
                        echo "Frontend deployment complete for ${env.FEATURE_BRANCH_NAME}."
                    }
                }
            }
        }
    }
}