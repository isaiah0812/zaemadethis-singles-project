# The API

## Development

### Requirements

- [Node 22 or later](https://nodejs.org/en/download) OR
- [Docker](https://www.docker.com/products/docker-desktop/)

> 💡 TIP: Use node 26 or later to avoid constant changes to the `package-lock.json` file, as it is not a part of the `.gitignore`.

### Secrets

Set these values as either environment variables on your machine or in a `.env` file before running.

#### STRIPE_KEY

<!--TODO: add instructions for test stripe key-->

#### JWT_SECRET

For the most "production-like" results, run the following command in the terminal.

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# abcdefg...
```

Copy the result and add the `JWT_SECRET` variable to your environment.

```plaintext
# .env

JWT_SECRET=<your-value-here>
```

#### STRIPE_WEBHOOK_SECRET

Refer to [Stripe Event Mocking](#stripe-event-mocking) for instructions on how to retrieve this key.

```plaintext
# .env

STRIPE_WEBHOOK_SECRET=whsec_...
```

### Run with NPM

```bash
npm install -g typescript
npm install
npm run dev
```

### Docker

**With hot-reload** (refreshes when files are changed in the repository)

```bash
docker compose up --build -w
```

**Without hot-reload**

```bash
docker compose up --build
```

### Stripe Event Mocking

Stripe has a way to test the webhook endpoint (`/payments/send-link-email`) with their [CLI](https://docs.stripe.com/cli). For some reason installation never worked on my Windows PC using `irm` or `npm`, so I have found that `npx` works just fine.

```bash
# Run this to log in, and follow the prompts to select the stripe account for testing.
npx @stripe/cli login

# Run this to begin the event listener locally
npx @stripe/cli listen --events v1.checkout.session.completed --forward-to localhost:8080/payments/send-link-email
# Ready! You are using Stripe API Version [2018-11-08]. Your webhook signing secret is whsec_...

# Copy the "webhook signing secret", and add it to your environment variables as STRIPE_WEBHOOK_SECRET
export STRIPE_WEBHOOKS_SECRET=whsec_...

# Trigger the event that triggers the endpoint in a separate terminal (or just download a song in the client).
npx @stripe/cli trigger checkout.session.completed
```
