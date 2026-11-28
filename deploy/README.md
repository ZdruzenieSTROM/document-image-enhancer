# STROM deployment

Production deployment is isolated in this directory. The root `docker-compose.yml`
and development settings continue to work as before.

## Layout

- `frontend`: Next.js standalone server, published only at `127.0.0.1:8830`.
- `backend`: Gunicorn/Django, published only at `127.0.0.1:8831`.
- `worker`: Django Q2, with no published ports.
- `initialize`: one-off migrations, static-file collection and log-directory setup; application services start after it finishes successfully.

The worker has hard runtime limits of 1 GiB memory and 1 CPU. The backend is
limited to 500 MiB memory and 0.5 CPU. The frontend and `initialize` are limited
to 250 MiB memory and 0.5 CPU. Each service has its memory-plus-swap limit equal
to its memory limit, allowing no extra swap.
These are maximums, not reservations; they do not limit image builds.

All services join the custom `opravar-network` bridge network.
Container-to-container connections use service names (for example `backend:8000`),
never host networking or host ports. Browser requests use `/api/v1/` on the public
origin. The existing host Nginx routes them to the backend; no extra proxy container
is deployed. Serve this application at the root of its own hostname.

All persistent files use server bind mounts under `/data/www/opravar`, following
the `/data/www/<app>` layout used by the other STROM applications:

| Server path | Container path |
| --- | --- |
| `/data/www/opravar/database` | `/app/database` |
| `/data/www/opravar/media` | `/app/media` |
| `/data/www/opravar/static` | `/app/static` |
| `/data/www/opravar/logs` | `/app/logs` |

SQLite and the ORM task queue use `database/db.sqlite3`. The database directory is
mounted so its WAL and shared-memory files are also shared by backend and worker.
WAL mode, a 60-second lock timeout and a single queue worker reduce write contention.
There are no named Docker volumes. Static files and media match the paths in the
externally managed Nginx configuration; the database directory is not served.

These paths refer to the **STROM server**, even though Compose runs in GitHub
Actions against the remote Docker engine. Back up the database directory and media
together, using SQLite's backup API or stopping the backend and worker first.
Container recreation does not remove these host directories.

Logs are written directly to the mounted `logs` directory:

- `access.log`: Gunicorn HTTP access log.
- `backend.log`: Gunicorn errors and captured backend stdout/stderr.
- `worker.log`: Django Q2 worker output, including processing output and errors.
- `initialize.log`: migrations and static-file collection output.
- `frontend/frontend.log`: Next.js server output.

Initialization creates the frontend log subdirectory with ownership for the Node
image's `node` user (UID/GID 1000). Rotate these files externally using
`copytruncate`, since the processes keep their log files open. Logs are not served
by Nginx.

## GitHub configuration

The manual **Deploy to STROM** workflow follows `webstrom-prihlasky`: it uses
`ZdruzenieSTROM/docker-deployment-action` v2 (pinned to its commit), connects to
`webstrom@server.strom.sk`, and builds/deploys through Docker over SSH. Source is
sent as build context; the server does not need a Git checkout or registry login.

Configure these repository secrets, or grant this repository access to equivalent
organization secrets:

| Secret | Meaning |
| --- | --- |
| `WEBSTROM_DEPLOY_SSH_PRIVATE_KEY` | Deployment key accepted by the server's `webstrom` account; the account needs Docker access. |
| `WEBSTROM_DEPLOY_SSH_PUBLIC_KEY` | SSH **server host public key**, as expected by the shared action; not the deployment user's public key. |
| `DJANGO_SECRET_KEY` | Production Django secret, read directly from the environment. |

Configure repository variables:

| Variable | Value |
| --- | --- |
| `ENHANCER_FRONTEND_PORT` | Optional, default `8830`; choose an unused server loopback port. |
| `ENHANCER_BACKEND_PORT` | Optional, default `8831`; choose another unused server loopback port. |
| `ENHANCER_FILES_ROOT` | Optional, default `/data/www/opravar`; root of the server bind mounts. |

Production hosts and the trusted HTTPS origin are listed directly in
`django/settings.py`, following the přihlášky setup. A missing `DJANGO_SECRET_KEY`
raises `KeyError` when Django loads its settings.

## Host Nginx and first deployment

1. Ensure the two loopback ports are unused and `webstrom` can access Docker.
2. Ensure the database/media/static/logs directories above can be created and written
   by Docker, and media/static can be read by the host Nginx user. On SELinux hosts, apply an appropriate shared label and
   Nginx access policy for these directories. Do not make the database public.
3. Configure the external HTTPS proxy: `/` goes to the frontend port; `/api/`
   and `/admin/` go to the backend port. Serve `/media/` and `/static/` from the
   corresponding host directories listed above. Preserve the original `Host`
   and overwrite `X-Forwarded-Proto` with the actual client scheme; Django
   trusts this header. TLS, redirects, upload limits and Nginx configuration
   are managed externally and are not part of this repository.
4. Wait for **Validate deployment** CI on the branch/PR to pass. After merge,
   select the desired branch under Actions → **Deploy to STROM** → Run workflow.
   GitHub requires a workflow to exist on the default branch before exposing its
   manual run control.
5. Check an upload through the public hostname and confirm that progress,
   previews and downloads work through the external TLS/Nginx configuration.

The `initialize` job prepares log permissions, runs migrations and `collectstatic`
before application services start. There are no health checks or readiness polling. Deployments are serialized
and are manual, like přihlášky. CI never connects to STROM and uses disposable data.
There is no automatic database rollback; before schema-changing deployments,
back up the database and media. To redeploy an earlier application revision, run
the manual workflow on its branch/tag only after checking migration compatibility.

Django requires HTTPS for application requests and secure cookies. HSTS is left
to the host Nginx policy; `check --deploy` may report HSTS warnings. The application
retains its existing unauthenticated upload/API behavior and file access model.

## Validation

CI builds the production images, starts the stack, runs Django deployment checks
and the existing API tests, then removes the isolated test containers and data.
The app's public upload and processing flow can be checked manually after deployment.
