pipeline {
    agent any //again

    stages {
        stage('Checkout') {
            steps {
                echo '📦 Pulling latest code from GitHub...'
                git branch: 'main', url: 'https://github.com/sut68/team13.git'
            }
        }

        stage('Build Docker Image') {
            steps {
                echo '🐳 Building Docker image for backend...'
                sh 'docker build -t sut_backend ./BackEnd'
            }
        }

        stage('Run Backend Container') {
            steps {
                echo '🚀 Running sut_backend container...'
                sh '''
                    docker stop sut_backend || true
                    docker rm sut_backend || true
                    docker run -d -p 8000:8000 --name sut_backend sut_backend
                '''
            }
        }
    }
}
