# Optional NextStep Study FastAPI server.
# Build from repository ROOT: docker build -f backend/python/Dockerfile -t nextstep-python .
FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PORT=8000
WORKDIR /app
COPY backend/python/requirements.txt /app/backend/python/requirements.txt
RUN python -m pip install --no-cache-dir -r /app/backend/python/requirements.txt
COPY backend/python /app/backend/python
COPY mobile-app/data /app/mobile-app/data
COPY korean/lexicon/data /app/korean/lexicon/data
RUN addgroup --system nextstep && adduser --system --ingroup nextstep --home /app nextstep && chown -R nextstep:nextstep /app
USER nextstep
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:'+__import__('os').environ.get('PORT','8000')+'/api/health',timeout=4)" || exit 1
CMD ["sh","-c","exec python -m uvicorn backend.python.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
