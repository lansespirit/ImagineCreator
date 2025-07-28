# Kubernetes 部署指南

## 概述

本文档提供ImagineCreator在Kubernetes集群中的生产级部署指南，包括高可用性配置、资源管理、安全策略和监控集成。

## 前置要求

### 集群要求

- Kubernetes 1.28+
- kubectl 1.28+
- Helm 3.12+
- 最小节点: 3个（生产环境推荐5个）
- 每节点最小配置: 4 CPU, 8GB RAM

### 必需的Kubernetes组件

- **Ingress Controller**: NGINX或Traefik
- **存储类**: 支持动态卷供应（如AWS EBS、GCE PD）
- **DNS**: CoreDNS（通常默认安装）
- **Container Runtime**: containerd或Docker

### 验证集群状态

```bash
kubectl cluster-info
kubectl get nodes
kubectl get storageclass
```

## 部署架构

### 命名空间规划

```yaml
# 生产环境命名空间
- imagine-creator-prod # 主应用服务
- imagine-creator-infra # 基础设施服务
- imagine-creator-monitor # 监控组件
- imagine-creator-logging # 日志组件
```

### 服务部署拓扑

```mermaid
graph TB
    subgraph "K8s Cluster"
        subgraph "imagine-creator-prod"
            A[API Gateway] --> B[User Service]
            A --> C[Template Service]
            A --> D[AI Agent Service]
            A --> E[Generation Service]
        end

        subgraph "imagine-creator-infra"
            F[PostgreSQL Cluster]
            G[Redis Cluster]
            H[Kafka Cluster]
            I[MinIO]
        end

        subgraph "imagine-creator-monitor"
            J[Prometheus]
            K[Grafana]
            L[AlertManager]
        end
    end

    M[Load Balancer] --> A
    B --> F
    C --> F
    A --> G
    D --> H
    E --> H
```

## 基础设施服务部署

### PostgreSQL 高可用集群

#### 使用PostgreSQL Operator

```bash
# 安装PostgreSQL Operator
helm repo add postgres-operator-charts https://opensource.zalando.com/postgres-operator/charts/postgres-operator/
helm install postgres-operator postgres-operator-charts/postgres-operator -n imagine-creator-infra --create-namespace
```

#### PostgreSQL集群配置

```yaml
# postgresql-cluster.yaml
apiVersion: postgresql.cnpg.io/v1
kind: Cluster
metadata:
  name: postgres-cluster
  namespace: imagine-creator-infra
spec:
  instances: 3

  postgresql:
    parameters:
      max_connections: '200'
      shared_buffers: '256MB'
      effective_cache_size: '1GB'
      work_mem: '4MB'

  bootstrap:
    initdb:
      database: imagine_db
      owner: imagine_user
      secret:
        name: postgres-credentials

  storage:
    size: 100Gi
    storageClass: fast-ssd

  monitoring:
    enabled: true

  backup:
    retentionPolicy: '30d'
    barmanObjectStore:
      destinationPath: 's3://backup-bucket/postgres'
      s3Credentials:
        accessKeyId:
          name: s3-credentials
          key: ACCESS_KEY_ID
        secretAccessKey:
          name: s3-credentials
          key: SECRET_ACCESS_KEY
```

#### PostgreSQL密钥配置

```yaml
# postgres-secrets.yaml
apiVersion: v1
kind: Secret
metadata:
  name: postgres-credentials
  namespace: imagine-creator-infra
type: Opaque
data:
  username: aW1hZ2luZV91c2Vy # imagine_user (base64)
  password: <base64-encoded-password>
```

### Redis 集群部署

#### 使用Redis Operator

```bash
# 安装Redis Operator
helm repo add ot-helm https://ot-container-kit.github.io/helm-charts/
helm install redis-operator ot-helm/redis-operator -n imagine-creator-infra
```

#### Redis集群配置

```yaml
# redis-cluster.yaml
apiVersion: redis.redis.opstreelabs.in/v1beta1
kind: RedisCluster
metadata:
  name: redis-cluster
  namespace: imagine-creator-infra
spec:
  clusterSize: 6
  clusterVersion: v7
  persistenceEnabled: true

  redisExporter:
    enabled: true
    image: oliver006/redis_exporter:latest

  redisConfig:
    additionalRedisConfig: |
      maxmemory-policy allkeys-lru
      maxmemory 512mb

  storage:
    volumeClaimTemplate:
      spec:
        accessModes: ['ReadWriteOnce']
        storageClassName: fast-ssd
        resources:
          requests:
            storage: 10Gi

  securityContext:
    runAsUser: 1000
    runAsGroup: 1000
    fsGroup: 1000
```

