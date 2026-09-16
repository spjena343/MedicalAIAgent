FROM node:22-alpine AS frontend-builder

WORKDIR /frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM python:3.10-slim-buster

WORKDIR /app

COPY . /app
COPY --from=frontend-builder /frontend/dist /app/frontend/dist

RUN pip install -r requirements.txt

CMD ["python3", "app.py"]
