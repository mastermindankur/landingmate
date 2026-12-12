# Deploying LandingMate on Oracle Cloud "Always Free" (\$0/month)

This guide runs **Next.js + FastAPI + PostgreSQL + Caddy (automatic HTTPS)** together on a single **Always Free** Ubuntu server using `docker-compose.prod.yml`.

---

## 1. Create Your Oracle Cloud Account & Budget Alert
1. Sign up at [cloud.oracle.com](https://www.oracle.com/cloud/free/) (requires a card for identity verification; **do not click "Upgrade to Paid Account"** so you stay strictly on Free Tier).
2. Immediately go to **Billing & Cost Management → Budgets → Create Budget**:
   - Set amount to `₹10` (or `$0.10/month`) and add your email so you receive an alert if anything ever leaves Free Tier.

## 2. Launch an Always Free Ubuntu VM
1. Go to **Compute → Instances → Create Instance**.
2. **Image:** Ubuntu 24.04 LTS (or 22.04 LTS).
3. **Shape:** Pick an **`Always Free Eligible`** shape:
   - *Best:* `VM.Standard.A1.Flex` (ARM, e.g., 2 OCPUs / 12 GB RAM).
   - *Fallback if ARM is out of capacity:* `VM.Standard.E2.1.Micro` (AMD, 1 GB RAM — add 2 GB swap below).
4. Save the SSH private key (`.key`), then click **Create**.
5. **Open Ports 80 & 443 in Oracle VCN:**
   - Click your instance → **Subnet** → **Default Security List** → **Add Ingress Rules**:
     - Source CIDR: `0.0.0.0/0`, Protocol: `TCP`, Destination Port Range: `80`
     - Source CIDR: `0.0.0.0/0`, Protocol: `TCP`, Destination Port Range: `443`

## 3. Prepare the Ubuntu Server
SSH into your VM (`ssh -i your-key.pem ubuntu@<PUBLIC_IP>`) and run:

```bash
# 1. Install Docker & Docker Compose
sudo apt-get update
sudo apt-get install -y docker.io docker-compose-v2
sudo usermod -aG docker $USER
newgrp docker

# 2. Open Ubuntu iptables for HTTP/HTTPS
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT
sudo netfilter-persistent save || true
```

## 4. Deploy LandingMate with One Command
Upload or `git clone` your `landingmate` repository onto the VM, then:

```bash
cd landingmate
cp .env.prod.example .env.prod

# Generate a strong JWT secret and edit .env.prod
python3 -c "import secrets; print(secrets.token_urlsafe(48))"
nano .env.prod
```

In `.env.prod`:
- Set a strong `POSTGRES_PASSWORD` and `JWT_SECRET_KEY`.
- If testing via IP first: keep `SITE_ADDRESS=:80` and `COOKIE_SECURE=false`.
- Once you point a domain (e.g., `landingmate.in` A-record → VM Public IP): set `SITE_ADDRESS=landingmate.in`, `COOKIE_SECURE=true`, and `CORS_ORIGINS=["https://landingmate.in"]` (Caddy automatically provisions free Let's Encrypt HTTPS!).

Start all 4 services:

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
```

Check status & logs:
```bash
docker compose -f docker-compose.prod.yml ps
docker compose -f docker-compose.prod.yml logs -f backend
```

Your app is live at `http://<PUBLIC_IP>` (or `https://landingmate.in`), with Swagger API docs at `/docs` and health check at `/api/v1/health`.
