#!/bin/sh
set -eu

python manage.py check --deploy --fail-level ERROR
python manage.py collectstatic --clear --noinput
python manage.py migrate --noinput

exec gunicorn --bind 0.0.0.0:8000 --workers 2 --timeout 120 \
    --access-logfile /app/logs/access.log --error-logfile /app/logs/backend.log \
    --capture-output core.wsgi:application
