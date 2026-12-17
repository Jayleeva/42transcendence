# WAF

Le WAF (ModSecurity + règles OWASP CRS) tourne dans le container `nginx`, seul point d'entrée HTTPS de la stack (port 8443). Il inspecte chaque requête après le déchiffrement TLS et renvoie **403** dès que son score d'anomalie atteint **5**.

## 1. Vue d'ensemble

Le WAF est placé sur nginx parce que c'est lui qui termine le TLS : avant le déchiffrement, il n'y a rien de lisible à inspecter. `modsecurity on;` est déclaré au niveau `http`, donc **toutes** les routes sont couvertes.

## 2. Configuration

Le WAF est entièrement fourni par l'image `owasp/modsecurity-crs:nginx`. Le projet n'y ajoute que quatre fichiers et huit variables d'environnement.

### Variables du service `nginx` (`srcs/docker-compose.yml`)

| Variable | Valeur | Effet |
| --- | --- | --- |
| `MODSEC_RULE_ENGINE` | `On` | Le WAF bloque. `DetectionOnly` ne ferait que journaliser. |
| `BLOCKING_PARANOIA` | `2` | Règles de niveau 1 et 2 actives (défaut CRS : 1) |
| `ANOMALY_INBOUND` | `5` | Seuil de blocage d'une requête |
| `ANOMALY_OUTBOUND` | `4` | Seuil de blocage d'une réponse |
| `MODSEC_REQ_BODY_ACCESS` | `On` | Le body des requêtes est inspecté. Sans ça, une injection envoyée en POST passerait. |
| `MODSEC_AUDIT_LOG` | `/var/log/modsecurity/audit/audit.log` | Fichier d'audit, conservé dans le volume `modsec_logs` |
| `MODSEC_AUDIT_LOG_PARTS` | `ABIJFHZ` | Contenu de chaque entrée d'audit |
| `ALLOWED_METHODS` | `GET HEAD POST OPTIONS PATCH DELETE` | Toute autre méthode est bloquée par la règle 911100 |

### Ordre de chargement des règles

`/etc/modsecurity.d/setup.conf` charge, dans cet ordre :

1. `modsecurity.conf` : le moteur (mode, inspection du body, audit log)
2. `crs-setup.conf` : paranoïa, seuils, méthodes autorisées
3. `rules/*.conf` par ordre alphabétique : `REQUEST-900` (nos exclusions), puis `901` à `949` puis `RESPONSE-950` à `980`

Le nom `REQUEST-900-EXCLUSION-RULES-BEFORE-CRS.conf` est donc fonctionnel : c'est lui qui place nos exclusions **avant** les règles qu'elles modifient.

## 3. Décision de blocage

### Score d'anomalie

| Gravité de la règle | Points ajoutés |
| --- | --- |
| CRITICAL | 5 |
| ERROR | 4 |
| WARNING | 3 |
| NOTICE | 2 |

Avec un seuil de 5, **une seule règle CRITICAL suffit** pour bloquer.

Exemple mesuré : `/?id=1' OR '1'='1` déclenche 932240 et sept règles SQLi (942100, 942130, 942180, 942330, 942370, 942390, 942520), puis 949110 renvoie 403.

### Niveau de paranoïa

Chaque règle CRS appartient à un niveau de 1 à 4. Le niveau 1 produit peu de faux positifs. Le niveau 2 ajoute des règles plus strictes, comme 932236, qui repère un mot de commande Unix au début d'un texte.

Le projet est en niveau 2 : la détection est plus stricte, et le prix à payer, ce sont des faux positifs sur du texte normal. Ils sont corrigés par des exclusions ciblés.

## 4. Exclusions en place

Cinq exclusions corrigent des faux positifs constatés. Chacune vise des requêtes précises et ne s'applique qu'à la requête en cours : rien n'est désactivé globalement.

