# Feature map

Boot and seed as in `.claude/skills/verify/SKILL.md`, then run each check against `localhost:3000`.
`$ID` is `curl -s 'localhost:3000/api/products?pageSize=1' | jq -r '.data[0].id'`.

| Feature | Check | Expect |
| --- | --- | --- |
| Catalogue | `curl -s -o /dev/null -w '%{http_code}\n' localhost:3000/products/$ID` | `200` |
| Search suggestions | `curl -s 'localhost:3000/api/search/suggestions?q=swap'` | `"success":true` with seeded products in `data.products` |
| Guest cart | `T=$(curl -s -c jar -b jar localhost:3000/api/csrf \| jq -r .token); curl -s -c jar -b jar -H "X-CSRF-Token: $T" -H 'Content-Type: application/json' -d "{\"productId\":\"$ID\",\"quantity\":2}" localhost:3000/api/cart; curl -s -b jar localhost:3000/api/cart` | POST succeeds; GET lists the product with `"quantity":2` |
| CSRF protection | `curl -s -w ' %{http_code}\n' -H 'Content-Type: application/json' -d "{\"productId\":\"$ID\",\"quantity\":1}" localhost:3000/api/cart` | `CSRF_VALIDATION_FAILED` and `403` |
| Account and admin guard | `curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' localhost:3000/account` (same for `/admin`) | `307` to `/auth/signin?callbackUrl=%2Faccount` |
