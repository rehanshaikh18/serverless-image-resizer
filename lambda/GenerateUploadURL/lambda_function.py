import json
import boto3
import os
import uuid

s3 = boto3.client("s3")

BUCKET = os.environ["BUCKET_NAME"]


def lambda_handler(event, context):

    body = json.loads(event["body"])

    filename = body["filename"]

    content_type = body["contentType"]

    unique_name = str(uuid.uuid4()) + "_" + filename

    key = "original/" + unique_name

    url = s3.generate_presigned_url(

        "put_object",

        Params={

            "Bucket": BUCKET,

            "Key": key,

            "ContentType": content_type

        },

        ExpiresIn=300

    )

    return {

        "statusCode":200,

        "headers":{

            "Access-Control-Allow-Origin":"*",

            "Access-Control-Allow-Headers":"*",

            "Access-Control-Allow-Methods":"POST"

        },

        "body":json.dumps({

            "uploadURL":url,

            "imageKey":key

        })

    }