| ID | Requêtes visées | Ce qui est retiré | Faux positif corrigé |
| ----- | ------------------------ | ----------------------------------- | --------------------------------------------------------------------------------------- |
| 10001 | `/api/posts` (multipart) | Règle 932236 sur le champ `content` | Un post « Find my dog » renvoyait 403 |
| 10002 | `/api/posts/:id/comments`, `/api/conversations/:id/messages` (JSON) | Règle 932236 sur `json.content` | Même cas pour un commentaire ou un message privé |
| 10003 | `/api/users/me`, `/api/pets`, `/api/pets/:id` (JSON) | Règle 932236 sur `json.bio` | Une bio qui commence par un mot de commande |
| 10004 | Méthode `POST` **et** chemin hors `/api/` | Règle 920420 entière + inspection du body désactivée | Envoi de formulaire ou upload Next.js (Server Action) bloqué |
| 10005 | Chemins qui commencent par `/_next/static/` | Familles SQLi, XSS et RCE (par tag) | Un fichier JS de Next bloqué, page cassée |

### Règle 932236 (exclusions 10001 à 10003)

- **Nom** : « Remote Command Execution: Unix Command Injection », niveau de paranoïa 2, gravité CRITICAL (+5).
- **Ce qu'elle détecte** : une valeur qui **commence** par une commande Unix suivie d'un espace ou de `& | ) , < >`. La comparaison ignore la casse.
- **Le faux positif** : « Find my dog » commence par `find` suivi d'un espace, ce qui fait +5 et donc 403.
- **Pourquoi l'exclure sans risque** : ces champs sont du texte stocké par Prisma, jamais passé à un shell. Les règles XSS (941) et SQLi (942) restent actives sur ces mêmes champs.

### Server Actions Next.js (exclusion 10004)

Quand un formulaire est soumis, le navigateur n'appelle pas `/api/`. Il envoie un POST à la page courante avec un header `Next-Action`, et un body au format propre à Next (`text/plain`, ou multipart pour un upload).

Ce body déclenche deux règles :

- **920420** bloque le content-type `text/plain` ;
- **942200 et 942520** prennent le texte `["/api/posts","POST"]` pour une injection SQL.

Le vrai appel à l'API part ensuite du serveur Next vers `backend:8000`, sans repasser par nginx. Sur ces requêtes, l'exclusion retire donc 920420 et arrête l'inspection du body. L'URL et les headers restent inspectés.

L'exclusion ne dépend pas du header `Next-Action` : sur la VM, l'upload d'une photo d'animal (`POST /pet/:id`) n'avait pas le header attendu et renvoyait 403 (942200, 942430, 942520). Elle s'applique donc à tout POST hors `/api/`. Tous les GET et toutes les requêtes vers `/api/` restent entièrement inspectés.

### Fichiers statiques Next.js (exclusion 10005)

Les fichiers JS de production ont un hash dans leur nom, par exemple `01-m--b7f96dl.js`. Le `--` ressemble à un commentaire SQL : la règle 942101 bloquait le fichier (403) et la page s'affichait cassée. Le hash change à chaque build, donc le blocage apparaissait au hasard.

Pour les chemins qui commencent par `/_next/static/`, l'exclusion retire toutes les règles des familles SQLi, XSS et RCE (`ctl:ruleRemoveByTag`). Les autres familles restent actives, dont la traversée de dossier (930) : `/_next/static/../../api/posts?q=<injection>` est bloqué en 403 par 930100 et 930110.

## 5. Lire une exclusion

```
SecRule REQUEST_FILENAME "@streq /api/posts" \
    "id:10001,phase:1,pass,nolog,\
    ctl:ruleRemoveTargetById=932236;ARGS:content"
```

