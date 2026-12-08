pipeline {
    agent any

    options {
        ansiColor('xterm')
        disableConcurrentBuilds()
        // 文档约 800 页，完整构建本地约需 9 分钟
        timeout(time: 60, unit: 'MINUTES')
    }

    tools {
        nodejs 'NodeJS 26.14.0'
    }

    environment {
        PRJ_NAME = 'angular-isharkfly-com'
        // 根目录 package.json 属于 Angular 源码仓库，文档工具链是 .vitepress 下独立的 pnpm 项目
        //（.vitepress/package.json + pnpm-lock.yaml），所有 pnpm 命令都在该目录下执行（dir），
        // 这样 corepack 才会读取 .vitepress/package.json 的 packageManager 选用正确的 pnpm 版本
        DOCS_DIR = '.vitepress'
        // 显式指定 wrangler 配置文件。wrangler 在 .vitepress 下执行，所以路径相对 .vitepress
        WRANGLER_CONFIG = '../wrangler.jsonc'
        // 发布到线上的分支
        RELEASE_BRANCH = 'main'
        // Worker Preview 的自定义预览域名
        PREVIEW_DOMAIN = 'angular.sharkdat.com'
        // Cloudflare API Token（Jenkins Secret text 凭据，需要 Workers Scripts:Edit 权限）
        CLOUDFLARE_API_TOKEN = credentials('sharkdat-cloudflare-api-token')
        // Cloudflare Account ID（Secret text 凭据）。设置后 wrangler 不再调用 /memberships 查询账号，
        // 避免 token 缺少 Account 读取权限时报 "You may have incorrect permissions on your API token"
        CLOUDFLARE_ACCOUNT_ID = credentials('sharkdat-cloudflare-account-id')
        // 不让 wrangler 发送使用统计、不弹交互提示
        WRANGLER_SEND_METRICS = 'false'
        CI = 'true'
    }

    stages {
        stage('Configure') {
            steps {
                sh 'git config --global url."https://github.com/".insteadOf git://github.com/'
                sh '''
                    set -eu
                    corepack enable
                    node --version
                '''
                dir(env.DOCS_DIR) {
                    sh 'pnpm --version'
                }
            }
        }

        stage('Install') {
            steps {
                // 只安装文档工具链，不安装根目录 package.json 中的 Angular 源码依赖
                dir(env.DOCS_DIR) {
                    sh 'pnpm install --frozen-lockfile'
                }
            }
        }

        stage('Build') {
            steps {
                echo 'Build VitePress docs ...'
                // docs:build 先执行 scripts/generate.mjs 和 scripts/sync-zh.mjs，
                // 再以 16 GB 堆内存构建（默认堆内存及 8 GB 都会内存溢出）
                dir(env.DOCS_DIR) {
                    sh 'pnpm run docs:build'
                }
            }
        }

        stage('Deploy - CF') {
            steps {
                script {
                    withEnv([
                        'LANG=C.UTF-8',
                        'LC_ALL=C.UTF-8',
                        'NO_COLOR=1',
                        'TERM=dumb'
                    ]) { dir(env.DOCS_DIR) {
                        def wrangler = 'pnpm exec wrangler'

                        // 部署消息：显示在 Cloudflare 控制台 → Worker → Deployments
                        def shortSha = env.GIT_COMMIT ? env.GIT_COMMIT.take(7) : 'unknown'
                        def deployMsg = "Jenkins ${env.JOB_NAME} #${env.BUILD_NUMBER} (${shortSha})"

                        // Tag 构建：部署到 production 环境（wrangler.jsonc 中的 env.production）
                        if (env.TAG_NAME?.trim()) {
                            sh """
                                ${wrangler} deploy --config ${env.WRANGLER_CONFIG} --env production \
                                  --message '${deployMsg}' \
                                  --tag '${env.TAG_NAME}'
                            """
                            return
                        }

                        // main 分支：部署默认 Worker
                        if (env.BRANCH_NAME == env.RELEASE_BRANCH) {
                            sh """
                                ${wrangler} deploy --config ${env.WRANGLER_CONFIG} --env="" \
                                  --message '${deployMsg}' \
                                  --tag '${shortSha}'
                            """
                            return
                        }

                        // PR 或其他分支：创建/更新 Worker Preview，不影响线上流量
                        // 访问地址：https://<previewName>.angular.sharkdat.com
                        //          https://<previewName>-angular-isharkfly-com.huyuchengus.workers.dev
                        def branchArg = env.CHANGE_ID
                            ? "pr-${env.CHANGE_ID}"
                            : env.BRANCH_NAME

                        // 转成合法的 DNS 标签：小写、只含 a-z0-9-，并限制长度
                        // （<deployment-id>-<previewName> 也要放进一个 63 字符的子域名标签里）
                        def previewName = branchArg
                            .toLowerCase()
                            .replaceAll(/[^a-z0-9-]+/, '-')
                            .replaceAll(/^-+|-+$/, '')
                        previewName = previewName.take(40).replaceAll(/-+$/, '')

                        // 打印当前 token 所属账号，便于排查 "Worker does not yet exist"（通常是账号不对）
                        sh "${wrangler} whoami"

                        // Preview 挂在已有 Worker 下；首次构建时先 deploy 一次创建 Worker
                        def workerExists = sh(
                            script: "${wrangler} deployments list --config ${env.WRANGLER_CONFIG} --env=\"\" > /dev/null 2>&1",
                            returnStatus: true
                        ) == 0
                        if (!workerExists) {
                            echo "Worker ${env.PRJ_NAME} 尚不存在，先执行首次 deploy 创建 Worker ..."
                            sh """
                                ${wrangler} deploy --config ${env.WRANGLER_CONFIG} --env="" \
                                  --message 'Initial deploy: ${deployMsg}'
                            """
                        }

                        // 用新版 Previews（需要 wrangler >= 4.135.0），才会出现在自定义预览域名下。
                        // Jenkins 检出的是 detached HEAD，无法自动识别分支，所以必须显式传 --name。
                        sh """
                            ${wrangler} preview --config ${env.WRANGLER_CONFIG} --env="" \
                              --name '${previewName}' \
                              --message '${deployMsg}' \
                              --tag '${shortSha}'
                        """

                        echo "Preview URL: https://${previewName}.${env.PREVIEW_DOMAIN}"
                    } }
                }
            }
        }
    }

    post {
        always {
            script {
                env.BUILD_STARTED_AT = new Date(currentBuild.startTimeInMillis)
                    .format('yyyy-MM-dd HH:mm:ss z', TimeZone.getTimeZone('America/New_York'))

                env.BUILD_DURATION_TEXT = currentBuild.durationString

                emailext (
                    mimeType: 'text/html; charset=UTF-8',
                    subject: "Build ${currentBuild.currentResult}: Job '${env.JOB_NAME} [${env.BUILD_NUMBER}]'",
                    body: '${DEFAULT_CONTENT}',
                    from: 'postmaster@mail.sharkdat.com',
                    to: 'dev@sharkdat.com, dev@sharkdat.cn'
                )
            }
        }
    }
}
