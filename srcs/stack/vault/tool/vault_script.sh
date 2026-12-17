#!/bin/sh
set -e

export VAULT_ADDR="http://127.0.0.1:8200"
export VAULT_SKIP_VERIFY="true"

echo "[VAULT] Démarrage du serveur Vault..."
vault server -config=/vault/config/config.hcl &
VAULT_PID=$!

echo "[VAULT] Attente du démarrage local de Vault sur le port 8200..."
until nc -z 127.0.0.1 8200; do
    sleep 1
done

echo "[VAULT] Le port Vault est ouvert. Vérification de l'initialisation..."

INIT_FILE="/vault/file/.vault_init_keys.json"
IS_INIT=$(vault status -format=json 2>/dev/null | jq -r '.initialized' 2>/dev/null || echo "false")

if [ "$IS_INIT" != "true" ]; then
    echo "[VAULT] Première initialisation en cours..."
    vault operator init -key-shares=1 -key-threshold=1 -format=json > "$INIT_FILE"
    chmod 600 "$INIT_FILE"
    echo "[VAULT] Fichier des clés sauvegardé avec succès."
else
    echo "[VAULT] Système déjà initialisé."
fi

# ---- ÉTAPE CRUCIALE : Unseal automatique ----
if [ -f "$INIT_FILE" ]; then
    UNSEAL_KEY=$(jq -r '.unseal_keys_b64[0]' "$INIT_FILE")
    ROOT_TOKEN=$(jq -r '.root_token' "$INIT_FILE")
    
    echo "[VAULT] Ouverture (Unsealing)..."
    vault operator unseal "$UNSEAL_KEY"
    
    echo "[VAULT] Connexion (Login)..."
    vault login "$ROOT_TOKEN" > /dev/null
else
    echo "[VAULT] Erreur critique : Impossible de trouver le fichier des clés d'initialisation."
    exit 1
fi

# ---- CONFIGURATION DES MOTEURS DE SECRETS ----
echo "[VAULT] Configuration des moteurs de secrets..."

SHARED_DIR="/vault/generated_certs"
mkdir -p "$SHARED_DIR"
chmod 755 "$SHARED_DIR"

# ---- 1. CONFIGURATION DU MOTEUR PKI (CERTIFICATS TLS) ----
vault secrets enable pki || true
vault secrets tune -max-lease-ttl=8760h pki || true

# Génère l'autorité de certification racine uniquement si elle n'existe pas encore
if ! vault read pki/cert/ca > /dev/null 2>&1; then
    vault write -format=json pki/root/generate/internal \
        common_name="transcendence.42" \
        ttl=8760h > /dev/null
fi

# Autorise localhost (cluster) + DOMAIN_NAME (VM) si défini
ALLOWED_DOMAINS="localhost"
if [ -n "$DOMAIN_NAME" ] && [ "$DOMAIN_NAME" != "localhost" ]; then
    ALLOWED_DOMAINS="$ALLOWED_DOMAINS,$DOMAIN_NAME"
fi

echo "[VAULT] Configuration du rôle PKI pour : $ALLOWED_DOMAINS"
vault write pki/roles/transcendence-domain \
    allowed_domains="$ALLOWED_DOMAINS" \
    allow_bare_domains=true \
    allow_subdomains=true \
    ttl=720h \
    max_ttl=720h

# ---- 2. INJECTION DES SECRETS DE L'APPLICATION (KV-V2) ----
vault secrets enable -path=secret kv-v2 || true
vault kv put secret/transcendence \
    pgsql_user="$POSTGRES_USER" \
    pgsql_password="$POSTGRES_PASSWORD" \
    pgsql_database="$POSTGRES_DB" \
    database_url="postgresql://$POSTGRES_USER:$POSTGRES_PASSWORD@pgdb:5432/$POSTGRES_DB" \
    session_secret="$SESSION_SECRET" \
    FT_CLIENT_ID="$FT_CLIENT_ID" \
    FT_CLIENT_SECRET="$FT_CLIENT_SECRET" \
    FT_CALLBACK_URL_LOCAL="$FT_CALLBACK_URL_LOCAL" \
    FT_CALLBACK_URL_REMOTE="$FT_CALLBACK_URL_REMOTE"

# ---- 3. CONFIGURATION APPROLE POUR LE BACKEND ----
echo "[VAULT] Configuration de l'AppRole pour le backend..."
vault auth enable approle || true

vault policy write backend-policy - <<EOF
path "secret/data/transcendence" {
  capabilities = ["read"]
}
EOF

vault write auth/approle/role/backend-role \
    token_policies="backend-policy" \
    token_ttl=1h \
    max_ttl=4h

vault read -format=json auth/approle/role/backend-role/role-id | jq -r '.data.role_id' > /tmp/backend_role_id
vault write -f -format=json auth/approle/role/backend-role/secret-id | jq -r '.data.secret_id' > /tmp/backend_secret_id
mv /tmp/backend_role_id "$SHARED_DIR/backend_role_id"
mv /tmp/backend_secret_id "$SHARED_DIR/backend_secret_id"

echo "[VAULT] Configuration AppRole pour backend terminée !"

# ---- 4. CONFIGURATION APPROLE POUR NGINX ----
echo "[VAULT] Configuration de l'AppRole pour Nginx..."

vault policy write nginx-policy - <<EOF
path "pki/issue/transcendence-domain" {
  capabilities = ["update"]
}
EOF

vault write auth/approle/role/nginx-role \
    token_policies="nginx-policy" \
    token_ttl=24h \
    token_max_ttl=24h

vault read -format=json auth/approle/role/nginx-role/role-id | jq -r '.data.role_id' > /tmp/nginx_role_id
vault write -f -format=json auth/approle/role/nginx-role/secret-id | jq -r '.data.secret_id' > /tmp/nginx_secret_id
mv /tmp/nginx_role_id "$SHARED_DIR/nginx_role_id"
mv /tmp/nginx_secret_id "$SHARED_DIR/nginx_secret_id"

echo "[VAULT] Configuration AppRole pour Nginx terminée !"

# Maintenir le conteneur actif
wait $VAULT_PID
