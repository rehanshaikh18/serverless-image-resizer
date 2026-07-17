import boto3
import os
import io

from PIL import Image

s3 = boto3.client("s3")

BUCKET = os.environ["BUCKET_NAME"]


def get_target_size(file_size):

    mb = file_size / (1024 * 1024)

    if mb <= 2:
        return 180 * 1024

    elif mb <= 7:
        return 800 * 1024

    elif mb <= 15:
        return 1800 * 1024

    else:
        return 2500 * 1024


def compress_image(image, target_size):

    quality = 95

    while quality >= 10:

        buffer = io.BytesIO()

        image.save(
            buffer,
            format="JPEG",
            optimize=True,
            quality=quality
        )

        size = buffer.tell()

        if size <= target_size:
            buffer.seek(0)
            return buffer

        quality -= 5

    buffer.seek(0)
    return buffer


def lambda_handler(event, context):

    record = event["Records"][0]

    key = record["s3"]["object"]["key"]

    if not key.startswith("original/"):
        return

    filename = key.split("/")[-1]

    obj = s3.get_object(
        Bucket=BUCKET,
        Key=key
    )

    body = obj["Body"].read()

    original_size = len(body)

    image = Image.open(io.BytesIO(body))

    if image.mode != "RGB":
        image = image.convert("RGB")

    target_size = get_target_size(original_size)

    compressed = compress_image(image, target_size)

    output_key = f"resized/{filename}"

    s3.put_object(
        Bucket=BUCKET,
        Key=output_key,
        Body=compressed,
        ContentType="image/jpeg"
    )

    print("Original Size:", original_size)
    print("Target Size:", target_size)
    print("Compressed Uploaded:", output_key)

    return {
        "statusCode": 200,
        "body": "Compression Successful"
    }