### Kafka 集群部署

#### 使用Strimzi Kafka Operator

```bash
# 安装Strimzi Operator
helm repo add strimzi https://strimzi.io/charts/
helm install strimzi-kafka-operator strimzi/strimzi-kafka-operator -n imagine-creator-infra
```

#### Kafka集群配置

```yaml
# kafka-cluster.yaml
apiVersion: kafka.strimzi.io/v1beta2
kind: Kafka
metadata:
  name: kafka-cluster
  namespace: imagine-creator-infra
spec:
  kafka:
    version: 3.6.0
    replicas: 3
    listeners:
      - name: plain
        port: 9092
        type: internal
        tls: false
      - name: tls
        port: 9093
        type: internal
        tls: true

    config:
      offsets.topic.replication.factor: 3
      transaction.state.log.replication.factor: 3
      transaction.state.log.min.isr: 2
      default.replication.factor: 3
      min.insync.replicas: 2
      inter.broker.protocol.version: '3.6'

    storage:
      type: jbod
      volumes:
        - id: 0
          type: persistent-claim
          size: 50Gi
          class: fast-ssd

    resources:
      requests:
        memory: 2Gi
        cpu: 1000m
      limits:
        memory: 4Gi
        cpu: 2000m

    jvmOptions:
      -Xms: 1G
      -Xmx: 2G

    metrics:
      lowercaseOutputName: true

  zookeeper:
    replicas: 3
    storage:
      type: persistent-claim
      size: 10Gi
      class: fast-ssd

    resources:
      requests:
        memory: 1Gi
        cpu: 500m
      limits:
        memory: 2Gi
        cpu: 1000m

  entityOperator:
    topicOperator: {}
    userOperator: {}
```

## 应用服务部署

### ConfigMap 配置

```yaml
# app-config.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
  namespace: imagine-creator-prod
data:
  NODE_ENV: 'production'
  LOG_LEVEL: 'info'
  DB_HOST: 'postgres-cluster-rw.imagine-creator-infra.svc.cluster.local'
  DB_PORT: '5432'
  DB_NAME: 'imagine_db'
  REDIS_HOST: 'redis-cluster.imagine-creator-infra.svc.cluster.local'
  REDIS_PORT: '6379'
  KAFKA_BROKERS: 'kafka-cluster-kafka-bootstrap.imagine-creator-infra.svc.cluster.local:9092'
  MINIO_ENDPOINT: 'minio.imagine-creator-infra.svc.cluster.local:9000'
```

### Secret 配置

```yaml
# app-secrets.yaml
apiVersion: v1
kind: Secret
metadata:
  name: app-secrets
  namespace: imagine-creator-prod
type: Opaque
data:
  DB_USERNAME: <base64-encoded-username>
  DB_PASSWORD: <base64-encoded-password>
  JWT_SECRET: <base64-encoded-jwt-secret>
  JWT_REFRESH_SECRET: <base64-encoded-refresh-secret>
  MINIO_ROOT_USER: <base64-encoded-minio-user>
  MINIO_ROOT_PASSWORD: <base64-encoded-minio-password>
```

### API Gateway 部署

```yaml
# api-gateway-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-gateway
  namespace: imagine-creator-prod
  labels:
    app: api-gateway
    version: v1.0.0
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0

  selector:
    matchLabels:
      app: api-gateway

  template:
    metadata:
      labels:
        app: api-gateway
        version: v1.0.0
      annotations:
        prometheus.io/scrape: 'true'
        prometheus.io/port: '8090'
        prometheus.io/path: '/metrics'

    spec:
      serviceAccountName: api-gateway-sa

      containers:
        - name: api-gateway
          image: imagine-creator/api-gateway:v1.0.0
          ports:
            - containerPort: 8090
              name: http

          env:
            - name: PORT
              value: '8090'

          envFrom:
            - configMapRef:
                name: app-config
            - secretRef:
                name: app-secrets

          resources:
            requests:
              cpu: 500m
              memory: 1Gi
            limits:
              cpu: 1000m
              memory: 2Gi

          livenessProbe:
            httpGet:
              path: /health
              port: 8090
            initialDelaySeconds: 30
            periodSeconds: 10
            timeoutSeconds: 5
            failureThreshold: 3

          readinessProbe:
            httpGet:
              path: /ready
              port: 8090
            initialDelaySeconds: 5
            periodSeconds: 5
            timeoutSeconds: 3
            failureThreshold: 2

          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            runAsNonRoot: true
            runAsUser: 1000
            capabilities:
              drop:
                - ALL

          volumeMounts:
            - name: tmp
              mountPath: /tmp
            - name: logs
              mountPath: /app/logs

      volumes:
        - name: tmp
          emptyDir: {}
        - name: logs
          emptyDir: {}

      affinity:
        podAntiAffinity:
          preferredDuringSchedulingIgnoredDuringExecution:
            - weight: 100
              podAffinityTerm:
                labelSelector:
                  matchExpressions:
                    - key: app
                      operator: In
                      values: [api-gateway]
                topologyKey: kubernetes.io/hostname
```

