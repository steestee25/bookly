# Olcache Service

| API | Desc |
| --- | --- |
| GET /api/cache/:format/:encoded_url | Interced for GETting the <:encoded_url> page in <:format> (usually jpg, json ...). The encoding is a base64 one with '/' replaced by '-' for obvious reasons. |
| GET /api | Returns a list of available endpoints. |