Une règle ModSecurity se lit **« SI variable + opérateur, ALORS actions »**. Ici : si le chemin vaut exactement `/api/posts`, alors, pour cette requête, la règle 932236 ignore le champ `content`. Le `\` en fin de ligne continue la même règle.

| Morceau | Sens | Pourquoi |
| --- | --- | --- |
| `REQUEST_FILENAME` | Chemin de l'URL, sans la query string (`/api/posts?page=2` donne `/api/posts`) | Cibler une seule route |
| `@streq /api/posts` | Égalité exacte. `@rx` = regex (10002, 10003), `@beginsWith` = préfixe (10004, 10005). | Une seule route crée un post |
| `id:10001` | Identifiant unique, obligatoire | La plage 1 à 99 999 est locale, le CRS utilise les 9xx xxx : pas de collision |
| `phase:1` | S'exécute à la lecture des headers | L'exclusion est posée avant que 932236 s'exécute (phase 2, body) |
| `pass` | Continue vers la règle suivante | Ce n'est pas un verdict. `allow` arrêterait **toute** l'inspection. |
| `nolog` | Pas d'entrée de log quand elle correspond | Évite une ligne de bruit à chaque post |
| `ctl:` | Modifie la configuration pour **cette requête uniquement** | La requête suivante repart de la configuration normale |
| `ruleRemoveTargetById=932236;ARGS:content` | Format `ID;VARIABLE:NOM` : retire la cible `ARGS:content` de la règle 932236 | Une règle, un champ : l'exclusion la plus étroite possible |

### Niveaux d'exclusion, du plus étroit au plus large

| Outil | Portée | Utilisé |
| --- | --- | --- |
| `ctl:ruleRemoveTargetById` | 1 règle, 1 champ, 1 requête | 10001 à 10003 |
| `ctl:ruleRemoveById` | 1 règle entière, 1 requête | 10004 |
| `ctl:ruleRemoveByTag` | Toutes les règles d'une famille, 1 requête | 10005 |
| `ctl:requestBodyAccess=Off` | Tout le body, 1 requête | 10004 |
| `SecRuleRemoveById`| 1 règle, toutes les requêtes, en permanence | Non, à éviter |

## 6. Vérifier et déboguer

### Commandes

```bash
#Nettoyer le fichier de log
docker exec nginx sh -c '> /var/log/modsecurity/audit/audit.log'

#Voir le resumer des logs
docker exec nginx jq -r '.transaction as $t | $t.messages[]? | [(.details.ruleId | tostring), ((.details.severity // "") | tostring), $t.request.method, ($t.request.uri | split("?")[0] | gsub("[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}"; ":id")), (.message // "")] | @tsv' /var/log/modsecurity/audit/audit.log | sort | uniq -c | sort -rn

# Requête normale : 200
curl -sk -o /dev/null -w "%{http_code}\n" "https://localhost:8443/"

# Injection SQL : 403
curl -sk -o /dev/null -w "%{http_code}\n" "https://localhost:8443/?id=1%27%20OR%20%271%27=%271"

# Exclusion 10001 : même texte, 403 sur un champ quelconque, pas de 403 sur "content"
curl -sk -o /dev/null -w "%{http_code}\n" "https://localhost:8443/api/posts?q=find%20my%20dog"
curl -sk -o /dev/null -w "%{http_code}\n" "https://localhost:8443/api/posts?content=find%20my%20dog"
```

### Audit log

- **Mode** `RelevantOnly`, statuts `^(?:5|4(?!04))` : sont journalisées les requêtes qui ont déclenché une règle, ou qui finissent en 4xx (sauf 404) ou 5xx.
- **Format** JSON, une ligne par requête.
- Les exclusions sont en `nolog` : elles n'y apparaissent pas.

| Partie | Contenu |
| --- | --- |
| A | En-tête : date, IP, identifiant de la transaction |
| B | Headers de la requête |
| I | Body de la requête, sans les fichiers |
| J | Informations sur les fichiers uploadés |
| F | Headers de la réponse |
| H | Règles déclenchées, messages, score |
| Z | Fin de l'entrée |

## 7. Limites connues

- **Server Actions (10004)** : le body des POST hors `/api/` (formulaires et uploads Next.js) n'est pas inspecté par le WAF. Ces données vont de Next à `backend:8000` côté serveur, sans repasser par nginx. Sur ce chemin, la protection repose sur Prisma, et la validation du backend.
- **Fichiers statiques (10005)** : sous `/_next/static/`, les règles SQLi, XSS et RCE ne s'appliquent pas. Ce sont des fichiers JS et CSS servis par Next : pas de SQL, pas de page rendue. La traversée de dossier (930) reste détectée.
- **WebSocket** : ModSecurity inspecte la requête de handshake sur `/socket.io/`, mais pas les messages échangés ensuite sur la connexion ouverte.