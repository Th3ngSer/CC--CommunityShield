"""Record S3 upload metadata, without changing the photo."""
import hashlib
import json
import os
from urllib.parse import unquote_plus
import boto3

s3 = boto3.client('s3')
MAX_BYTES = 5 * 1024 * 1024


def lambda_handler(event, context):
    expected_bucket = os.environ['PHOTO_BUCKET']
    recorded = 0
    if event.get('Event') == 's3:TestEvent':
        return {'recorded': 0}
    for record in event['Records']:
        if record.get('eventSource') != 'aws:s3' or record.get('eventName') != 'ObjectCreated:Put':
            continue
        bucket = record['s3']['bucket']['name']
        obj = record['s3']['object']
        key = unquote_plus(obj['key'])
        if bucket != expected_bucket or not key.startswith('photos/'):
            continue
        size = obj['size']
        if not key.lower().endswith(('.jpg', '.jpeg', '.png')) or not 0 < size <= MAX_BYTES:
            print('skipped photo: unsupported suffix or size')
            continue
        sequencer = obj['sequencer']
        event_id = hashlib.sha256(json.dumps([bucket, key, sequencer], separators=(',', ':')).encode()).hexdigest()
        manifest = {'schemaVersion': 1, 'bucket': bucket, 'objectKey': key,
                    'sizeBytes': size, 'eTag': obj['eTag'], 'sequencer': sequencer,
                    'uploadedAt': record['eventTime']}
        s3.put_object(Bucket=bucket, Key=f'metadata/{event_id}.json',
                      Body=json.dumps(manifest, sort_keys=True).encode(),
                      ContentType='application/json')
        print(f'recorded photo event={event_id} size={size} bytes')
        recorded += 1
    return {'recorded': recorded}
