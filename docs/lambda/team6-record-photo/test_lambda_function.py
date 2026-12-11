import copy
import json
import os
import sys
import unittest
from unittest.mock import Mock, patch

client = Mock()
with patch.dict(sys.modules, {'boto3': Mock(client=Mock(return_value=client))}):
    import lambda_function as handler

BUCKET = 'team6-incident-photos-123456789012'
EVENT = {'Records': [{'eventSource': 'aws:s3', 'eventName': 'ObjectCreated:Put',
                     'eventTime': '2026-12-11T09:00:00Z', 's3': {'bucket': {'name': BUCKET},
                     'object': {'key': 'photos/test+photo.jpg', 'size': 52310,
                                'eTag': 'example-etag', 'sequencer': '0001'}}}]}

class HandlerTests(unittest.TestCase):
    def setUp(self):
        client.reset_mock(side_effect=True)
        self.env = patch.dict(os.environ, {'PHOTO_BUCKET': BUCKET})
        self.env.start()
        self.addCleanup(self.env.stop)

    def test_valid_and_decoded(self):
        self.assertEqual(handler.lambda_handler(EVENT, None), {'recorded': 1})
        args = client.put_object.call_args.kwargs
        self.assertTrue(args['Key'].startswith('metadata/'))
        self.assertEqual(json.loads(args['Body'])['objectKey'], 'photos/test photo.jpg')

    def test_duplicate(self):
        handler.lambda_handler(EVENT, None)
        handler.lambda_handler(EVENT, None)
        self.assertEqual(client.put_object.call_args_list[0], client.put_object.call_args_list[1])

    def test_skip(self):
        for key, size in [('metadata/test.json', 1), ('photos/test.txt', 1), ('photos/test.jpg', 0), ('photos/test.jpg', 5242881)]:
            e = copy.deepcopy(EVENT)
            e['Records'][0]['s3']['object'].update(key=key, size=size)
            self.assertEqual(handler.lambda_handler(e, None), {'recorded': 0})
        client.put_object.assert_not_called()

    def test_failure(self):
        client.put_object.side_effect = RuntimeError('write failed')
        with self.assertRaises(RuntimeError):
            handler.lambda_handler(EVENT, None)

    def test_wrong_bucket_and_event(self):
        for field in ['bucket', 'event']:
            e = copy.deepcopy(EVENT)
            if field == 'bucket': e['Records'][0]['s3']['bucket']['name'] = 'other'
            else: e['Records'][0]['eventName'] = 'ObjectRemoved:Delete'
            self.assertEqual(handler.lambda_handler(e, None), {'recorded': 0})
        client.put_object.assert_not_called()

if __name__ == '__main__': unittest.main()