### Service 配置

```yaml
# api-gateway-service.yaml
apiVersion: v1
kind: Service
metadata:
  name: api-gateway
  namespace: imagine-creator-prod
  labels:
    app: api-gateway
spec:
  selector:
    app: api-gateway
  ports:
    - name: http
      port: 8090
      targetPort: 8090
      protocol: TCP
  type: ClusterIP
```

### HorizontalPodAutoscaler

```yaml
# api-gateway-hpa.yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api-gateway-hpa
  namespace: imagine-creator-prod
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api-gateway
  minReplicas: 3
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
    - type: Resource
      resource:
        name: memory
        target:
          type: Utilization
          averageUtilization: 80
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 300
      policies:
        - type: Percent
          value: 10
          periodSeconds: 60
    scaleUp:
      stabilizationWindowSeconds: 60
      policies:
        - type: Percent
          value: 50
          periodSeconds: 30
```

## Ingress 配置

### NGINX Ingress

```yaml
# ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: imagine-creator-ingress
  namespace: imagine-creator-prod
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /
    nginx.ingress.kubernetes.io/ssl-redirect: 'true'
    nginx.ingress.kubernetes.io/force-ssl-redirect: 'true'
    nginx.ingress.kubernetes.io/proxy-body-size: '50m'
    nginx.ingress.kubernetes.io/rate-limit: '100'
    nginx.ingress.kubernetes.io/rate-limit-window: '1m'
    cert-manager.io/cluster-issuer: 'letsencrypt-prod'

spec:
  ingressClassName: nginx

  tls:
    - hosts:
        - api.imagecreator.com
        - app.imagecreator.com
      secretName: imagecreator-tls

  rules:
    - host: api.imagecreator.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: api-gateway
                port:
                  number: 8090

    - host: app.imagecreator.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web-app
                port:
                  number: 3000
```

## 安全配置

### ServiceAccount 和 RBAC

```yaml
# rbac.yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: api-gateway-sa
  namespace: imagine-creator-prod
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: api-gateway-role
  namespace: imagine-creator-prod
rules:
  - apiGroups: ['']
    resources: ['configmaps', 'secrets']
    verbs: ['get', 'list', 'watch']
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: api-gateway-rolebinding
  namespace: imagine-creator-prod
subjects:
  - kind: ServiceAccount
    name: api-gateway-sa
    namespace: imagine-creator-prod
roleRef:
  kind: Role
  name: api-gateway-role
  apiGroup: rbac.authorization.k8s.io
```

### NetworkPolicy

```yaml
# network-policy.yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-gateway-netpol
  namespace: imagine-creator-prod
spec:
  podSelector:
    matchLabels:
      app: api-gateway
  policyTypes:
    - Ingress
    - Egress

  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              name: ingress-nginx
      ports:
        - protocol: TCP
          port: 8090

  egress:
    - to:
        - namespaceSelector:
            matchLabels:
              name: imagine-creator-infra
      ports:
        - protocol: TCP
          port: 5432 # PostgreSQL
        - protocol: TCP
          port: 6379 # Redis
        - protocol: TCP
          port: 9092 # Kafka
    - to: [] # Allow DNS resolution
      ports:
        - protocol: UDP
          port: 53
```

### PodSecurityPolicy

```yaml
# pod-security-policy.yaml
apiVersion: policy/v1beta1
kind: PodSecurityPolicy
metadata:
  name: imagine-creator-psp
spec:
  privileged: false
  allowPrivilegeEscalation: false
  requiredDropCapabilities:
    - ALL
  volumes:
    - 'configMap'
    - 'emptyDir'
    - 'projected'
    - 'secret'
    - 'downwardAPI'
    - 'persistentVolumeClaim'
  runAsUser:
    rule: 'MustRunAsNonRoot'
  seLinux:
    rule: 'RunAsAny'
  fsGroup:
    rule: 'RunAsAny'
  readOnlyRootFilesystem: true
```

## 部署流程

### 1. 准备阶段

```bash
# 创建命名空间
kubectl create namespace imagine-creator-prod
kubectl create namespace imagine-creator-infra

# 创建密钥
kubectl apply -f secrets/
```

### 2. 基础设施部署

