# Deploying LandingMate on Alibaba Cloud Free Trial (\$0)

This guide deploys **Next.js + FastAPI + PostgreSQL + Caddy (HTTPS)** on a single Alibaba Cloud ECS Ubuntu server using `docker-compose.prod.yml`.

---

## 1. Claim Your Free Alibaba Cloud ECS VM
1. Sign up on [alibabacloud.com](https://www.alibabacloud.com/) (International portal) and link an international Visa/MasterCard credit or debit card.
2. Go to **Free Trial** → **Elastic Compute Service (ECS)**:
   - Pick **Singapore** (lowest latency to India) and **Ubuntu 22.04 / 24.04 LTS**.
   - Either **1 vCPU / 1 GB RAM (12 months free)** or **2 vCPU / 2 GB RAM (3 months free)**.
   - **Important:** Do **not** change the pre-selected system disk or bandwidth defaults—verify the order total says **`$0.00`** before confirming.
3. Set a root password (or SSH key pair) when prompted.

## 2. Open Ports 80 & 443 in Alibaba Security Group
1. In the Alibaba Cloud Console, open **ECS → Instances → your instance → Security Groups → Manage Rules**.
2. Add two **Inbound** rules:
   - **HTTP:** Protocol `TCP`, Port Range `80/80`, Authorization Object `0.0.0.0/0`
   - **HTTPS:** Protocol `TCP`, Port Range `443/443`, Authorization Object `0.0.0.0/0`

## 3. Connect & Prepare the Server
SSH into your server (`ssh root@<PUBLIC_IP>`) and run:

```bash
# 1. Add 2 GB swap (recommended on 1 GB RAM instances so builds never run out of memory)
fallocate -l 2G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab

# 2. Install Docker & Docker Compose
apt-get update
apt-get install -y docker.io docker-compose-v2 git
systemctl enable --now docker
```

## 4. Deploy LandingMate
Clone (or `scp`) your `landingmate` folder onto the server, then:

```bash
cd landingmate
cp .env.prod.example .env.prod

# Generate a strong JWT secret and edit .env.prod
python3 -c "import secrets; print(secrets.token_urlsafe(48))"
nano .env.prod
```

In `.env.prod`:
- Set a strong `POSTGRES_PASSWORD` and `JWT_SECRET_KEY`.
- **Testing via IP first:** Keep `SITE_ADDRESS=:80` and `COOKIE_SECURE=false`.
- **With a custom domain (e.g. `landingmate.in` A-record → VM Public IP):** Set `SITE_ADDRESS=landingmate.in`, `COOKIE_SECURE=true`, and `CORS_ORIGINS=["https://landingmate.in"]` (Caddy automatically provisions free Let's Encrypt HTTPS).

Start all 4 containers:
```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
```

Verify everything is healthy:
```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod ps
curl http://localhost/api/v1/health
```

Your app is now live at `http://<PUBLIC_IP>` (or `https://landingmate.in`)!
