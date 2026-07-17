import json
import boto3
import os
from botocore.exceptions import ClientError

s3 = boto3.client("s3")

BUCKET = os.environ["BUCKET_NAME"]


def lambda_handler(event, context):

    params = event.get("queryStringParameters")

    if not params or "key" not in params:
        return {
            "statusCode": 400,
            "body": json.dumps({
                "message": "Missing image key"
            })
        }

    original_key = params["key"]

    filename = original_key.split("/")[-1]

    resized_key = "resized/" + filename

    try:

        original = s3.head_object(
            Bucket=BUCKET,
            Key=original_key
        )

    except ClientError:

        return {
            "statusCode":404,
            "body":json.dumps({
                "message":"Original image not found"
            })
        }

    try:

        resized = s3.head_object(
            Bucket=BUCKET,
            Key=resized_key
        )

        compressed_ready = True

    except ClientError:

        compressed_ready = False

    original_url = s3.generate_presigned_url(

        "get_object",

        Params={

            "Bucket":BUCKET,

            "Key":original_key

        },

        ExpiresIn=300

    )

    response = {

        "originalImage":original_url,

        "originalSize":original["ContentLength"],

        "compressionFinished":compressed_ready

    }

    if compressed_ready:

        resized_url = s3.generate_presigned_url(
            "get_object",
            Params={
                "Bucket": BUCKET,
                "Key": resized_key,
                "ResponseContentDisposition": f'attachment; filename="{filename}"'
            },
            ExpiresIn=300
        )

        response["compressedImage"] = resized_url

        response["compressedSize"] = resized["ContentLength"]

    return {

        "statusCode":200,

        "headers":{

            "Access-Control-Allow-Origin":"*"

        },

        "body":json.dumps(response)

    }