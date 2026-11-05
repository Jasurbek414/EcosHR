FROM python:3.11-slim

# Ishchi papka
WORKDIR /app

# Tizim kutubxonalari
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Python kutubxonalar
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Loyiha fayllar
COPY . .

# Uploads papkasi
RUN mkdir -p static/uploads

# Port ochish
EXPOSE 5000

# Ishga tushirish
CMD ["python", "run.py"]
