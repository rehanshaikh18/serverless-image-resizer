# Serverless Image Optimizer

## Overview

Serverless Image Optimizer is an AWS serverless application that automatically compresses uploaded images while preserving their original dimensions.

Users upload images through a responsive web application.

The frontend requests a secure pre-signed upload URL from AWS Lambda via Amazon API Gateway.

Images are uploaded into the `original/` folder of Amazon S3.

Amazon S3 automatically triggers another Lambda function that compresses the uploaded image and stores it inside the `resized/` folder.

The application continuously checks the compression status and displays both the original and optimized images together with file sizes and compression percentage.

Also provided a dowload button from where user can dowload the resized image.

---

## AWS Services

- AWS Lambda
- Amazon S3
- Amazon API Gateway
- IAM
- Amazon CloudWatch

---

## Features

- Secure image upload using pre-signed URLs
- Automatic image compression
- Preserves original resolution
- Live upload progress
- Original image preview
- Compressed image preview
- Compression percentage
- Download optimized image
- Event-driven serverless architecture

---

## Architecture

Frontend

↓

API Gateway

↓

Upload Lambda

↓

Amazon S3 (original)

↓

Compression Lambda

↓

Amazon S3 (resized)

↓

Image Info Lambda

↓

Frontend

---

## Folder Structure


serverless-image-resizer/
│
├── lambda/
│     ├── CompressImage/
│     │      lambda_function.py
│     │
│     ├── GenerateUploadURL/
│     │      lambda_function.py
│     │
│     └── GetImageInfo/
│            lambda_function.py
│
├── website/
│     ├── index.html
│     ├── style.css
│     ├── script.js
│
├── screenshots/
│
├── architecture.png
│
├── README.md
│
├── requirements.txt
│
├── .gitignore
│
└── LICENSE

---

## Future Improvements

- WebP conversion
- AVIF support
- DynamoDB upload history
- Authentication using Amazon Cognito
- Multiple compression levels

---

## Author

Rehan Shaikh