```bash
# 部署PostgreSQL集群
kubectl apply -f infrastructure/postgresql/

# 部署Redis集群
kubectl apply -f infrastructure/redis/

# 部署Kafka集群
kubectl apply -f infrastructure/kafka/

# 等待基础设施就绪
kubectl wait --for=condition=ready pod -l app=postgres-cluster -n imagine-creator-infra --timeout=300s
```

### 3. 应用服务部署

```bash
# 部署配置
kubectl apply -f config/

# 部署应用服务
kubectl apply -f services/

# 部署Ingress
kubectl apply -f ingress/
```

### 4. 验证部署

```bash
# 检查Pod状态
kubectl get pods -n imagine-creator-prod

# 检查服务状态
kubectl get svc -n imagine-creator-prod

# 测试API健康检查
kubectl port-forward svc/api-gateway 8090:8090 -n imagine-creator-prod
curl http://localhost:8090/health
```

## 升级策略

### 滚动升级

```bash
# 更新镜像版本
kubectl set image deployment/api-gateway api-gateway=imagine-creator/api-gateway:v1.1.0 -n imagine-creator-prod

# 监控升级过程
kubectl rollout status deployment/api-gateway -n imagine-creator-prod
```

### 蓝绿部署

```yaml
# blue-green-service.yaml
apiVersion: v1
kind: Service
metadata:
  name: api-gateway-active
  namespace: imagine-creator-prod
spec:
  selector:
    app: api-gateway
    version: blue # 或 green
  ports:
    - port: 8090
      targetPort: 8090
```

### 金丝雀部署

```yaml
# canary-deployment.yaml
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: api-gateway-rollout
  namespace: imagine-creator-prod
spec:
  replicas: 5
  strategy:
    canary:
      steps:
        - setWeight: 20
        - pause: { duration: 10m }
        - setWeight: 40
        - pause: { duration: 10m }
        - setWeight: 60
        - pause: { duration: 10m }
        - setWeight: 80
        - pause: { duration: 10m }
  selector:
    matchLabels:
      app: api-gateway
  template:
    # ... pod template
```

## 监控和日志

### Prometheus 配置

```yaml
# prometheus-config.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: prometheus-config
  namespace: imagine-creator-monitor
data:
  prometheus.yml: |
    global:
      scrape_interval: 15s
      evaluation_interval: 15s
      
    scrape_configs:
    - job_name: 'kubernetes-pods'
      kubernetes_sd_configs:
      - role: pod
        namespaces:
          names:
          - imagine-creator-prod
      relabel_configs:
      - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_scrape]
        action: keep
        regex: true
```

### Grafana Dashboard

```json
{
  "dashboard": {
    "title": "ImagineCreator Microservices",
    "panels": [
      {
        "title": "Request Rate",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(http_requests_total[5m])",
            "legendFormat": "{{service}}"
          }
        ]
      }
    ]
  }
}
```

## 故障排除

### 常见问题诊断

#### Pod启动失败

```bash
# 查看Pod状态
kubectl describe pod <pod-name> -n imagine-creator-prod

# 查看容器日志
kubectl logs <pod-name> -c <container-name> -n imagine-creator-prod

# 进入容器调试
kubectl exec -it <pod-name> -n imagine-creator-prod -- /bin/sh
```

#### 服务连接问题

```bash
# 测试DNS解析
kubectl run debug --image=busybox -it --rm --restart=Never -- nslookup postgres-cluster.imagine-creator-infra.svc.cluster.local

# 测试端口连通性
kubectl run debug --image=busybox -it --rm --restart=Never -- telnet postgres-cluster.imagine-creator-infra.svc.cluster.local 5432
```

#### 资源不足

```bash
# 查看节点资源使用情况
kubectl top nodes

# 查看Pod资源使用情况
kubectl top pods -n imagine-creator-prod

# 调整资源限制
kubectl patch deployment api-gateway -n imagine-creator-prod -p '{"spec":{"template":{"spec":{"containers":[{"name":"api-gateway","resources":{"limits":{"cpu":"2000m","memory":"4Gi"}}}]}}}}'
```

## 下一步

- [CI/CD流水线配置](./ci-cd-pipeline.md) - 自动化部署流程
- [监控系统配置](./monitoring-setup.md) - 完整的监控解决方案
- [安全加固指南](./security-hardening.md) - 生产环境安全配置
- [备份与恢复](./backup-restore.md) - 数据保护策略

---

**相关资源**:

- [Kubernetes官方文档](https://kubernetes.io/docs/)
- [Helm Charts最佳实践](https://helm.sh/docs/chart_best_practices/)
- [Prometheus Operator指南](https://prometheus-operator.dev/)
