#!/bin/bash
# Se ejecuta cuando LocalStack está listo: crea el bucket, lo publica como web estática y sube el build.
set -e
B=logitrack-web
awslocal s3 mb s3://$B || true
awslocal s3 website s3://$B --index-document index.html --error-document index.html
awslocal s3api put-bucket-policy --bucket $B --policy '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":"*","Action":"s3:GetObject","Resource":"arn:aws:s3:::'$B'/*"}]}'
if [ -f /www/browser/index.html ]; then SRC=/www/browser; else SRC=/www; fi
awslocal s3 sync $SRC s3://$B --delete
echo "Desplegado en http://$B.s3-website.localhost.localstack.cloud:4566/"
