FROM python:3.12-slim
WORKDIR /app
COPY . .
RUN pip install --no-cache-dir .
ENV EMS_HOST=0.0.0.0 EMS_DB=/data/ems.db
VOLUME /data
EXPOSE 8000
CMD ["ems-web"]
