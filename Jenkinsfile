pipeline {
    agent any

    environment {
        // 공통 환경 변수
        PROJECT_TYPE = ''
        IMAGE_TAG = '' // Docker 이미지 태그로 사용될 고유 값 (Parse Branch Name에서 덮어쓰여짐)

        // Docker 이미지 이름
        BACKEND_DOCKER_IMAGE_NAME = 'review-be'
        FRONTEND_DOCKER_IMAGE_NAME = 'review-fe'

        BACKEND_CONTAINER_NAME = 'review-be-container'
        FRONTEND_CONTAINER_NAME = 'review-fe-container'
    }

    stages {
        stage('Parse Branch Name') {
            steps {
                script {
                    def branchName = env.BRANCH_NAME
                    echo "Current branch name: ${branchName}"

                    // 'dev/(back|front)/<아무_이름>' 형식 파싱
                    def featurePattern = ~/^dev\/(back|front)\/(.+)$/ // Groovy 정규식 리터럴 사용
                    def featureMatcher = branchName =~ featurePattern
                    def masterMatcher = branchName == 'master'

                    if (featureMatcher) {
                        // group(1)은 첫 번째 캡처 그룹 (back|front)
                        // group(2)는 두 번째 캡처 그룹 (.<아무_이름>)
                        env.PROJECT_TYPE = featureMatcher.group(1)
                        // 브랜치 이름을 이미지 태그로 사용하기 위해 슬래시를 하이픈으로 변환
                        def branchTagPart = branchName.replace('/', '-')
                        env.IMAGE_TAG = "${branchTagPart}-${env.BUILD_NUMBER}"

                        echo "Parsed PROJECT_TYPE: ${env.PROJECT_TYPE}"
                        echo "Generated IMAGE_TAG: ${env.IMAGE_TAG}"
                    } else if (masterMatcher) {
                        env.PROJECT_TYPE = 'all'
                        env.IMAGE_TAG = "master-${env.BUILD_NUMBER}"
                        echo "Detected Master Branch. Building/Deploying all projects."
                        echo "Generated IMAGE_TAG: ${env.IMAGE_TAG}"
                    }
                    else {
                        error "Invalid branch name format: ${branchName}. Expected 'dev/(back|front)/<branch-name>' or 'master'"
                    }
                }
            }
        }

        stage('Build Backend Docker Image and Test') {
            when {
                // 'back' 프로젝트 또는 'all' (master)이고, backend-repo 디렉토리에 변경이 있을 때만 실행
                expression { env.PROJECT_TYPE == 'back' || env.PROJECT_TYPE == 'all' }
                changeset "backend-repo/**"
            }
            steps {
                echo "Building backend Docker image for branch: ${env.BRANCH_NAME}"
                // dir('backend-repo') {
                //     sh "docker build -t ${BACKEND_DOCKER_IMAGE_NAME}:${IMAGE_TAG} ."

                //     echo "Starting backend container for testing/validation..."
                //     sh "docker rm -f ${BACKEND_CONTAINER_NAME}-test || true"
                //     // 새로 빌드된 이미지로 테스트 컨테이너 실행
                //     sh "docker run -d --name ${BACKEND_CONTAINER_NAME}-test -p 8080:8080 ${BACKEND_DOCKER_IMAGE_NAME}:${IMAGE_TAG}"

                //     // 서비스 헬스체크 또는 테스트 로직 추가
                //     // sh "curl -f http://localhost:8080/health"
                //     // sleep 10 // 서비스 구동 대기

                //     echo "Tearing down backend test container after test..."
                //     sh "docker stop ${BACKEND_CONTAINER_NAME}-test" // 컨테이너 중지
                //     sh "docker rm ${BACKEND_CONTAINER_NAME}-test"   // 컨테이너 삭제
                // }
            }
        }

        stage('Build Frontend Docker Image and Test') {
            when {
                // 'front' 프로젝트 또는 'all' (master)이고, frontend-repo 디렉토리에 변경이 있을 때만 실행
                expression { env.PROJECT_TYPE == 'front' || env.PROJECT_TYPE == 'all' }
                changeset "frontend-repo/**"
            }
            steps {
                echo "Building frontend Docker image for branch: ${env.BRANCH_NAME}"
                // dir('frontend-repo') {
                //     // Dockerfile을 사용하여 이미지 빌드
                //     sh "docker build -t ${FRONTEND_DOCKER_IMAGE_NAME}:${IMAGE_TAG} ."

                //     echo "Starting frontend container for testing/validation..."
                //     // 기존 테스트 컨테이너가 있다면 중지 및 삭제
                //     sh "docker rm -f ${FRONTEND_CONTAINER_NAME}-test || true"
                //     // 새로 빌드된 이미지로 테스트 컨테이너 실행
                //     sh "docker run -d --name ${FRONTEND_CONTAINER_NAME}-test -p 80:80 ${FRONTEND_DOCKER_IMAGE_NAME}:${IMAGE_TAG}"

                //     // 여기에 서비스 헬스체크 또는 테스트 로직 추가
                //     // 예: sh "curl -f http://localhost"
                //     // sleep 5 // 서비스 구동 대기 (필요하다면)

                //     echo "Tearing down frontend test container after test..."
                //     sh "docker stop ${FRONTEND_CONTAINER_NAME}-test"
                //     sh "docker rm ${FRONTEND_CONTAINER_NAME}-test"
                // }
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
                        // backend-repo에 변경사항이 있었거나 master 브랜치일 경우에만 배포
                        if (changeset("backend-repo/**") || env.PROJECT_TYPE == 'all') {
                            echo "Deploying backend to development environment..."
                            // 기존 백엔드 컨테이너 중지 및 삭제
                            echo "Stopping existing backend container (${BACKEND_CONTAINER_NAME})..."
                            // sh "docker stop ${BACKEND_CONTAINER_NAME} || true" // 실행 중이 아닐 때 오류 방지
                            // sh "docker rm ${BACKEND_CONTAINER_NAME} || true"    // 컨테이너가 없을 때 오류 방지

                            // 새로 빌드된 이미지로 백엔드 컨테이너 실행
                            echo "Starting new backend container (${BACKEND_CONTAINER_NAME}) with image ${BACKEND_DOCKER_IMAGE_NAME}:${IMAGE_TAG}..."
                            dir('backend-repo') { // Dockerfile이 있는 디렉토리로 이동
                                // sh "docker run -d --name ${BACKEND_CONTAINER_NAME} -p 8080:8080 ${BACKEND_DOCKER_IMAGE_NAME}:${IMAGE_TAG}"
                                // 필요한 경우 추가적인 docker run 옵션 (예: --env-file, --network) 추가
                            }
                            echo "Backend deployment complete for branch ${env.BRANCH_NAME}."
                        } else {
                            echo "No changes in backend-repo, skipping backend deployment."
                        }
                    }

                    // 프론트엔드 또는 전체 배포가 필요한 경우
                    if (env.PROJECT_TYPE == 'front' || env.PROJECT_TYPE == 'all') {
                        // frontend-repo에 변경사항이 있었거나 master 브랜치일 경우에만 배포
                        if (changeset("frontend-repo/**") || env.PROJECT_TYPE == 'all') {
                            echo "Deploying frontend to development environment..."
                            // 기존 프론트엔드 컨테이너 중지 및 삭제
                            echo "Stopping existing frontend container (${FRONTEND_CONTAINER_NAME})..."
                            // sh "docker stop ${FRONTEND_CONTAINER_NAME} || true"
                            // sh "docker rm ${FRONTEND_CONTAINER_NAME} || true"

                            // 새로 빌드된 이미지로 프론트엔드 컨테이너 실행
                            echo "Starting new frontend container (${FRONTEND_CONTAINER_NAME}) with image ${FRONTEND_DOCKER_IMAGE_NAME}:${IMAGE_TAG}..."
                            dir('frontend-repo') { // Dockerfile이 있는 디렉토리로 이동
                                // sh "docker run -d --name ${FRONTEND_CONTAINER_NAME} -p 80:80 ${FRONTEND_DOCKER_IMAGE_NAME}:${IMAGE_TAG}"
                                // 필요한 경우 추가적인 docker run 옵션 (예: --env-file, --network) 추가
                            }
                            echo "Frontend deployment complete for branch ${env.BRANCH_NAME}."
                        } else {
                            echo "No changes in frontend-repo, skipping frontend deployment."
                        }
                    }
                }
            }
        }
    }
}