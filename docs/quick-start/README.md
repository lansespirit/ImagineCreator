# ⚡ Quick Start Guide

_Get ImagineCreator running in 5 minutes_

## 🎯 One-Command Setup

```bash
# 🚀 Complete setup in one command
git clone https://github.com/your-org/imagine-creator.git && \
cd imagine-creator && \
npm install && \
npm run dev
```

**✅ Success Indicators:**

- Web App running at `http://localhost:3010`
- API Gateway responding at `http://localhost:8090/health`
- Docker containers show `healthy` status

---

## 📋 Prerequisites Checklist

**Required (Install First):**

```bash
node --version    # ✅ v18.0.0+ required
docker --version  # ✅ Docker Desktop running
git --version     # ✅ Any recent version
```

**System Requirements:**

- 💻 **RAM**: 8GB minimum (12GB recommended for full development)
- 💾 **Disk**: 5GB free space for dependencies and Docker images
- 🌐 **Network**: Internet access for package downloads

---

## 🎮 Interactive Setup

```mermaid
graph TD
    A[📥 Clone Repository] --> B[📦 Install Dependencies]
    B --> C[🐳 Start Docker Services]
    C --> D[🌐 Launch Applications]
    D --> E{✅ All Running?}
    E -->|Yes| F[🎉 Ready to Code!]
    E -->|No| G[🔧 Troubleshoot]
    G --> H[📖 Check Setup Guide]

    style A fill:#e1f5fe
    style F fill:#e8f5e8
    style G fill:#fff3e0
```

### Step 1: Clone Repository

```bash
git clone https://github.com/your-org/imagine-creator.git
cd imagine-creator
```

### Step 2: Install Dependencies

```bash
npm install
# ⏱️ Takes ~2 minutes for first install
```

### Step 3: Start All Services

```bash
npm run dev
# 🚀 Launches infrastructure + all applications
# ⏱️ First startup takes ~3 minutes
```

### Step 4: Verify Setup

Visit these URLs to confirm everything works:

| Service         | URL                            | Expected                |
| --------------- | ------------------------------ | ----------------------- |
| **Web App**     | `http://localhost:3010`        | ImagineCreator homepage |
| **Admin Panel** | `http://localhost:3020`        | Admin dashboard         |
| **API Health**  | `http://localhost:8090/health` | JSON status response    |

---

## 🎯 What's Running?

**Frontend Applications:**

- 🌐 **Web App** (port 3010) - Main user interface
- ⚙️ **Admin Panel** (port 3020) - Management dashboard

**Backend Services:**

- 🚪 **API Gateway** (8090) - Central routing and auth
- 👤 **User Service** (8091) - Authentication & profiles
- 🤖 **AI Agent Service** (8092) - Intelligent workflows
- 📑 **Template Service** (8093) - Business templates
- 🎨 **Generation Service** (8094) - AI image creation
- 📊 **Analytics Service** (8095) - Metrics & insights

**Infrastructure:**

- 🐘 **PostgreSQL** - Primary database
- 🗄️ **Redis** - Caching layer
- 📨 **Kafka** - Message queuing
- 📦 **MinIO** - Object storage

---

## 🎉 You're Ready! Next Steps

<table>
<tr>
<td width="33%" align="center">
<h3>🔧 Development</h3>
<p><strong>Make Your First Change</strong></p>
<a href="../development/setup.md">Complete Setup Guide</a><br/>
<a href="../best-practices/typescript.md">TypeScript Standards</a><br/>
<a href="../testing/README.md">Testing Framework</a>
</td>
<td width="33%" align="center">
<h3>🏗️ Architecture</h3>
<p><strong>Understand the System</strong></p>
<a href="../architecture/system-overview.md">System Overview</a><br/>
<a href="../features/README.md">Service Specs</a><br/>
<a href="../api-reference/README.md">API Documentation</a>
</td>
<td width="33%" align="center">
<h3>🚀 Deployment</h3>
<p><strong>Go to Production</strong></p>
<a href="../operations/docker.md">Docker Deployment</a><br/>
<a href="../operations/kubernetes.md">Kubernetes Setup</a><br/>
<a href="../operations/monitoring.md">Monitoring & Alerts</a>
</td>
</tr>
</table>

---

## 🆘 Troubleshooting

### ❌ Common Issues & Quick Fixes

**Port Already in Use:**

```bash
# Kill processes on common ports
npx kill-port 3010 3020 8090 8091 8092 8093 8094 8095
npm run dev
```

**Docker Issues:**

```bash
# Reset Docker environment
docker-compose down -v
docker system prune -f
npm run dev:services
```

**TypeScript Errors:**

```bash
# Clear cache and rebuild
npm run clean
npm run build
```

**Database Connection:**

```bash
# Verify PostgreSQL is running
docker ps | grep postgres
# Check logs if needed
docker-compose logs postgres
```

### 📞 Get Help

| Issue Type         | Solution                                                               |
| ------------------ | ---------------------------------------------------------------------- |
| **Setup Problems** | [Detailed Setup Guide](../development/setup.md)                        |
| **Port Conflicts** | [Port Configuration](../architecture/ports.md)                         |
| **Build Errors**   | [Build Troubleshooting](../development/nx-configuration-validation.md) |
| **Test Failures**  | [Testing Troubleshooting](../testing/troubleshooting.md)               |

**Still stuck?** Check the [Development Setup](../development/setup.md) for
comprehensive troubleshooting.

---

⏱️ **Total Setup Time**: ~5 minutes | **🎯 Success Rate**: 95%+ | **💬 Need
Help?** See troubleshooting above
